import assert from 'node:assert/strict';
import { ROUTES } from '../src/seo/routes.js';
const origin = process.env.SEO_TEST_ORIGIN || 'http://127.0.0.1:5000';
for (const [key, route] of Object.entries(ROUTES)) {
  const response = await fetch(origin + route.path, { redirect: 'manual' });
  assert.equal(response.status, 200, `${route.path}: expected 200`);
  const html = await response.text();
  assert.ok(html.includes(route.indexable ? 'index, follow' : 'noindex, follow'), key);
}
for (const path of ['/missing-seo-test', '/dashboard/missing', '/about', '/missing.js', '/dashboardXhtml']) {
  const response = await fetch(origin + path, { redirect: 'manual' });
  assert.equal(response.status, 404, path);
}
const aliases = [['/auth', '/'], ['/auth/', '/'], ['/index.html', '/']];
for (const route of Object.values(ROUTES)) {
  if (route.path !== '/') for (const suffix of ['/', '.html', '.html/']) aliases.push([route.path + suffix, route.path]);
}
for (const [path, destination] of aliases) {
  const response = await fetch(origin + path, { redirect: 'manual' });
  assert.equal(response.status, 301, path);
  assert.equal(new URL(response.headers.get('location'), origin).pathname, destination, path);
  assert.equal((await fetch(new URL(response.headers.get('location'), origin), { redirect: 'manual' })).status, 200, `${path}: no redirect chain`);
}
for (const path of ['/robots.txt', '/sitemap.xml', '/og-image.png', '/googled8ce14398ca98b4c.html']) {
  assert.equal((await fetch(origin + path, { redirect: 'manual' })).status, 200, path);
}
console.log(`Hosting HTTP checks passed: 12 routes, 5 real 404s, ${aliases.length} single-hop redirects, 4 static resources.`);
const html = await (await fetch(origin)).text();
const asset = html.match(/src="(\/assets\/[^\"]+\.js)"/)[1];
const assetResponse = await fetch(origin + asset);
assert.ok(assetResponse.headers.get('cache-control').includes('immutable'));
console.log('Fingerprint asset cache header verified.');
