#!/usr/bin/env node
/**
 * Mama Malia Schools: page generator (no dependencies).
 *
 *   npm run pages
 *
 * - Builds every file in src/pages/*.html into a full page in the project root,
 *   wrapping it with partials/layout.html (head, header, footer).
 * - Refreshes the shared header/footer inside index.html and admissions.html
 *   (between the <!-- @header --> and <!-- @footer --> markers).
 * - Regenerates sitemap.xml.
 *
 * Edit the navbar/footer ONCE in partials/, then run the build.
 * Page files start with a <!--META { json } --> block (see src/pages/about.html).
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(root, p), s);
const SITE = 'https://www.mamamaliaschools.ac.ke';
const NAV = ['home', 'about', 'academics', 'admissions', 'campus-life', 'gallery', 'contact'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function header(current) {
  let h = read('partials/header.html');
  for (const k of NAV) {
    const on = k === current;
    h = h.split(`{{d:${k}}}`).join(on ? 'text-brand-blue border-b-2 border-brand-blue pb-1' : 'hover:text-brand-blue');
    h = h.split(`{{m:${k}}}`).join(on ? 'text-brand-blue' : '');
    h = h.split(`{{c:${k}}}`).join(on ? 'aria-current="page"' : '');
  }
  return h.replace(/ +>/g, '>').trimEnd(); // tidy "class=... >" left by empty aria-current
}

const footer = () => read('partials/footer.html').trimEnd();

function hero(meta) {
  if (!meta.hero) return '';
  const h = meta.hero;
  return `    <section class="hero-bg text-white relative overflow-hidden">
      <div class="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/5"></div>
      <div class="max-w-7xl mx-auto px-4 py-14 md:py-20 relative">
        <nav aria-label="Breadcrumb" class="text-sm text-white/80">
          <a href="index.html" class="inline-block py-2.5 hover:text-brand-yellow">Home</a>
          <i class="bi bi-chevron-right text-xs mx-1"></i>
          <span class="text-white">${esc(meta.crumb)}</span>
        </nav>
        <span class="mt-5 inline-flex items-center gap-2 bg-brand-yellow text-brand-navy text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full">${esc(h.eyebrow)}</span>
        <h1 class="font-heading font-extrabold text-4xl md:text-6xl mt-4 leading-tight">${esc(h.title)}</h1>
        <div class="swoosh w-56 mt-4"></div>
        <p class="mt-6 text-lg text-white/90 max-w-2xl">${esc(h.lead)}</p>
      </div>
    </section>`;
}

function jsonld(meta, file) {
  const graph = [];
  if (meta.crumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: meta.crumb, item: `${SITE}/${file}` },
      ],
    });
  }
  if (Array.isArray(meta.jsonld)) graph.push(...meta.jsonld);
  if (!graph.length) return '';
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
  return `  <script type="application/ld+json">\n${json}\n  </script>`;
}

// 404 is served from any URL depth, so its local links must be root-absolute
const makeAbsolute = (html) => html.replace(/\b(href|src)="(?![a-z][a-z0-9+.-]*:|#|\/)/gi, '$1="/');

/* ---------- 1. Build pages from src/pages ---------- */
const layout = read('partials/layout.html');
const cta = read('partials/cta.html').trimEnd();
const built = [];

for (const file of fs.readdirSync(path.join(root, 'src/pages')).filter((f) => f.endsWith('.html')).sort()) {
  const raw = read(`src/pages/${file}`);
  const m = raw.match(/^<!--META\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${file}: missing <!--META ... --> block`);
  const meta = JSON.parse(m[1]);
  const content = raw.slice(m[0].length).trimEnd();

  const tokens = {
    title: esc(meta.title),
    description: esc(meta.description),
    canonical: `${SITE}/${file}`,
    robots: meta.noindex ? '<meta name="robots" content="noindex, follow">' : '',
    ogTitle: esc(meta.ogTitle || meta.title),
    jsonld: jsonld(meta, file),
    header: header(meta.nav || ''),
    hero: hero(meta),
    content,
    cta: meta.cta ? cta : '',
    footer: footer(),
  };

  let html = layout;
  for (const [k, v] of Object.entries(tokens)) html = html.split(`{{${k}}}`).join(v);
  html = html.replace(/\n{3,}/g, '\n\n');
  if (meta.abs) html = makeAbsolute(html);

  write(file, html);
  built.push({ file, meta });
  console.log('built', file);
}

/* ---------- 2. Refresh header/footer in hand-written pages ---------- */
const handWritten = { 'index.html': 'home', 'admissions.html': 'admissions' };
for (const [file, current] of Object.entries(handWritten)) {
  let s = read(file);
  const hasMarkers = /<!-- @header -->/.test(s) && /<!-- @footer -->/.test(s);
  if (!hasMarkers) { console.warn(`skip ${file}: no @header/@footer markers`); continue; }
  s = s.replace(/<!-- @header -->[\s\S]*?<!-- @\/header -->/, () => `<!-- @header -->\n${header(current)}\n<!-- @/header -->`);
  s = s.replace(/<!-- @footer -->[\s\S]*?<!-- @\/footer -->/, () => `<!-- @footer -->\n${footer()}\n<!-- @/footer -->`);
  write(file, s);
  console.log('refreshed', file);
}

/* ---------- 3. Sitemap ---------- */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: '', priority: '1.0', freq: 'weekly' },
  { loc: 'admissions.html', priority: '0.9', freq: 'weekly' },
  ...built
    .filter((b) => !b.meta.noindex)
    .map((b) => ({ loc: b.file, priority: String(b.meta.priority || '0.7'), freq: b.meta.freq || 'monthly' })),
].sort((a, b) => Number(b.priority) - Number(a.priority));

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${SITE}/${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`);
console.log('sitemap.xml updated (' + urls.length + ' urls)');
