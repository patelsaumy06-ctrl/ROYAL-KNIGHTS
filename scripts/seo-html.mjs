import { metadataFor, SOCIAL_IMAGE, WEBSITE_SCHEMA } from '../src/seo/routes.js';

export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function renderHead(key) {
  const meta = metadataFor(key);
  const names = { description: meta.description, robots: meta.robots, 'twitter:card': 'summary_large_image', 'twitter:title': meta.title, 'twitter:description': meta.description, 'twitter:image': SOCIAL_IMAGE, 'twitter:image:alt': 'NeedLink AI community intelligence platform' };
  const properties = { 'og:type': 'website', 'og:site_name': 'NeedLink AI', 'og:title': meta.title, 'og:description': meta.description, 'og:image': SOCIAL_IMAGE, 'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': names['twitter:image:alt'] };
  if (meta.canonical) { names['twitter:url'] = meta.canonical; properties['og:url'] = meta.canonical; }
  return [
    '<!-- SEO:START -->', `<title>${escapeHtml(meta.title)}</title>`,
    ...Object.entries(names).map(([name, content]) => `<meta name="${name}" content="${escapeHtml(content)}" />`),
    ...Object.entries(properties).map(([property, content]) => `<meta property="${property}" content="${escapeHtml(content)}" />`),
    meta.canonical ? `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />` : '',
    key === 'portal' ? `<script id="site-schema" type="application/ld+json">${JSON.stringify(WEBSITE_SCHEMA).replace(/</g, '\\u003c')}</script>` : '',
    '<!-- SEO:END -->',
  ].join('\n');
}

export function replaceHead(html, key) {
  return html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, renderHead(key));
}
