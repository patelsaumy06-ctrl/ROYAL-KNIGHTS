import { readFile, writeFile } from 'node:fs/promises';
import { ROUTES } from '../src/seo/routes.js';
import { replaceHead, renderHead } from './seo-html.mjs';

const template = await readFile('dist/index.html', 'utf8');
if (!template.includes('<!-- SEO:START -->')) throw new Error('SEO template marker is missing');
for (const [key, route] of Object.entries(ROUTES)) {
  if (route.path === '/') continue;
  await writeFile(`dist${route.path}.html`, replaceHead(template, key));
}
// Firebase serves this file with HTTP 404 when no file or rewrite matches.
await writeFile('dist/404.html', `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">${renderHead('notFound')}<style>body{margin:0;padding:64px 24px;background:#FAFCFF;color:#0F172A;font-family:Inter,sans-serif;text-align:center}a{color:#2563EB}</style></head><body><main><h1>Page not found</h1><p>The requested page is not available.</p><a href="/">Return to the NeedLink AI portal</a></main></body></html>`);
console.log(`SEO: generated ${Object.keys(ROUTES).length} route documents and a standalone 404.`);
