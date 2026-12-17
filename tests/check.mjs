import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext, Script } from 'node:vm';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const file = path => read('dist/' + path).toString();
const sha = createHash('sha256').update(read('reference/VILUNA-approved.png')).digest('hex');
assert.equal(sha, '8806b84d5ef83a641fec8600732fea4aaf3475745fa3e884f49b1aeb0c20d4bb');
const html = file('index.html');
const css = file('style.css');
const window = {};
runInNewContext(file('config.js'), {window});
const config = window.viluna;
new Script(file('app.js'));
assert.match(config.contact.whatsapp, /^420[0-9]{9}$/);
assert.match(config.studioEmail, /^[^@ ]+@[^@ ]+[.][a-z]+$/);
assert.doesNotMatch(html + file('app.js'), /ukázkový režim/i);
assert.equal(config.provisional, true);
assert.equal(config.services.length, 4);
assert.equal(config.contact.message, 'Dobrý den, ráda bych se objednala na prodloužení řas. Jaké máte volné termíny?');
const root = 'https://viluna.pages.dev/';
assert.match(html, /<meta name="robots" content="index,follow">/);
assert.doesNotMatch(html, /noindex|nofollow|noimageindex/i);
assert.equal(html.match(/rel="canonical"/g)?.length, 1);
assert.ok(html.includes('rel="canonical" href="' + root + '"'));
assert.equal(html.match(/<h1\b/g)?.length, 1);
assert.equal(html.match(/<h3>/g)?.length, config.services.length);
for (const {name, price, note} of config.services) {
  assert.ok(html.includes('<h3>'+name+'</h3><p>'+note+'</p></div><strong>'+price+'</strong>'));
}
assert.ok(html.includes('<p class="from">'+config.from+'</p>'));
for (const value of [config.contact.name, config.contact.address, config.contact.hours]) {
  assert.ok(html.includes('<dd>'+value+'</dd>'));
}
assert.match(css, /animation: orbit 60s linear infinite/);
assert.match(css, /prefers-reduced-motion: reduce/);
assert.equal(html.match(/class="reserve"/g).length, 2);
for (const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="' + anchor + '"'));
const assets = new Set([...html.matchAll(/(?:src|href)="(?!#|data:)([^"]+)"/g), ...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]));
let bytes = read('dist/index.html').length;
assert.ok(assets.delete(root)); // Only the canonical URL may be absolute.
for (const asset of assets) {
  assert.doesNotMatch(asset, /:|^\//);
  const size = statSync(new URL('../dist/' + asset, import.meta.url)).size;
  assert.ok(size > 0);
  bytes += size;
}
console.log('PASS · reference, booking config, syntax, links, motion, local assets · ' + bytes + ' bytes');
assert.equal(config.from, 'od 600 Kč');
assert.deepEqual(Array.from(config.services, s => [s.name, s.price, s.fan, s.note]), [
  ['Klasické řasy', '600 Kč', 1, 'Jedna řasa na jednu přírodní'],
  ['2D objem', '700 Kč', 2, 'Vějířek ze dvou řas'],
  ['3D objem', '800 Kč', 3, 'Vějířek ze tří řas'],
  ['Doplnění řas', '500 Kč', 0, 'Obnovení plnosti řas']
]);
assert.deepEqual([config.contact.name, config.contact.address, config.contact.hours],
  ['Viktoria', 'Praha – Zbraslav', 'Dle domluvy']);
assert.match(html, /Ukázkové ceny/);
assert.match(html, /© 2026 VILUNA/);
assert.match(html, /digital studio/);
assert.equal(createHash('sha256').update(read('dist/assets/eye.webp')).digest('hex'),
  '1591372396dd3fc687aba04482c6e144f68cf28b0b0dce3b3f7a32d29389e9df');
console.log('PASS · unchanged open eye, updated pricing, lash counts, contacts, studio');
assert.match(html, /<html lang="cs">/);
assert.match(html, /<title>VILUNA \| Prodloužení řas Praha – Zbraslav<\/title>/);
assert.match(html, /<meta name="description" content="Prodloužení řas v Praze na Zbraslavi. Klasické řasy, 2D a 3D objem od 600 Kč. Rezervace přes WhatsApp.">/);
const og = Object.fromEntries([...html.matchAll(/property="og:([^"]+)" content="([^"]+)"/g)].map(m=>m.slice(1)));
assert.equal(og.title, 'VILUNA | Prodloužení řas');
assert.equal(og.description,'Vesmír ve vašem pohledu. Prodloužení řas Praha – Zbraslav od 600 Kč.');
assert.equal(og.type,'website');
assert.equal(og.locale,'cs_CZ');
assert.equal(og.url, root);
assert.equal(og.image, root+'assets/viluna-share.jpg');
assert.equal(og['image:width'], '1200');
assert.equal(og['image:height'], '630');
assert.equal(og['image:type'], 'image/jpeg');
const share = read('dist/' + og.image.slice(root.length));
const start = share.indexOf(Buffer.from([0xff,0xc0]));
assert.ok(start > 0);
assert.deepEqual([share.readUInt16BE(start+7),share.readUInt16BE(start+5)],[1200,630]);
const ico = read('dist/favicon.ico');
assert.equal(ico.readUInt16LE(2),1);
assert.equal(ico.readUInt16LE(4),3);
for (const [i,size] of [16,32,48,180].entries()) {
  const name = size === 180 ? 'apple-touch-icon.png' : 'favicon-' + size + 'x' + size + '.png';
  assert.ok(assets.has(name));
  const png = read('dist/' + name);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[size,size]);
  if (size !== 180) assert.deepEqual([...ico.subarray(6+i*16,8+i*16)], [size,size]);
}
const data = JSON.parse(html.match(/<script type="application\/ld\+json">([^]+?)<\/script>/)[1]);
assert.equal(data['@type'], 'Service');
assert.equal(data.provider.name, config.contact.name);
assert.equal(data.areaServed.name, config.contact.address);
assert.deepEqual(data.serviceType,Array.from(config.services, s=>s.name));
assert.equal(data['@context'], 'https://schema.org');
assert.equal(data.url, root);
assert.equal(data.image, og.image);
assert.equal(data.brand.name, 'VILUNA');
assert.deepEqual([...file('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]), [root]);
assert.equal(file('robots.txt'), 'User-agent: *\nAllow: /\nSitemap: '+root+'sitemap.xml\n');
console.log('PASS · icons, preview size, Czech metadata, structured data and production indexing');
