# NeedLink AI — SEO implementation and validation

Audit date: 14 October 2026. Source: the supplied `ROYAL-KNIGHTS.zip`. Production origin found in the project: **https://needlink-ai.web.app**. The original ZIP was not changed.

The revised source is provided in `ROYAL-KNIGHTS-SEO.zip` and `ROYAL-KNIGHTS/`. The changes are implemented and locally tested. **They have not been deployed, and production behavior has not been verified.** The web retrieval tool could not access the production origin; direct HTTPS requests failed TLS negotiation from this environment. This does not establish that the site is down.

## 1. Findings from the actual project

| Finding | Evidence and consequence | Disposition |
| --- | --- | --- |
| Vite 8, React 19, npm, Firebase Hosting | `package.json`, npm lockfile, Vite config, Firebase config and deployment workflows. The separate Node backend is configured through `VITE_API_URL`. | Retained. No application dependency added. |
| Client rendering, no SSR or prerendering | `index.html` had an empty root; `main.jsx` uses `createRoot`. | Still client rendered; metadata now exists in route-specific built HTML. Full content prerendering is a recommendation, not a completed change. |
| Public visitors see authentication | `App.jsx` returned `Auth` whenever no NGO session existed. The marketing-style `Landing` was behind authentication. | Preserved. The public portal remains `/`; authenticated platform overview is `/home`. |
| Sitemap advertised private, nonfunctional URLs | Nine sitemap entries, including dashboard, map and reports; navigation was React state only, initialized to `landing`. | Sitemap reduced to the one genuinely public, indexable portal URL. Known private paths now resolve to their intended views after login. |
| Canonical did not describe the requested page | Anonymous root changed canonical to `/auth`; private state changes advertised paths that were never read on startup. | One route registry now drives paths, titles, descriptions, canonical URLs and indexing policy. |
| All nonexistent paths received the app | Firebase's `**` rewrite hid genuine 404s and could create soft 404s. | Exact known-route rewrites plus a standalone HTTP 404 document. |
| Incomplete metadata updates | Hook updated some existing tags only; Twitter metadata stayed stale. | Reusable hook creates or updates tags, removes duplicates and synchronizes social metadata. |
| Unsupported structured data | FAQ schema had no corresponding public FAQ; free-price offers and other claims were not substantiated on the public sign-in screen. | Replaced with minimal `WebSite` identity data on `/` only. No claims of rich-result eligibility. |
| Large eager JavaScript payload | Dashboard, map, reporting and other screens were imported eagerly. | Ten authenticated screens now use `React.lazy` with a loading boundary. |
| Social image was SVG | Original Open Graph image was an SVG. | Exported the existing artwork as a 1200 × 630 PNG and updated social tags. Original SVG retained. |
| Weak navigation semantics | Sidebar `href="#"`, footer spans, and sign-up/sign-in spans. | Real links for navigation, preserving modifier/new-tab clicks and styling. |
| Existing links target missing screens | Alerts/notifications, About, Contact, Privacy Policy and Terms have no corresponding page implementation. | Still require actual content/features. Unsupported paths now show a 404 rather than an empty view; no legal or business content was invented. |
| Deployment targets conflicted | `npm run deploy` used GitHub Pages, but configuration and CI deploy to Firebase. | Deployment script now targets Firebase Hosting; CI runs the SEO tests and explicitly uses Node 24. |

No accidental `noindex` was found in the original source. The problem was that private states inherited indexable metadata. New `noindex` directives on account creation and authenticated screens are intentional.

## 2. Implemented behavior

