# Mama Malia Schools Website: Project Guide

> Single source of truth for building the Mama Malia Centre of Excellence website.
> Follow this file for colors, structure, SEO and security. Update it when decisions change.

---

## 1. Project Overview

| Item | Detail |
|---|---|
| **School name** | Mama Malia Centre of Excellence (Mama Malia Academy & Girls High School / Mama Malia Schools) |
| **Tagline** | Nurturing Talent, Building a Brighter Future |
| **Motto** | Learn • Excel • Lead |
| **Secondary slogan** | Feel The Thrill, Track The Beat |
| **Positioning line** | A Centre of Academic Excellence, Discipline and Holistic Development |
| **Location** | Tseikuru, Kenya |
| **Levels offered** | Pre-Primary, Primary, Junior School, Senior School (all on one campus) |
| **Phone numbers** | +254 721 512 326, +254 724 583 996, +254 707 832 257 |
| **Main goal** | Drive admissions: the school is **currently enrolling new students** |
| **Primary CTA** | "Apply Now" / "Enquire Today" (call, WhatsApp, or form) |

### Design inspiration
- **Poster**: provides the brand colors, content, facilities and tone (blue + school-bus yellow, energetic, trustworthy).
- **EduNova reference layout** (landing page structure only, do NOT copy its name, logo, text or images): sticky navbar with CTA button, hero with headline + two buttons, floating stats bar, mission/vision split, programs card grid.
- Replace all placeholder imagery with real Mama Malia photos (building, school bus, labs, dining hall, students).

### Tech stack
- **HTML5**, **Tailwind CSS** (CDN for prototype, CLI build for production), **Bootstrap Icons**, **Vanilla JavaScript (ES6+)**
- Optional tiny backend for forms (PHP / Node / form service). See Section 9.
- No heavy frameworks. Keep the site fast on slow mobile networks (target audience in Kenya).

---

## 2. Brand Colors (Color Code System)

Colors are taken from the poster: deep navy headings, royal/sky blue building and sky, and the yellow school bus.

### 2.1 Core palette

| Token | Name | Hex | Use |
|---|---|---|---|
| `brand-navy` | Deep Navy | `#0B2A6B` | Headings, footer, navbar text, dark sections |
| `brand-navy-dark` | Midnight Navy | `#071B47` | Footer bottom bar, hover on navy |
| `brand-blue` | Royal Blue | `#1E5BB8` | Primary buttons, links, icons, borders |
| `brand-blue-light` | Sky Blue | `#4FA3E8` | Highlights, gradients, icon accents |
| `brand-sky` | Pale Sky | `#EAF3FF` | Section backgrounds, cards, hero wash |
| `brand-yellow` | School Bus Yellow | `#FFC107` | CTA buttons ("Apply Now"), badges, underline swooshes |
| `brand-yellow-dark` | Golden Yellow | `#E5A800` | Yellow hover/active state |
| `brand-white` | White | `#FFFFFF` | Backgrounds, text on dark |
| `brand-ink` | Body Text | `#1F2937` | Paragraph text |
| `brand-muted` | Muted Gray | `#6B7280` | Captions, secondary text |
| `brand-border` | Soft Border | `#D6E4F7` | Card borders, dividers |

### 2.2 Feedback colors
| Token | Hex | Use |
|---|---|---|
| `success` | `#16A34A` | Form success, check marks |
| `error` | `#DC2626` | Validation errors |
| `warning` | `#F59E0B` | Notices |

