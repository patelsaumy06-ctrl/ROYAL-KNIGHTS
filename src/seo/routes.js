// Production origin confirmed in the supplied index.html, sitemap and Firebase project.
export const SITE_URL = 'https://needlink-ai.web.app';
export const SOCIAL_IMAGE = `${SITE_URL}/og-image.png`;

export const CONTACT_URL = 'https://patelsaumy06-ctrl.github.io/portfolio/#contact';

export const ROUTES = {
  about: { path: '/about', title: 'About Needlink AI | NeedLink AI', description: 'See how Needlink AI helps community teams coordinate volunteers and track requests.' },
  privacy: { path: '/privacy', title: 'Privacy Policy | NeedLink AI', description: 'Review the draft privacy policy for the Needlink AI workspace.' },
  terms: { path: '/terms', title: 'Terms of Service | NeedLink AI', description: 'Review the draft terms for using Needlink AI.' },
  notifications: { path: '/notifications', title: 'Alerts | NeedLink AI', description: 'View recent updates for your organisation.' },
  portal: { path: '/', title: 'NeedLink AI | NGO Community Intelligence Portal', description: 'Sign in to NeedLink AI, the community intelligence portal for NGOs coordinating humanitarian crisis response and volunteers.', indexable: true },
  signup: { path: '/signup', title: 'Create an NGO Account | NeedLink AI', description: 'Create your NGO account to access the NeedLink AI community intelligence platform.' },
  landing: { path: '/home', title: 'Platform Overview | NeedLink AI', description: 'Explore the NeedLink AI tools for community intelligence and humanitarian response. Sign in to access the platform.' },
  dashboard: { path: '/dashboard', title: 'Crisis Command Dashboard | NeedLink AI', description: 'Sign in to view your organization’s crisis response dashboard and active incidents.' },
  map: { path: '/map', title: 'Crisis Map | NeedLink AI', description: 'Sign in to view crisis locations and coordinate your organization’s field response.' },
  volunteers: { path: '/volunteers', title: 'Volunteer Coordination | NeedLink AI', description: 'Sign in to manage your organization’s volunteer availability, skills and assignments.' },
  insights: { path: '/insights', title: 'Community Insights | NeedLink AI', description: 'Sign in to review community needs and humanitarian response intelligence.' },
  communityNeeds: { path: '/community-needs', title: 'Community Needs | NeedLink AI', description: 'Sign in to review your organization’s community relief requests and field reports.' },
  pipeline: { path: '/crisis-pipeline', title: 'Crisis Response Pipeline | NeedLink AI', description: 'Sign in to follow incidents through your organization’s crisis response pipeline.' },
  tasks: { path: '/tasks', title: 'Response Tasks | NeedLink AI', description: 'Sign in to manage relief tasks, responder assignments and resolution progress.' },
  reports: { path: '/reports', title: 'Impact Reports | NeedLink AI', description: 'Sign in to review your organization’s humanitarian response reports.' },
  upload: { path: '/upload', title: 'Field Report Upload | NeedLink AI', description: 'Sign in to upload field reports and community survey data to NeedLink AI.' },
};
export const NOT_FOUND = { title: 'Page Not Found | NeedLink AI', description: 'This page could not be found. Return to the NeedLink AI portal.', indexable: false };
export const WEBSITE_SCHEMA = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'NeedLink AI', inLanguage: 'en' };

export function pageFromPath(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  if (path === '/auth' || path === '/index.html') return 'portal';
  return Object.keys(ROUTES).find(key => ROUTES[key].path === path) || 'notFound';
}
export function metadataFor(pageKey) {
  const route = ROUTES[pageKey] || NOT_FOUND;
  return { ...route, canonical: route.path ? `${SITE_URL}${route.path}` : null, robots: route.indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow' };
}
export function navigateLink(event, navigate, page) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(page);
}
