// Copies Bootstrap Icons (CSS + fonts) into assets/ so the site is self-hosted (no CDN needed).
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'node_modules', 'bootstrap-icons', 'font');
const dest = path.join(__dirname, '..', 'assets', 'vendor', 'bootstrap-icons');

fs.mkdirSync(path.join(dest, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(src, 'bootstrap-icons.min.css'), path.join(dest, 'bootstrap-icons.min.css'));
for (const f of fs.readdirSync(path.join(src, 'fonts'))) {
  fs.copyFileSync(path.join(src, 'fonts', f), path.join(dest, 'fonts', f));
}
console.log('Bootstrap Icons copied to', dest);