### 2.3 Usage rules
- **60 / 30 / 10 rule**: 60% white and pale sky, 30% blue/navy, 10% yellow. Yellow is for **calls to action and accents only**.
- Yellow buttons use **navy text** (`#0B2A6B`), never white (contrast).
- Blue buttons use white text.
- Body text on white must be `brand-ink` or `brand-navy` (WCAG AA 4.5:1 minimum).
- Hero gradient: `linear-gradient(135deg, #0B2A6B 0%, #1E5BB8 60%, #4FA3E8 100%)`.
- Section divider swoosh: yellow curved line (like the poster's underline under the tagline).

### 2.4 Tailwind config

```html
<script src="https://cdn.tailwindcss.com"></script>
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          brand: {
            navy: '#0B2A6B',
            'navy-dark': '#071B47',
            blue: '#1E5BB8',
            'blue-light': '#4FA3E8',
            sky: '#EAF3FF',
            yellow: '#FFC107',
            'yellow-dark': '#E5A800',
            ink: '#1F2937',
            muted: '#6B7280',
            border: '#D6E4F7',
          },
        },
        fontFamily: {
          heading: ['Poppins', 'system-ui', 'sans-serif'],
          body: ['Inter', 'system-ui', 'sans-serif'],
          accent: ['Playfair Display', 'Georgia', 'serif'], // italic taglines
        },
        boxShadow: { card: '0 8px 24px rgba(11,42,107,.12)' },
        borderRadius: { xl2: '1.25rem' },
      },
    },
  };
</script>
```

For production, use the Tailwind CLI with the same config in `tailwind.config.js` and do not ship the CDN script.

### 2.5 CSS variables (fallback for custom CSS)

```css
:root {
  --navy: #0B2A6B;
  --blue: #1E5BB8;
  --sky: #EAF3FF;
  --yellow: #FFC107;
  --ink: #1F2937;
}
```

---

## 3. Typography

| Role | Font | Weight | Notes |
|---|---|---|---|
| Headings (H1-H3) | **Poppins** | 600-800 | Bold navy, like "MAMA MALIA CENTRE OF EXCELLENCE" |
| Body | **Inter** | 400-500 | 16px base, line-height 1.6 |
| Taglines / quotes | **Playfair Display** *italic* | 400-600 | "Nurturing Talent, Building a Brighter Future" |

- Load fonts from Google Fonts with `display=swap` and only the weights listed.
- Scale: H1 `text-4xl md:text-6xl`, H2 `text-3xl md:text-4xl`, H3 `text-xl md:text-2xl`.

---

## 4. Project Structure

```
mama-malia-website/
├── index.html                  # Landing page
├── about.html
├── academics.html              # Pre-Primary, Primary, Junior, Senior
├── admissions.html             # Requirements, fees info, apply form
├── campus-life.html            # Facilities: water, solar, lab, dining, environment
├── gallery.html
├── news.html
├── contact.html                # Form, map, phone numbers
├── 404.html
├── thank-you.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── .htaccess                   # Security headers, caching (Apache) / or _headers (Netlify)
├── README.md
├── PROJECT_GUIDE.md            # This file
│
├── assets/
│   ├── css/
│   │   ├── tailwind.input.css  # @tailwind directives + custom layers
│   │   └── style.css           # Built/minified output
│   ├── js/
│   │   ├── main.js             # Navbar, scroll, animations, counters
│   │   ├── forms.js            # Validation + safe submit
│   │   ├── sanitize.js         # Escape/sanitize helpers (see Section 8)
│   │   └── gallery.js          # Lightbox (if used)
│   ├── img/
│   │   ├── logo/               # logo.svg, logo-white.svg, favicon set
│   │   ├── hero/               # Campus, bus, students (WebP + JPG fallback)
│   │   ├── facilities/         # water, solar, lab, dining, environment
│   │   ├── programs/           # pre-primary, primary, junior, senior
│   │   └── og/                 # og-image.jpg (1200x630)
│   └── fonts/                  # Only if self-hosting
│
├── partials/                   # Reusable header/footer snippets (copied or injected at build)
│   ├── header.html
│   └── footer.html
│
├── api/                        # Optional server-side form handlers
│   └── contact.php
│
└── tailwind.config.js
```

### Naming conventions
- Files and folders: `kebab-case`. Images: `descriptive-name-800w.webp`.
- JS: `camelCase` for variables/functions. CSS classes: Tailwind utilities first, custom classes `kebab-case`.
- One `<h1>` per page.

---

## 5. Landing Page Sections (index.html)

Build in this order:

1. **Top bar** (desktop): phone numbers, location (Tseikuru), "Admissions Open" badge in yellow.
2. **Sticky navbar**: logo (shield with graduation cap + "Learn • Excel • Lead"), links: Home, About, Academics, Admissions, Campus Life, Gallery, News, Contact, then a yellow **Apply Now** button. Mobile: hamburger menu.
3. **Hero**: large navy headline "Mama Malia Centre of Excellence", italic tagline, short description, two buttons: **Apply Now** (yellow) and **Call Us** (outline). Right side: campus/bus/student photo with a blue curved shape. Yellow swoosh under the tagline. Badge: "Now Admitting New Students".
4. **Stats bar** (floating card overlapping hero): Pre-Primary to Senior on one campus, 24/7 clean water, solar backup, 4 school levels. Use **real numbers only**; do not invent statistics such as "98% satisfaction".
5. **We Offer**: four cards with check icons: Pre-Primary, Primary, Junior School, Senior School.
6. **Mission & Vision**: split layout (photo left, text right). Get the real wording from the school; draft text must be approved.
7. **Why Choose Us / Facilities**: 5 cards from the poster
   - Clean & Safe Water Available 24/7
   - Solar Backups for Continuous Learning
   - Spacious & Modern Equipped Home Science Lab
   - Spacious Dining Hall & Modern Meals
   - Serene & Conducive Learning Environment
8. **School transport**: the yellow school bus feature.
9. **Admissions CTA banner**: navy-to-blue gradient, "Admissions Are Open", Apply / Call / WhatsApp buttons.
10. **Gallery preview**: 6 images with lightbox.
11. **Testimonials** (only with written permission from real parents).
12. **Contact strip + map**: three phone numbers (clickable), Tseikuru location, embedded map, short enquiry form.
13. **Footer**: logo, quick links, contacts, social links, "Learn • Excel • Lead", copyright.

### Bootstrap Icons to use
`bi-telephone-fill`, `bi-whatsapp`, `bi-geo-alt-fill`, `bi-envelope-fill`, `bi-mortarboard-fill`, `bi-book-fill`, `bi-droplet-fill`, `bi-sun-fill`, `bi-flask-fill`, `bi-egg-fried`, `bi-tree-fill`, `bi-bus-front-fill`, `bi-check-circle-fill`, `bi-arrow-right`, `bi-list`, `bi-x-lg`, `bi-facebook`, `bi-instagram`, `bi-youtube`.

```html
<link rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
  integrity="ADD_SRI_HASH_HERE" crossorigin="anonymous">
```

---

## 6. UI Component Rules

- **Primary button**: `bg-brand-yellow text-brand-navy font-semibold rounded-full px-6 py-3 hover:bg-brand-yellow-dark transition`
- **Secondary button**: `bg-brand-blue text-white rounded-full px-6 py-3 hover:bg-brand-navy`
- **Outline button**: `border-2 border-brand-blue text-brand-blue rounded-full px-6 py-3 hover:bg-brand-sky`
- **Card**: `bg-white rounded-xl2 shadow-card border border-brand-border p-6`
- **Section spacing**: `py-16 md:py-24`; container `max-w-7xl mx-auto px-4`.
- **Phone links**: `<a href="tel:+254721512326">`; **WhatsApp**: `https://wa.me/254721512326`.
- Mobile-first. Test at 360px, 768px, 1024px, 1440px.
- Floating WhatsApp / Call button on mobile (bottom right).

---

## 7. SEO

### 7.1 On-page requirements (every page)
- Unique `<title>` (50-60 chars) and `<meta name="description">` (140-160 chars).
- One `<h1>`; logical `h2`/`h3` hierarchy.
- `<html lang="en">`, canonical URL, viewport meta.
- Descriptive `alt` text on every image. Decorative images use `alt=""`.
- Lazy-load below-the-fold images: `loading="lazy"` plus width/height to prevent layout shift.
- Clean, readable URLs. Internal links use descriptive anchor text.

### 7.2 Target keywords
- Primary: *Mama Malia Schools*, *Mama Malia Academy*, *schools in Tseikuru*, *admissions open Tseikuru*
- Secondary: *pre-primary school Tseikuru*, *junior school Tseikuru*, *senior school admission*, *girls high school Tseikuru*, *CBC school Kenya*, *boarding/day school Tseikuru* (only if true)

### 7.3 Landing page head template

```html
<title>Mama Malia Schools | Admissions Open – Pre-Primary to Senior School, Tseikuru</title>
<meta name="description" content="Mama Malia Centre of Excellence in Tseikuru offers Pre-Primary, Primary, Junior and Senior School. Clean water, solar power, modern labs. Admissions now open. Call today.">
<link rel="canonical" href="https://www.mamamaliaschools.ac.ke/">
<meta name="theme-color" content="#0B2A6B">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:title" content="Mama Malia Schools | Admissions Open">
<meta property="og:description" content="Nurturing Talent, Building a Brighter Future. Pre-Primary, Primary, Junior and Senior School in Tseikuru.">
<meta property="og:image" content="https://www.mamamaliaschools.ac.ke/assets/img/og/og-image.jpg">
<meta property="og:url" content="https://www.mamamaliaschools.ac.ke/">
<meta property="og:locale" content="en_KE">

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image">
```

### 7.4 Structured data (JSON-LD)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "School",
  "name": "Mama Malia Centre of Excellence",
  "alternateName": "Mama Malia Schools",
  "slogan": "Nurturing Talent, Building a Brighter Future",
  "url": "https://www.mamamaliaschools.ac.ke/",
  "logo": "https://www.mamamaliaschools.ac.ke/assets/img/logo/logo.svg",
  "image": "https://www.mamamaliaschools.ac.ke/assets/img/og/og-image.jpg",
  "telephone": ["+254721512326", "+254724583996", "+254707832257"],
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Tseikuru",
    "addressCountry": "KE"
  }
}
</script>
```
Add `FAQPage` schema on admissions page once real FAQs exist.

### 7.5 Technical SEO
- `robots.txt`: allow all, block `/api/`, link to sitemap.
- `sitemap.xml`: list all public pages, submit in Google Search Console.
- Create a **Google Business Profile** for the school (huge for local search in Tseikuru).
- Performance targets (Lighthouse mobile): Performance 90+, SEO 100, Accessibility 95+, Best Practices 100.
  - Convert images to **WebP**, max 150 KB each, hero under 250 KB.
  - Minify CSS/JS, use `defer` on scripts, preconnect to font/CDN hosts.
- HTTPS everywhere, www/non-www redirect to a single canonical host.

---

## 8. Security

### 8.1 XSS (Cross-Site Scripting) Prevention

**Golden rule: treat all user input as untrusted, and escape on output.**

1. **Never use `innerHTML`, `outerHTML`, `document.write()` or `insertAdjacentHTML`** with user-controlled data. Use `textContent` / `innerText` or `createElement`.
2. **Never use `eval()`, `new Function()`, or `setTimeout("string")`.**
3. **Never put raw URL params, hash, or cookies into the DOM.** Validate first.
4. **Validate URLs** before using in `href`/`src`: allow only `https:`, `http:`, `tel:`, `mailto:`. Block `javascript:` and `data:`.
5. **Server side**: escape on output with `htmlspecialchars($s, ENT_QUOTES, 'UTF-8')` (PHP) or the equivalent; validate and sanitize all form fields; use prepared statements for any database.
6. If rich text from a CMS/admin is ever rendered, sanitize it with **DOMPurify**.
7. Add `rel="noopener noreferrer"` to every `target="_blank"` link.

**`assets/js/sanitize.js`**

```js
// Escape text for safe insertion into HTML contexts
export function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Allow only safe URL protocols
export function safeURL(url = '') {
  try {
    const u = new URL(url, window.location.origin);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol) ? u.href : '#';
  } catch {
    return '#';
  }
}

