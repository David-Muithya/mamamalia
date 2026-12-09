'use strict';
/**
 * Mama Malia Schools: enquiry form handler (Vercel Serverless Function)
 *
 *   POST /api/contact        (the old /api/contact.php path is rewritten here by vercel.json)
 *
 * Protection layers:
 *   1. Same-origin check (Origin / Referer / Sec-Fetch-Site)  -> blocks cross-site (CSRF) posts
 *   2. Honeypot field "website"                               -> silently drops bots
 *   3. Rate limit: 5 requests / hour / IP                     -> Upstash Redis if configured, else in-memory
 *   4. Strict server-side validation + allow-lists            -> never trusts the browser
 *   5. Control characters stripped, HTML escaped in the email -> no header injection, no XSS in the inbox
 *   6. Generic error messages, no personal data in logs
 *
 * Required environment variables (Vercel > Project > Settings > Environment Variables):
 *   RESEND_API_KEY      API key from resend.com
 *   CONTACT_TO_EMAIL    where enquiries are delivered (comma-separate for several addresses)
 * Optional:
 *   CONTACT_FROM_EMAIL  e.g. "Mama Malia Website <enquiries@mamamaliaschools.ac.ke>" (domain must be verified in Resend)
 *   ALLOWED_ORIGINS     extra allowed origins, comma-separated
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN   durable rate limiting across serverless instances
 *   RATE_LIMIT_SALT     any random string (used to hash IPs before storing)
 */
const crypto = require('crypto');

const MAX_BODY_BYTES = 10 * 1024;
const WINDOW_SEC = 60 * 60;
const MAX_HITS = 5;

const LEVELS = new Set([
  'Pre-Primary', 'Primary', 'Junior School', 'Senior School',
  'General enquiry', 'School transport', 'Campus visit',
]);
const SOURCES = new Set(['home', 'admissions', 'contact']);
const PHONE_RE = /^(\+254|0)[17]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const memoryHits = new Map(); // ip-hash -> { count, resetAt }  (best effort, per warm instance)

/* ---------------- helpers ---------------- */

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const str = (v) => (Array.isArray(v) ? String(v[0] ?? '') : typeof v === 'string' ? v : '');
const oneLine = (v) => str(v).replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
const multiLine = (v) => str(v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

function safeOrigin(url) {
  try { return new URL(url).origin; } catch { return ''; }
}

function allowedOrigins() {
  const set = new Set(['https://www.mamamaliaschools.ac.ke', 'https://mamamaliaschools.ac.ke']);
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) set.add('https://' + host);
  }
  (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean).forEach((o) => set.add(o));
  if (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development') {
    set.add('http://localhost:3000');
  }
  return set;
}

function sameOrigin(req) {
  if (req.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = req.headers.origin || (req.headers.referer ? safeOrigin(req.headers.referer) : '');
  if (!origin) return true; // non-browser client: still faces rate limit + validation
  if (origin === 'null') return false;
  return allowedOrigins().has(origin);
}

function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return String(req.headers['x-real-ip'] || fwd || (req.socket && req.socket.remoteAddress) || 'unknown');
}

function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { b = Object.fromEntries(new URLSearchParams(b)); }
  }
  return b && typeof b === 'object' ? b : {};
}

const wantsJson = (req) => /json/i.test(req.headers.accept || '') || /json/i.test(req.headers['content-type'] || '');

function reply(req, res, status, payload) {
  if (wantsJson(req)) return res.status(status).json(payload);
  // Plain HTML form post (JavaScript disabled)
  if (payload.ok) { res.setHeader('Location', '/thank-you.html'); return res.status(303).end(); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(status).send(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Enquiry not sent</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.5">' +
    '<h1>Sorry, we could not send your enquiry</h1><p>' + esc(payload.error) + '</p>' +
    '<p>Please call us on <a href="tel:+254721512326">+254 721 512 326</a> or <a href="javascript:history.back()">go back</a> and try again.</p></body>'
  );
}

/* ---------------- rate limiting ---------------- */

async function hitCount(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const r = await fetch(url.replace(/\/$/, '') + '/pipeline', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify([['INCR', key], ['EXPIRE', key, WINDOW_SEC, 'NX']]),
        signal: AbortSignal.timeout(2500),
      });
      const j = await r.json();
      const n = Number(j && j[0] && j[0].result);
      if (Number.isFinite(n)) return n;
    } catch { /* fall through to in-memory */ }
  }
  const now = Date.now();
  if (memoryHits.size > 500) for (const [k, v] of memoryHits) if (v.resetAt < now) memoryHits.delete(k);
  const e = memoryHits.get(key);
  if (!e || e.resetAt < now) { memoryHits.set(key, { count: 1, resetAt: now + WINDOW_SEC * 1000 }); return 1; }
  e.count += 1;
  return e.count;
}

