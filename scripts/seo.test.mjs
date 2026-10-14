import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ROUTES, SITE_URL, metadataFor, pageFromPath } from '../src/seo/routes.js';

test('every supported URL maps to the right view, including trailing slashes', () => {
  for (const [key, { path }] of Object.entries(ROUTES)) {
    assert.equal(pageFromPath(path), key);
    if (path !== '/') assert.equal(pageFromPath(`${path}/`), key);
  }
  assert.equal(pageFromPath('/auth'), 'portal');
  assert.equal(pageFromPath('/unknown'), 'notFound');
  assert.equal(pageFromPath('/dashboard/unknown'), 'notFound');
  assert.equal(metadataFor('notFound').canonical, null);
});

test('built routes have one consistent metadata set before JavaScript', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [key, route] of Object.entries(ROUTES)) {
    const html = await readFile(route.path === '/' ? 'dist/index.html' : `dist${route.path}.html`, 'utf8');
    assert.equal((html.match(/<title>/g) || []).length, 1, key);
    for (const attribute of ['name="description"', 'name="robots"', 'rel="canonical"', 'property="og:url"', 'name="twitter:title"']) {
      assert.equal(html.split(attribute).length - 1, 1, `${key}: ${attribute}`);
    }
    assert.ok(html.includes(`href="${SITE_URL}${route.path}"`), key);
    assert.ok(html.includes(`content="${metadataFor(key).robots}"`), key);
    assert.ok(!html.includes('FAQPage'));
    assert.ok(!html.includes('priceCurrency'));
    assert.equal(html.includes('id="site-schema"'), key === 'portal');
    assert.ok(html.includes('/og-image.png'));
    titles.add(route.title); descriptions.add(route.description);
  }
  assert.equal(titles.size, Object.keys(ROUTES).length);
  assert.equal(descriptions.size, Object.keys(ROUTES).length);
});

test('sitemap contains only declared indexable URLs and robots allows noindex discovery', async () => {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls, Object.values(ROUTES).filter(route => route.indexable).map(route => SITE_URL + route.path));
  assert.ok(!sitemap.includes('<lastmod>'), 'Do not invent modification dates');
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
  assert.ok(!robots.includes('Disallow: /dashboard'));
  assert.ok(!robots.includes('Crawl-delay'));
});

test('hosting uses real files and a standalone 404 without SPA catch-all rewrites', async () => {
  const config = JSON.parse(await readFile('firebase.json', 'utf8'));
  assert.equal(config.hosting.cleanUrls, false, 'Keep Google verification HTML at its exact URL');
  assert.equal(config.hosting.trailingSlash, false);
  assert.equal(config.hosting.rewrites.length, Object.keys(ROUTES).length - 1);
  for (const rewrite of config.hosting.rewrites) {
    assert.ok(Object.values(ROUTES).some(route => rewrite.source === route.path));
  }
  const missing = await readFile('dist/404.html', 'utf8');
  assert.ok(missing.includes('noindex, follow'));
  assert.ok(!missing.includes('rel="canonical"'));
  assert.ok(missing.includes('href="/"'));
  const png = await readFile('dist/og-image.png');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