// Safe DOM write
export function setText(el, value) {
  el.textContent = value; // never innerHTML
}
```

### 8.2 Content Security Policy (CSP)

Start strict and loosen only what is needed. When using the Tailwind CDN during prototyping, you need `'unsafe-inline'`; **remove this in production by using the CLI build.**

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net;
  img-src 'self' data: https:;
  connect-src 'self';
  frame-src https://www.google.com/maps;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
```
Add `https://cdn.jsdelivr.net` to `style-src` if loading Bootstrap Icons from the CDN, or self-host the icon font to keep the policy tight.

### 8.3 Security headers (.htaccess example)

```apache
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "DENY"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set Content-Security-Policy "...(policy from 8.2)..."
</IfModule>

# Force HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Hide directory listings and sensitive files
Options -Indexes
<FilesMatch "^\.|\.(env|log|sql|bak|md)$">
  Require all denied
</FilesMatch>
```
Block public access to `PROJECT_GUIDE.md` and other `.md` files in production (covered above), or keep them out of the deploy folder.

### 8.4 Form security (contact + admission enquiry)

- **Client-side validation** (for UX only, never trust it): required fields, email format, Kenyan phone pattern `^(\+254|0)[17]\d{8}$`, max lengths.
- **Server-side validation is mandatory**: re-validate everything, trim, enforce length limits, whitelist expected fields.
- **Honeypot field** (hidden input bots fill in) + **Cloudflare Turnstile / reCAPTCHA v3** for spam.
- **Rate limiting**: max 5 submissions per IP per hour.
- **CSRF token** on every POST form if using a custom backend.
- **Header injection**: strip `\r` and `\n` from any value used in email headers.
- Use `method="POST"`, never GET, for forms. Use `autocomplete` attributes appropriately.
- Do not log or email sensitive child data unnecessarily. Collect only: parent name, phone, email, child's grade of interest, message.
- Show generic error messages; never reveal stack traces or server paths.

