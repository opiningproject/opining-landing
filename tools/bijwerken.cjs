// Haalt de landing page op uit ../opining-landing en maakt er de deelbare kopie van.
// Gebruik: node tools/bijwerken.cjs
const fs = require('fs'), path = require('path');
const src = path.resolve(__dirname, '../../opining-landing'), dst = path.resolve(__dirname, '..');
const pages = ['index', 'pricing', 'company', 'contact', 'login', 'register', 'privacy', 'voorwaarden', 'binnenkort', 'case-biryani-house', 'demo'].map(p => p + '.html');
const files = [...pages, 'css/styles.css', 'js/i18n.js', 'js/nav.js', 'js/form.js'];
// GitHub Pages let op hoofdletters, Windows niet: alles in één map zonder spatie.
const fix = s => s.replace(/assets\/payment methods\//gi, 'assets/payment-methods/').replace(/assets\/payment%20methods\//gi, 'assets/payment-methods/');
const assets = new Set();
fs.rmSync(path.join(dst, 'assets'), { recursive: true, force: true });
for (const f of files) {
  let t = fs.readFileSync(path.join(src, f), 'utf8').replace(/^\uFEFF/, '');
  for (const m of t.matchAll(/assets\/[\w./ %-]+?\.(?:png|jpe?g|svg|webp|gif|ico)/g)) assets.add(decodeURIComponent(m[0]));
  t = fix(t);
  if (f.endsWith('.html') && !t.includes('name="robots"')) t = t.replace('<head>', '<head>\n  <meta name="robots" content="noindex" />');
  fs.mkdirSync(path.dirname(path.join(dst, f)), { recursive: true });
  fs.writeFileSync(path.join(dst, f), t);
}
for (const a of assets) {
  if (!fs.existsSync(path.join(src, a))) { console.log('ontbreekt:', a); continue; }
  const to = path.join(dst, fix(a));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(src, a), to);
}
// Elke verwijzing moet letterlijk (ook qua hoofdletters) bestaan
for (const f of pages) for (const m of fs.readFileSync(path.join(dst, f), 'utf8').matchAll(/(?:src|href|srcset)="([^"#:]+)(?:#[^"]*)?"/g)) {
  const parts = decodeURIComponent(m[1]).split('/'); let dir = dst;
  for (const p of parts) { if (!fs.existsSync(dir) || !fs.readdirSync(dir).includes(p)) { console.log('dode link in', f, '->', m[1]); break; } dir = path.join(dir, p); }
}
console.log(assets.size, 'afbeeldingen,', pages.length, "pagina's");
