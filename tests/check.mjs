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
assert.equal(config.contact.whatsapp, '', 'This review build must remain a demo');
assert.equal(config.provisional, true);
assert.equal(config.services.length, 4);
assert.equal(config.contact.message, 'Dobrý den, ráda bych se objednala na prodloužení řas. Jaké máte volné termíny?');
assert.match(html, /noindex/);
assert.match(css, /animation: orbit 60s linear infinite/);
assert.match(css, /prefers-reduced-motion: reduce/);
assert.equal(html.match(/class="reserve"/g).length, 2);
for (const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="' + anchor + '"'));
const assets = new Set([...html.matchAll(/(?:src|href)="(?!#|data:)([^"]+)"/g), ...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]));
let bytes = read('dist/index.html').length;
for (const asset of assets) {
  assert.doesNotMatch(asset, /:|^\//);
  const size = statSync(new URL('../dist/' + asset, import.meta.url)).size;
  assert.ok(size > 0);
  bytes += size;
}
console.log('PASS · reference, demo config, syntax, links, motion, local assets · ' + bytes + ' bytes');
assert.equal(config.from, 'od 600 Kč');
assert.deepEqual(Array.from(config.services, s => [s.name, s.price, s.fan, s.note]), [
  ['Klasické řasy', '600 Kč', 1, 'Jedna řasa na jednu přírodní'],
  ['2D objem', '700 Kč', 2, 'Vějířek ze dvou řas'],
  ['3D objem', '800 Kč', 3, 'Vějířek ze tří řas'],
  ['Doplnění řas', '500 Kč', 0, 'Obnovení plnosti řas']
]);
assert.deepEqual([config.contact.name, config.contact.address, config.contact.hours, config.studioEmail],
  ['Viktoria', 'Praha – Zbraslav', 'Dle domluvy', '']);
assert.match(html, /Ukázkové ceny/);
assert.match(html, /© 2026 VILUNA/);
assert.match(html, /digital studio/);
assert.equal(createHash('sha256').update(read('dist/assets/eye.webp')).digest('hex'),
  '1591372396dd3fc687aba04482c6e144f68cf28b0b0dce3b3f7a32d29389e9df');
console.log('PASS · unchanged open eye, updated pricing, lash counts, contacts, studio');