```html
<form action="/api/contact.php" method="POST" novalidate>
  <input type="hidden" name="csrf_token" value="{{TOKEN}}">
  <input type="text" name="website" class="hidden" tabindex="-1" autocomplete="off"> <!-- honeypot -->
  <!-- fields -->
</form>
```

### 8.5 General security checklist
- [ ] HTTPS with auto-renewing certificate; HSTS enabled
- [ ] Strong, unique hosting/cPanel/admin passwords + 2FA
- [ ] Keep server software, PHP and any libraries updated
- [ ] SRI (`integrity` + `crossorigin`) on all CDN scripts/styles, or self-host them
- [ ] No secrets, API keys or `.env` files in the public folder or Git
- [ ] `.gitignore` includes `.env`, `node_modules/`, `*.log`
- [ ] Disable directory listing; restrict upload folders (no script execution)
- [ ] File uploads (if any): whitelist types (pdf/jpg/png), max 5 MB, rename files, store outside web root
- [ ] Regular backups (weekly minimum), tested restore
- [ ] Hide server version info; custom 404 page
- [ ] Privacy policy page + cookie notice if analytics is used (Kenya Data Protection Act, 2019: handle children's and parents' data lawfully)
- [ ] Test with securityheaders.com, Mozilla Observatory and OWASP ZAP before launch

