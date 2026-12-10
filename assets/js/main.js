// Mama Malia Schools: main.js
// Security notes: no innerHTML, no eval, no inline handlers. All dynamic text uses textContent.
// Plain deferred script (not a module), so it also works when index.html is opened from disk.
(function () {
'use strict';
window.mmReady = true; // tells init.js that scripts are running (cancels the failsafe)

const $ =(sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Only allow http(s) image URLs in the lightbox
function safeImageURL(url = '') {
  try {
    const u = new URL(url, window.location.origin);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menuBtn');
const mobileMenu = $('#mobileMenu');
if (menuBtn && mobileMenu) {
  const setMenu = (open) => {
    mobileMenu.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    const icon = $('i', menuBtn);
    if (icon) icon.className = open ? 'bi bi-x-lg' : 'bi bi-list';
  };
  menuBtn.addEventListener('click', () => setMenu(mobileMenu.classList.contains('hidden')));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
}

/* ---------- Sticky navbar shadow + back-to-top ---------- */
const navbar = $('#navbar');
const toTop = $('#toTop');
const onScroll = () => {
  const y = window.scrollY;
  if (navbar) navbar.classList.toggle('shadow-md', y > 10);
  if (toTop) toTop.classList.toggle('hidden', y < 600);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- Reveal on scroll + counters ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCount(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || reduceMotion) { el.textContent = String(target); return; }
  const duration = 1200;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = String(Math.round(target * p));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      $$('[data-count]', entry.target).forEach(animateCount);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  $$('[data-reveal]').forEach((el) => io.observe(el));
  const statCounters = $$('[data-count]').filter((el) => !el.closest('[data-reveal]'));
  const io2 = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); io2.unobserve(e.target); } });
  }, { threshold: 0.5 });
  statCounters.forEach((el) => io2.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Image fallback (demo images may fail to load) ---------- */
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && !img.dataset.failed) {
    img.dataset.failed = '1';
    img.removeAttribute('src');
    img.style.minHeight = '8rem';
  }
}, true);

/* ---------- Lightbox ---------- */
const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.classList.add('hidden');
  lightbox.classList.remove('flex');
  lightboxImg.removeAttribute('src');
  document.body.style.overflow = '';
};
$$('[data-lightbox]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const src = safeImageURL(btn.dataset.lightbox);
    if (!src) return;
    lightboxImg.src = src;
    lightboxImg.alt = btn.dataset.alt || '';
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    document.body.style.overflow = 'hidden';
    $('#lightboxClose').focus();
  });
});
if (lightbox) {
  $('#lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
}

/* ---------- Enquiry form validation (UX only; the server MUST re-validate) ---------- */
const form = $('#enquiryForm');
if (form) {
  const status = $('#formStatus');
  const phoneRe = /^(\+254|0)[17]\d{8}$/;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (id, msg) => {
    const out = $('#' + id + '-err');
    if (out) out.textContent = msg; // textContent only
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.className = 'text-center text-sm font-medium min-h-[1.25rem]';

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').replace(/\s+/g, '');
    const email = String(data.get('email') || '').trim();
    const level = String(data.get('level') || '');

    let ok = true;
    setError('name', ''); setError('phone', ''); setError('email', ''); setError('level', '');
    if (name.length < 2) { setError('name', 'Please enter your name.'); ok = false; }
    if (!phoneRe.test(phone)) { setError('phone', 'Enter a valid Kenyan phone number.'); ok = false; }
    if (email && !emailRe.test(email)) { setError('email', 'Enter a valid email address.'); ok = false; }
    if (!level) { setError('level', 'Please choose a level.'); ok = false; }
    if (!ok) return;

    // Honeypot: silently drop bot submissions
    if (data.get('website')) return;

    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    try {
      // URL-encoded (not multipart): Vercel functions parse it automatically
      const res = await fetch(form.action, { method: 'POST', body: new URLSearchParams(data), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Request failed');
      form.reset();
      status.textContent = 'Thank you! We will contact you shortly.';
      status.classList.add('text-green-600');
      window.location.assign('thank-you.html');
    } catch {
      status.textContent = 'Sorry, we could not send your enquiry. Please call us on +254 721 512 326.';
      status.classList.add('text-red-600');
    } finally {
      btn.disabled = false;
    }
  });
}

/* ---------- Gallery filter (gallery.html) ---------- */
const filterBtns = $$('[data-filter]');
if (filterBtns.length) {
  const items = $$('[data-cat]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('bg-brand-navy', on);
        b.classList.toggle('text-white', on);
        b.classList.toggle('bg-white', !on);
        b.classList.toggle('text-brand-navy', !on);
      });
      items.forEach((it) => it.classList.toggle('hidden', cat !== 'all' && it.dataset.cat !== cat));
    });
  });
}

/* ---------- Footer year ---------- */
const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

})();
