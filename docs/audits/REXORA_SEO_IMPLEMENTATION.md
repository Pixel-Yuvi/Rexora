# REXORA — SEO Implementation Record

**Date:** 2026-12-11
Every change below is in the repository. Where a change only takes effect after a deploy, that is stated.

---

## 1. Files changed

| File | Change |
|---|---|
| `src/app/layout.tsx` | Full metadata block: `metadataBase`, title template, description, keywords, canonical, Open Graph, Twitter card, icons, robots |
| `src/app/robots.ts` | New route: allow `/`, disallow `/app/`, `/api/`, `/auth/`, `/login`, `/pending-approval`, `/_next/`; points to the sitemap |
| `src/app/sitemap.ts` | New route: one public entry, `/` |
| `src/app/app/[workspaceSlug]/layout.tsx` | `robots: { index: false, follow: false }` plus the server-side session gate |
| `src/app/login/page.tsx` | Per-route title and `noindex` |
| `next.config.mjs` | `poweredByHeader: false` |
| `public/docs-assets/og-image.jpg` | 1200 × 630 share image, 66 KB |
| `public/docs-assets/hero.webp` | 1600 px hero, 31 KB |
| `README.md` | Rewritten with one `h1`, scannable headings, real alt text, and links to every document |

## 2. Metadata values

| Field | Value |
|---|---|
| Base URL | `NEXT_PUBLIC_APP_URL`, falling back to `https://rexora-app.netlify.app` |
| Default title | `Rexora — Your Social Media Workspace` |
| Title template | `%s · Rexora` |
| Description | Plan, approve and schedule social content for YouTube, Instagram and Facebook. Clip video and record voice on your own device. |
| Canonical | `/` |
| OG type | `website` |
| OG image | `/docs-assets/og-image.jpg`, 1200 × 630 |
| Twitter card | `summary_large_image` |

Keywords are a short, honest list of real capabilities. They are not repeated in the body text.

## 3. Indexing rules

```mermaid
flowchart LR
  B["Crawler"] --> R["robots.txt"]
  R -->|"allow /"| P["Public entry"]
  R -->|"disallow /app/ /api/ /auth/ /login"| X["Blocked"]
  P --> M["meta robots: index, follow"]
  X --> N["meta robots: noindex, nofollow<br/>on app and login routes"]
```

Two independent blocks are used on purpose: the crawl rule in `robots.txt`, and a `noindex` tag in case a crawler reaches the page through a link.

## 4. Image and media handling

| Item | Action |
|---|---|
| Alt text | Every README and guide image has descriptive alt text |
| Sizes | Mascots 15–18 KB, screenshots 60–90 KB each, hero 31 KB, OG 66 KB |
| Format | WebP for screenshots and mascots; JPEG for the share card |
| Total documentation media | About 2.4 MB, down from 5.6 MB before the WebP conversion |
| Animated GIFs | The old README used two GIFs of 1.2 MB and 415 KB. They are replaced by static WebP assets. |

## 5. Structure and internal linking

- One `h1` per document.
- `h2` for sections, `h3` for sub-sections, no skipped levels.
- The README links to every document, and every document links back to the README or to a parent.
- Anchor links in the README table of contents.

## 6. Accessibility that helps search and people

| Item | State |
|---|---|
| `lang="en"` on the document | Present |
| Landmark roles | `main` on the app shell |
| Skip link | Present in the shell |
| Focus styles | Present |
| Contrast | Light text on a dark surface; the token palette is checked in the design system |
| Keyboard reachability | Covered by the Playwright suite |

## 7. Not implemented

| Item | Reason |
|---|---|
| JSON-LD structured data | No ratings, no prices and no reviews exist, so there is nothing truthful to mark up. A `SoftwareApplication` block without them adds little. |
| `hreflang` | Only one language exists. |
| A marketing landing page at `/` | `/` currently redirects into the app. A public page is a product decision, not an SEO fix. |
| Cross-linking `rexora.io` to the demo | The marketing site is hosted elsewhere; the owner must approve an edit there. |

## 8. Verify after the next deploy

```bash
curl -s https://rexora-app.netlify.app/robots.txt
curl -s https://rexora-app.netlify.app/sitemap.xml
curl -s https://rexora-app.netlify.app/ | grep -o '<meta property="og:image"[^>]*>'
curl -sI https://rexora-app.netlify.app/ | grep -ic "x-powered-by"   # expect 0
```

Until this build is deployed, the live site still serves the old metadata.