---

## 9. JavaScript Guidelines

- `<script src="assets/js/main.js" type="module" defer></script>` at end of body.
- No inline `onclick=""` handlers (blocks strict CSP). Use `addEventListener`.
- Features to implement:
  - Mobile menu toggle (with `aria-expanded`)
  - Sticky navbar shadow on scroll
  - Animated stat counters (IntersectionObserver)
  - Smooth scroll to sections
  - Gallery lightbox
  - Form validation and success/error messages (via `textContent`)
  - Back-to-top button and floating WhatsApp button
- Wrap logic in small functions, avoid globals, no jQuery.

---

## 10. Accessibility

- Semantic tags: `header`, `nav`, `main`, `section`, `footer`.
- "Skip to main content" link as the first focusable element.
- Visible focus rings (`focus-visible:ring-2 ring-brand-yellow`).
- Contrast: AA minimum. Do not place white text on yellow.
- Buttons are `<button>`, links are `<a>`. `aria-label` on icon-only buttons.
- Respect `prefers-reduced-motion` for animations.
- Forms: every input has a `<label>`; errors linked with `aria-describedby`.

---

## 11. Content Rules

- Use **only real information** supplied by the school: no invented statistics, awards, teacher counts or fees.
- Keep the poster's wording for headline claims (water 24/7, solar backup, Home Science lab, dining hall, serene environment).
- Keep consistent naming: "Mama Malia Centre of Excellence" (formal), "Mama Malia Schools" (short).
- Photos of children require **parent/guardian consent**. Prefer photos of the buildings, facilities and bus.
- Tone: warm, confident, professional; speak to parents ("Give your child a brighter future").
- Always keep the admission message visible: **"Admissions Open: Pre-Primary, Primary, Junior & Senior School."**

