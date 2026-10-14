import { useEffect } from 'react';
import { metadataFor, SOCIAL_IMAGE, WEBSITE_SCHEMA } from '../seo/routes';

function upsert(selector, tag, attributes) {
  const matches = [...document.head.querySelectorAll(selector)];
  const element = matches.shift() || document.head.appendChild(document.createElement(tag));
  matches.forEach(duplicate => duplicate.remove());
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
}

export function usePageSEO(pageKey) {
  useEffect(() => {
    const meta = metadataFor(pageKey);
    document.title = meta.title;
    const names = {
      description: meta.description, robots: meta.robots,
      'twitter:card': 'summary_large_image', 'twitter:title': meta.title,
      'twitter:description': meta.description, 'twitter:image': SOCIAL_IMAGE,
      'twitter:image:alt': 'NeedLink AI community intelligence platform',
    };
    const properties = {
      'og:type': 'website', 'og:site_name': 'NeedLink AI', 'og:title': meta.title,
      'og:description': meta.description, 'og:image': SOCIAL_IMAGE,
      'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630',
      'og:image:alt': 'NeedLink AI community intelligence platform',
    };
    if (meta.canonical) {
      upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: meta.canonical });
      names['twitter:url'] = meta.canonical;
      properties['og:url'] = meta.canonical;
    } else {
      document.head.querySelectorAll('link[rel="canonical"], meta[property="og:url"], meta[name="twitter:url"]').forEach(tag => tag.remove());
    }
    Object.entries(names).forEach(([name, content]) => upsert(`meta[name="${name}"]`, 'meta', { name, content }));
    Object.entries(properties).forEach(([property, content]) => upsert(`meta[property="${property}"]`, 'meta', { property, content }));
    document.getElementById('site-schema')?.remove();
    if (pageKey === 'portal') {
      const schema = document.createElement('script');
      schema.id = 'site-schema';
      schema.type = 'application/ld+json';
      schema.textContent = JSON.stringify(WEBSITE_SCHEMA);
      document.head.appendChild(schema);
    }
  }, [pageKey]);
}
