# Changed files

Relative to the supplied ZIP. Existing package-lock.json, backend source, Firestore rules and verification token are unchanged.

| Status | File | Purpose |
| --- | --- | --- |
| Modified | `.github/workflows/firebase-hosting-merge.yml` | Node 24 and SEO tests before the existing live deployment action. |
| Modified | `.github/workflows/firebase-hosting-pull-request.yml` | Node 24 and SEO tests before the existing preview deployment action. |
| Created | `CHANGED-FILES.md` | Exact change inventory relative to the supplied ZIP. |
| Modified | `firebase.json` | Exact route rewrites, aliases, real 404s, verification-file preservation and fingerprinted asset caching. |
| Modified | `index.html` | Metadata template, font discovery and no-JavaScript fallback. |
| Modified | `package.json` | SEO build/test commands and deployment target aligned to Firebase. |
| Created | `public/og-image.png` | 1200 × 630 raster export of the existing social artwork. |
| Modified | `public/robots.txt` | Crawler access policy and correct sitemap URL. |
| Modified | `public/sitemap.xml` | Only the public indexable canonical homepage; no fabricated timestamps. |
| Modified | `README.md` | Locked install and SEO build/deployment instructions. |
| Created | `scripts/build-seo.mjs` | Generates private/account route documents and an independent HTTP 404 body. |
| Created | `scripts/check-hosting.mjs` | Read-only HTTP status, redirect, static-resource and cache-header checks. |
| Created | `scripts/seo-html.mjs` | Escaped HTML metadata generator shared by dev/build routes. |
| Created | `scripts/seo.test.mjs` | Four metadata, route, sitemap and hosting-configuration test suites. |
| Created | `SEO-AUDIT.md` | Findings, verified work, limitations, release guidance and prioritized opportunities. |
| Modified | `src/App.jsx` | URL-aware navigation, lazy screens and history-context cleanup; existing API calls retained. |
| Modified | `src/components/Footer.jsx` | Real route links, retaining existing labels and styling. |
| Created | `src/components/NotFound.jsx` | Client-side error view with a descriptive return link. |
| Modified | `src/components/Sidebar.jsx` | Real route links with modifier-click behavior. |
| Created | `src/hooks/usePageRoute.js` | History API navigation and direct-route resolution. |
| Modified | `src/hooks/usePageSEO.js` | Single reusable metadata lifecycle for titles, descriptions, canonicals, social tags and indexing policy. |
| Modified | `src/index.css` | Moved the existing external font import into HTML for earlier discovery. |
| Modified | `src/pages/Auth.jsx` | URL-based sign-in/sign-up switching, accessible password controls and input labels. |
| Created | `src/seo/routes.js` | Shared production origin, supported routes and metadata registry. |
| Modified | `vite.config.js` | Injects route metadata through a Vite HTML transform. |

15 modified files; 10 created files. Test builds, .env files, .git, caches and node_modules are excluded from the ZIP. The existing SVG social image is retained unchanged.