- `/` is the existing public sign-in portal, with a unique title, description, canonical, Open Graph/Twitter tags and minimal website identity schema. Keywords describe the actual NGO/community-intelligence product; no keyword list or stuffing was added.
- `/signup` preserves account creation and receives its own metadata plus `noindex, follow`.
- `/home`, `/dashboard`, `/map`, `/volunteers`, `/insights`, `/community-needs`, `/crisis-pipeline`, `/tasks`, `/reports` and `/upload` are authenticated application views. Their HTML has unique metadata and `noindex, follow` even before JavaScript executes. Logged-out visitors still see sign-in. A requested private route is retained through login.
- Back/forward navigation updates the selected view. Transient navigation context is cleared on history navigation. The original navigation callbacks and API clients remain in use.
- `/auth` redirects to `/`; `/index.html` redirects to `/`; trailing-slash and `.html` aliases of supported pages redirect directly to their preferred URLs.
- Unknown URLs return a genuine HTTP 404 under Firebase Hosting. The static error page has `noindex`, no invented canonical, and a descriptive home link.
- Only public `/` is in the sitemap. Robots permits crawlers to read private-page `noindex` tags; it does not block those pages. Authentication remains the protection for application data—robots directives are not access control.
- Removed unsupported `Host` and Google-irrelevant `Crawl-delay` directives. Removed unsubstantiated sitemap timestamps, priorities and change frequencies.
- Moved the existing font stylesheet request from a CSS `@import` into the document head, preserving the same font request and `display=swap`. Added immutable caching for fingerprinted `/assets/` files.
- Kept the existing heading structure: a single visible H1 was verified on sign-in at mobile, tablet and desktop widths. Password buttons now have accessible names; sign-in inputs are associated with their labels and have autocomplete hints.
- There are no `<img>` elements in the current JSX. The approximately 45 KB `hero.png` is not referenced by the UI. No image lazy-loading or hero conversion was added because it would not improve the loaded pages. The public social PNG has explicit metadata dimensions and alt text.
- A short no-JavaScript fallback explains the product and the need to enable JavaScript. This is **not** full prerendering.

## 3. Validation and its limits

| Check | Result |
| --- | --- |
| Locked dependency installation | `npm ci` passed using the existing lockfile. |
| Original and updated production builds | Both passed. Final `npm run build` produces all 12 route HTML documents and `404.html`. |
| SEO checks | Four automated suites passed: route mapping, unique/pre-JS metadata, sitemap/robots policy, and built assets/404 configuration. |
| Actual Firebase Hosting emulator | 12 route responses returned 200; 5 unknown-path cases returned 404; 36 aliases redirected in one hop; robots, sitemap, social image and the exact Google verification file returned 200. Fingerprinted asset caching was checked separately. |
| Browser rendering | Sign-in and sign-up tested at widths 390, 768 and 1440. Navigation, back/forward and sign-up refresh passed. No horizontal overflow on the tested sign-in layouts. |
| Visual regression | Sign-in screenshots had zero differing pixels at 390/1440 widths and six differing pixels at 768 width (0.0008% of the image), above the comparison tolerance. External services/fonts were blocked consistently in both versions. This is not a visual comparison of every authenticated screen. |
| Private route gates | All ten private routes showed sign-in to an anonymous browser and retained the correct canonical and `noindex` metadata. |
| Authenticated routing | Nine screens navigated using an isolated mocked Firebase session; direct `/tasks` opening and refresh retained the route. Live Google Maps, backend mutations, real authentication and Firestore integrations were not exercised. |
| Runtime observations | No unexpected public-page exceptions in the offline browser checks. Both original and updated versions produced existing `Failed to fetch` errors with external services blocked. These were recorded rather than represented as a clean live integration test. |
| Full repository lint | Still fails: original 78 errors/7 warnings; final 76 errors/7 warnings. Broad pre-existing lint cleanup was not performed. |
| Production deployment/indexing | Not performed or verified. No Search Console account or ranking data was available. |

Local Lighthouse 13.5 mobile runs used simulated throttling, local static serving, test-only Firebase configuration and blocked HTTPS third-party requests. These are indicative lab measurements, not production field data or proof of passing Core Web Vitals.

| Local mobile measurement | Original | Updated |
| --- | ---: | ---: |
| Performance score | 55 | 60 |
| Largest Contentful Paint | 12.6 s | 7.7 s |
| First Contentful Paint | 11.8 s | 6.5 s |
| Total Blocking Time | 50 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Accessibility score | 81 | 95 |
| Automated SEO score | 100 | 100 |

