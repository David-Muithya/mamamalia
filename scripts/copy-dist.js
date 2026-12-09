// Copies ONLY the files that should be public into dist/ (the Vercel "Output Directory").
// This keeps src/, partials/, scripts/, package.json, node_modules/ and *.md off the live site.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Top-level public files
const files = fs.readdirSync(root).filter((f) =>
  /\.html$/.test(f) || ['robots.txt', 'sitemap.xml', 'site.webmanifest', 'favicon.ico'].includes(f)
);
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(dist, f));

// assets/ (skip the Tailwind source file)
fs.cpSync(path.join(root, 'assets'), path.join(dist, 'assets'), {
  recursive: true,
  filter: (src) => !src.endsWith('tailwind.input.css'),
});

// Sanity check: the build must have produced these, or fail loudly instead of deploying a broken site
const required = ['index.html', '404.html', 'assets/css/style.css', 'assets/js/main.js', 'assets/js/init.js',
  'assets/vendor/bootstrap-icons/bootstrap-icons.min.css', 'assets/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2'];
const missing = required.filter((r) => !fs.existsSync(path.join(dist, r)));
if (missing.length) {
  console.error('BUILD FAILED. Missing from dist/:\n  ' + missing.join('\n  '));
  process.exit(1);
}
console.log(`dist/ ready: ${files.length} root files + assets/`);