/* ---------------- validation ---------------- */

function validate(body) {
  const d = {
    name: oneLine(body.name),
    phone: oneLine(body.phone).replace(/[\s-]/g, ''),
    email: oneLine(body.email),
    level: oneLine(body.level),
    source: oneLine(body.source) || 'home',
    message: multiLine(body.message),
  };
  const fields = {};
  if (d.name.length < 2 || d.name.length > 80) fields.name = 'Please enter your name.';
  if (!PHONE_RE.test(d.phone)) fields.phone = 'Enter a valid Kenyan phone number.';
  if (d.email && (d.email.length > 120 || !EMAIL_RE.test(d.email))) fields.email = 'Enter a valid email address.';
  if (!LEVELS.has(d.level)) fields.level = 'Please choose an option.';
  if (d.message.length > 600) fields.message = 'Please keep your message under 600 characters.';
  if (!SOURCES.has(d.source)) d.source = 'home';
  return { d, fields, ok: Object.keys(fields).length === 0 };
}

/* ---------------- email ---------------- */

async function sendEmail(d) {
  const to = String(process.env.CONTACT_TO_EMAIL).split(',').map((s) => s.trim()).filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL || 'Mama Malia Website <onboarding@resend.dev>';
  const subject = oneLine('New enquiry: ' + d.level + ' - ' + d.name).slice(0, 120);
  const when = new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });

  const rows = [
    ['Name', d.name], ['Phone', d.phone], ['Email', d.email || '(not given)'],
    ['Enquiry about', d.level], ['Sent from page', d.source], ['Received', when + ' (EAT)'],
  ];
  const text = rows.map(([k, v]) => k + ': ' + v).join('\n') + '\n\nMessage:\n' + (d.message || '(none)');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1F2937">' +
    '<h2 style="color:#0B2A6B;margin:0 0 12px">New website enquiry</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    rows.map(([k, v]) => '<tr><td style="color:#6B7280">' + esc(k) + '</td><td><strong>' + esc(v) + '</strong></td></tr>').join('') +
    '</table><h3 style="color:#0B2A6B;margin:18px 0 6px">Message</h3>' +
    '<p style="white-space:pre-wrap;margin:0">' + esc(d.message || '(none)') + '</p></div>';

  const payload = { from, to, subject, text, html };
  if (d.email) payload.reply_to = d.email;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) {
    let detail = '';
    try { detail = (await r.json()).message || ''; } catch { /* ignore */ }
    throw new Error('Resend ' + r.status + ' ' + detail.slice(0, 200)); // no visitor data in this message
  }
}

/* ---------------- handler ---------------- */

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(req, res, 405, { ok: false, error: 'Method not allowed.' });
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    return reply(req, res, 413, { ok: false, error: 'Your message is too large.' });
  }
  if (!sameOrigin(req)) {
    return reply(req, res, 403, { ok: false, error: 'Request not allowed.' });
  }

  const body = readBody(req);

  // Honeypot: real visitors never fill this in. Pretend success so bots learn nothing.
  if (str(body.website).trim() !== '') return reply(req, res, 200, { ok: true });

  const salt = process.env.RATE_LIMIT_SALT || 'mama-malia';
  const key = 'mm:contact:' + crypto.createHash('sha256').update(salt + clientIp(req)).digest('hex').slice(0, 32);
  if ((await hitCount(key)) > MAX_HITS) {
    res.setHeader('Retry-After', String(WINDOW_SEC));
    return reply(req, res, 429, { ok: false, error: 'Too many enquiries from your connection. Please try again later or call us.' });
  }

  const { d, fields, ok } = validate(body);
  if (!ok) return reply(req, res, 400, { ok: false, error: 'Please check the form and try again.', fields });

  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
    console.error('contact: RESEND_API_KEY and/or CONTACT_TO_EMAIL are not set');
    return reply(req, res, 500, { ok: false, error: 'The enquiry service is not available right now.' });
  }

  try {
    await sendEmail(d);
  } catch (err) {
    console.error('contact: email failed:', err && err.message);
    return reply(req, res, 502, { ok: false, error: 'We could not send your enquiry right now.' });
  }
  return reply(req, res, 200, { ok: true });
};