The original already scored 100 in Lighthouse SEO despite its routing/indexing problems. That score is a limited checklist, not a ranking or indexing assessment. LCP remains poor in this lab test. INP was not measured; TBT is not INP. Real LCP, INP and CLS need production PageSpeed Insights/CrUX and Search Console data. See [PageSpeed Insights measurement guidance](https://developers.google.com/speed/docs/insights/v5/about).

Initial JavaScript observed in the browser fell from approximately **2.07 MB to 0.90 MB** uncompressed. Locally calculated gzip totals fell from approximately **616 KB to 283 KB**. These totals include the files loaded on the initial portal visit, not just the entry bundle. Code splitting increased the number of initial script files from 3 to 32; further reduction of shared/eager dependencies remains worthwhile. The measurements are not actual CDN transfer sizes.

## 4. Hosting and release instructions

1. Merge the delivered source changes into the existing project, preserving your real frontend environment and server environment. The deliverable deliberately excludes `.env`, server `.env`, Git history, dependencies and test builds. Do not publish environment files or copy server secrets into `VITE_*` variables.
2. Use Node 24 and the existing npm lockfile. Run `npm ci`, `npm run build`, then `npm run test:seo`.
3. Keep the existing Firebase web configuration, production `VITE_API_URL`, and any existing Google Maps configuration in your deployment environment. The local browser fixtures used dummy configuration and are not part of the deliverable. Backend endpoint code was not modified.
4. Deploy **both the generated `dist` and the revised `firebase.json`**. Deploying only one can cause metadata or route failures. Use the existing Firebase GitHub workflow, or install/authenticate the Firebase CLI and run `npm run deploy`. Its predeploy step builds and tests, then deploys Hosting only to `needlink-ai`; it does not deploy Firestore rules or the backend.
5. Do not reinstate the catch-all SPA rewrite. The exact route rewrites preserve direct loading while allowing genuine 404s. The header regex accepts slash separators on production and Windows emulator paths.
6. `cleanUrls` is intentionally false: explicit redirects handle application URLs while preserving the Google verification file's exact `.html` path. Firebase's automatic clean URL setting redirected that file in testing.
7. For a new application route, add its metadata to `src/seo/routes.js`, implement its view, and add the exact rewrite and alias redirect in `firebase.json`. Add it to the sitemap only if it is genuinely public and indexable. The tests check the route/hosting relationship.
8. Validate in a Firebase preview channel with your real configuration. Test sign-in, sign-up, sign-out, anonymous demo access, Firestore reads/writes, maps, uploads, AI actions and direct route refresh before promoting to live. Check old service-worker/CDN settings if your deployment differs from the supplied files.
9. After deployment, run `scripts/check-hosting.mjs` against production by setting `SEO_TEST_ORIGIN=https://needlink-ai.web.app`. It performs read-only HTTP checks. Also inspect public HTML source and rendered metadata. Test the Firebase secondary hostname/custom domains in your account; their redirects were not accessible here. Keep the configured canonical origin until an intentional domain migration is approved.

Firebase's documented [hosting precedence, redirects, rewrites and 404 handling](https://firebase.google.com/docs/hosting/full-config) informed this configuration. Vite's development/preview fallback is not a substitute for testing production HTTP status codes.

After deployment, expected URLs are:

- Sitemap: **https://needlink-ai.web.app/sitemap.xml**
- Robots: **https://needlink-ai.web.app/robots.txt**
- Social image: **https://needlink-ai.web.app/og-image.png**
- Existing verification file: **https://needlink-ai.web.app/googled8ce14398ca98b4c.html**

## 5. Google setup and monitoring

1. Open [Google Search Console](https://search.google.com/search-console) and add the URL-prefix property `https://needlink-ai.web.app/`. For this Firebase subdomain, use an offered HTML verification method rather than attempting to change DNS for `web.app`.
2. The project already contains a Google verification file. Keep it intact. Check that its token belongs to your Search Console account; its presence does not prove ownership was verified. If your account supplies another file, add that exact file to `public/`, deploy, check its exact URL returns 200, then click Verify. Do not remove another owner's existing token. See [Google's ownership instructions](https://support.google.com/webmasters/answer/9008080).
3. In Sitemaps, submit `sitemap.xml` and confirm successful processing after deployment. The one-URL sitemap is intentional because application screens are private. Follow the [Sitemaps report guidance](https://support.google.com/webmasters/answer/7451001).
4. Inspect `/` using URL Inspection and Test Live URL. Check the rendered screenshot/HTML, crawl permission, HTTP status and declared canonical. Once the production result is correct, request indexing. Inspect `/dashboard` to confirm its intended exclusion; do not request indexing of private screens.
5. Monitor Page indexing for unexpected exclusions, soft 404s, server errors and canonical disagreements. Missing-page 404s and private-page `noindex` exclusions are expected. In Performance → Search results, compare queries, pages, impressions, clicks, CTR and average position over comparable periods, with country/device filters. Keep deployment dates in your notes.
6. Run the homepage through [Rich Results Test](https://search.google.com/test/rich-results). Minimal `WebSite` markup need not produce a rich-result item. Do not add FAQ, ratings, prices or organization claims solely to get a test badge; structured data must match real visible content. See [Google's structured-data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).
7. Run [PageSpeed Insights](https://pagespeed.web.dev/) on production mobile and desktop. Review field data where available, distinguish it from Lighthouse lab results, and revisit after enough traffic accumulates. Search Console's Core Web Vitals report may lack data for a low-traffic site.

Metadata, sitemaps and technical improvements do not guarantee Google indexing, search traffic or rankings.

## 6. Prioritized remaining opportunities

**P0 — Release verification:** deploy the tested source/configuration together, verify live HTTP responses and complete the real integration smoke test. Resolve any production TLS/availability issue only if confirmed from independent checks; the failed requests here are not sufficient evidence.

**P1 — Public content and rendering:** the biggest organic-search limitation is that the homepage is still primarily a sign-in form. With product approval, provide a substantive public overview plus useful, evidence-backed feature/use-case pages. Separate those from the authenticated dashboard. Validate the existing public counters, testimonials, partner names and speed/impact claims before reusing them publicly.

**P1 — Prerender the approved public pages:** retain Vite and add build-time rendering for static marketing content first. Isolate browser-only Firebase/maps code and reuse the same page components and metadata for server output and hydration. Validate mobile hydration and raw HTML. This is a smaller migration than replacing the application. If content becomes large, frequently updated or server-personalized, incrementally move the public section to Next.js while preserving canonical URLs and keeping the existing app/backend behind authentication. No framework migration was performed. [Google explains the benefits and limits of JavaScript rendering and server rendering](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

**P1 — Performance:** load the whole authenticated application only after a session is needed; reduce shared Firebase/data/animation code on public entry. Profile before modifying application logic. Recheck LCP with real fonts/CDN compression, and verify INP with real interactions/field data. The current local LCP remains too high to call performance solved.

**P1 — Complete missing pages:** implement the intended Alerts feature and real About/Contact/Privacy/Terms content. These links existed before this work and still need real destinations. The supplied Forgot password control is also a nonfunctional span; implement the intended password-reset flow separately.

**P2 — Mobile accessibility:** address remaining low-contrast text with design approval, then test touch targets, focus order, keyboard navigation and forms across authenticated screens. This work fixed labels without altering the visual design.

**P2 — Search strategy:** use Search Console query data and audience research to choose useful topics around NGO volunteer coordination and crisis-response workflows. Publish original evidence, case studies and practical guidance; use descriptive links between those public pages. Avoid indexing operational dashboards merely to enlarge the sitemap.

**P2 — Maintenance:** resolve the existing lint backlog, review demo access/auth-session behavior separately, and keep route metadata/hosting tests in CI. No live security assessment or API integration guarantee is implied by this SEO audit.

## 7. Files changed

The generated change inventory in `CHANGED-FILES.md` lists every created or modified source file relative to the supplied ZIP, including this report. Build output is intentionally regenerated rather than shipped as a production-ready bundle.
