// Run on a read-only GitHub runner after pushing the production branch.
import { readFileSync, readdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';

const base = 'https://viluna.pages.dev/';
const read = file => readFileSync('dist/' + file);

async function verify(file) {
  const url = base + (file === 'index.html' ? '' : file);
  const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(15000)});
  assert.equal(response.status, 200, url);
  const robots = response.headers.get('x-robots-tag') || '';
  assert.doesNotMatch(robots, /noindex|nofollow|noimageindex|none|unavailable_after/i, url + ' ' + robots);
  const mime = response.headers.get('content-type')?.split(';')[0];
  const type = file.split('.').pop();
  const expected = {html:'text/html',txt:'text/plain',jpg:'image/jpeg',webp:'image/webp',png:'image/png'};
  if (expected[type]) assert.equal(mime, expected[type], url);
  if (type === 'xml') assert.match(mime, /^(text|application)\/xml$/);
  const body = Buffer.from(await response.arrayBuffer());
  assert.ok(body.equals(read(file)), 'Waiting for deployed bytes of ' + file);
  console.log(200, url, mime, body.length, 'X-Robots-Tag:', robots || 'absent');
}

for (let attempt = 1; ; attempt++) {
  try {
    for (const name of ['index.html', 'robots.txt', 'sitemap.xml', 'app.js']) await verify(name);
    break;
  } catch (error) {
    if (attempt >= 16) throw error;
    console.log(error.message);
    await sleep(10000);
  }
}
const graphics = readdirSync('dist/assets').filter(name=>!name.endsWith('.txt')).map(name=>'assets/'+name);
const icons = readdirSync('dist').filter(name=>/\.(ico|png)$/.test(name));
for (const name of ['config.js', 'style.css', ...graphics, ...icons]) await verify(name);
console.log('PASS · Cloudflare matches the tested files, no blocking HTTP headers');
