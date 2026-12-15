// Local rendering only. Without a confirmed address the prototype stays private
// and advertises no public page in the sitemap.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';

export function renderMetadata(html, config, publicURL) {
  let base = './';
  if (publicURL) {
    const url = new URL(publicURL);
    if (url.protocol !== 'https:' || url.username || url.password || url.search ||
        url.hash || !url.pathname.endsWith('/') || /[&<>"']/.test(url.href)) {
      throw new Error('Supply a confirmed HTTPS site root ending in /');
    }
    base = url.href;
  }
  const image = base + 'assets/viluna-share.jpg';
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'VILUNA | Prodloužení řas',
    serviceType: config.services.map(s => s.name),
    provider: { '@type': 'Person', name: config.contact.name },
    brand: { '@type': 'Brand', name: 'VILUNA' },
    areaServed: { '@type': 'Place', name: config.contact.address },
    ...(publicURL ? {url: base, image} : {})
  };
  const tags = [
    '<meta name="robots" content="' + (publicURL ? 'index,follow' : 'noindex,nofollow') + '">',
    '<link rel="canonical" href="' + base + '">',
    '<meta property="og:url" content="' + base + '">',
    '<meta property="og:image" content="' + image + '">',
    '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>'
  ];
  const block = /<!-- site:begin -->[^]*?<!-- site:end -->/;
  if (!block.test(html)) throw new Error('Missing metadata block');
  return {
    'index.html': html.replace(block, () => ['<!-- site:begin -->', ...tags, '<!-- site:end -->'].join('\n  ')),
    'robots.txt': 'User-agent: *\n' + (publicURL ? 'Allow: /\nSitemap: ' + base + 'sitemap.xml\n' : 'Disallow: /\n'),
    'sitemap.xml': [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      publicURL ? '  <url><loc>' + base + '</loc></url>' : '  <!-- No public URL for the private preview. -->',
      '</urlset>', ''
    ].join('\n')
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const dist = new URL('../dist/', import.meta.url);
  const read = name => readFileSync(new URL(name, dist), 'utf8');
  const window = {};
  runInNewContext(read('config.js'), {window});
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--public-url' || !args[1])) {
    throw new Error('Expected no arguments or --public-url <confirmed-url>');
  }
  const output = renderMetadata(read('index.html'), window.viluna, args[1]);
  for (const [name, content] of Object.entries(output)) writeFileSync(new URL(name, dist), content);
}