---

## 12. Development Workflow

1. Set up the folder structure (Section 4) and init Git.
2. Install Tailwind CLI: `npm init -y && npm i -D tailwindcss` then `npx tailwindcss -i ./assets/css/tailwind.input.css -o ./assets/css/style.css --watch`
3. Build the landing page section by section (Section 5), mobile first.
4. Add inner pages and reuse header/footer partials.
5. Add SEO (Section 7) and security headers (Section 8).
6. Test: Lighthouse, mobile devices, form submissions, broken links, keyboard navigation.
7. Deploy with HTTPS, submit sitemap to Google Search Console, set up Google Business Profile.
8. Production build: `npx tailwindcss -o ./assets/css/style.css --minify`

---

## 13. Pre-Launch Checklist

- [ ] All three phone numbers work with `tel:` links on mobile
- [ ] WhatsApp link opens correctly
- [ ] Logo, favicon and OG image added
- [ ] Real photos replace placeholders (compressed to WebP)
- [ ] Mission and vision text approved by the school
- [ ] Meta titles/descriptions unique on every page
- [ ] JSON-LD validated (Google Rich Results Test)
- [ ] Security headers and CSP active, no console errors
- [ ] Forms tested end to end (success, error, spam protection)
- [ ] Lighthouse scores meet targets
- [ ] Privacy policy and contact details published
- [ ] Sitemap submitted; analytics (privacy-friendly) connected

---

*Last updated: 9 November 2026. Admissions campaign is active, so keep "Admissions Open" prominent on the landing page.*

---

## 14. Page Build System (added 10 Nov 2026)

The navbar, footer, head and CTA banner are written **once** in `partials/` and shared by every page.

```
partials/
  layout.html     # <head>, SEO tags, JSON-LD slot, page skeleton
  header.html     # skip link, top bar, navbar, mobile menu
  footer.html     # footer, WhatsApp button, back-to-top
  cta.html        # "Give your child a brighter future" banner
src/pages/        # one file per page (content only)
  about.html  academics.html  campus-life.html  gallery.html
  contact.html  privacy.html  404.html  thank-you.html
scripts/build-pages.js
```

**Commands**
- `npm run build`: builds all pages, refreshes the header/footer in `index.html` and `admissions.html`, regenerates `sitemap.xml`, and compiles the minified CSS. Run before every deploy.
- `npm run pages`: pages and sitemap only. `npm run dev`: watch CSS while editing.

**Do not edit the generated root pages** (`about.html`, `academics.html`, ...). Edit `src/pages/*.html` or `partials/*` and rebuild.
`index.html` and `admissions.html` are hand-written; only the parts between `<!-- @header -->` / `<!-- @footer -->` markers are managed by the build.

**Adding a page:** create `src/pages/<name>.html` starting with a META block, then add a nav link in `partials/header.html` (and a `{{d:...}}` / `{{m:...}}` / `{{c:...}}` token set plus the key in `NAV` in `build-pages.js` if it should appear in the navbar).

```html
<!--META
{
  "title": "Page Title | Mama Malia Schools",   // 50-60 chars
  "description": "140-160 characters...",
  "nav": "about",                               // navbar key, omit for non-nav pages
  "crumb": "About",                             // breadcrumb label + JSON-LD
  "hero": { "eyebrow": "...", "title": "...", "lead": "..." },   // or false
  "cta": true,                                  // show the admissions banner
  "noindex": false,                             // true for thank-you/404
  "priority": "0.8"                             // sitemap priority
}
-->
<section> ...page content... </section>
```

**Scroll reveal rule:** add `data-reveal` to blocks that should fade in. Content stays visible without JavaScript (`init.js` + `html.js` class), so never hide content with plain CSS.

**Before launch:** replace draft text marked `DRAFT` in `src/pages/*.html`, add real photos, real logo, street address and office hours (contact page), and have the privacy policy reviewed.
