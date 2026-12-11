# REXORA — SEO Audit

**Date:** 2026-12-11
**Method:** HTTP requests to the deployed site, inspection of `src/app`, and the generated build output. No third-party SEO tool was used, and no ranking data is claimed.

---

## 1. Measured baseline (before the fixes)

| Check | Result |
|---|---|
| `https://rexora-app.netlify.app/robots.txt` | `404` |
| `https://rexora-app.netlify.app/sitemap.xml` | `404` |
| `https://rexora-app.netlify.app/` | `307` to `/app/summit-agency/overview` |
| Page title | "Rexora — Social Media Operations & Local Clipping Studio" (single value for every route) |
| Meta description | Present, but generic and identical everywhere |
| Canonical URL | None |
| Open Graph tags | None |
| Twitter card | None |
| Structured data | None |
| `meta robots` on private routes | None, so `/app/*` was indexable |
| `X-Powered-By` | Present |

The most serious problem was not ranking. It was that a private workspace path was crawlable.

## 2. Findings

| ID | Finding | Severity | Evidence |
|---|---|---|---|
| SEO-01 | Private workspace routes were crawlable and had no `noindex` | High | No `robots` metadata in the workspace layout |
| SEO-02 | No `robots.txt` and no `sitemap.xml` | High | Both returned `404` |
| SEO-03 | One title and one description for every route | Medium | `src/app/layout.tsx` had static strings |
| SEO-04 | No canonical URL, so duplicate paths could compete | Medium | No `alternates` field |
| SEO-05 | No Open Graph or Twitter card, so shared links looked bare | Medium | No `openGraph` / `twitter` metadata |
| SEO-06 | No share image | Medium | No 1200 × 630 asset existed |
| SEO-07 | `X-Powered-By` disclosed the framework | Low | Live response header |
| SEO-08 | The landing path bypassed any marketing surface | Low | `/` redirected straight to the app |
| SEO-09 | No structured data | Low | None present |
| SEO-10 | `rexora.io` and the app are separate hosts with no cross-linking | Medium | DNS: `rexora.io` on A2 Hosting, app on Netlify |
| SEO-11 | Images in documentation had no alt text in the original README | Medium | Grep of the previous README |

## 3. What was fixed

See [`REXORA_SEO_IMPLEMENTATION.md`](REXORA_SEO_IMPLEMENTATION.md) for the exact changes.

| ID | State after the change |
|---|---|
| SEO-01 | `noindex, nofollow` on the workspace layout and on `/login` |
| SEO-02 | `robots.ts` and `sitemap.ts` added; both appear as static routes in the build |
| SEO-03 | Title template plus a per-route title on login |
| SEO-04 | `metadataBase` and `alternates.canonical` set |
| SEO-05 | Open Graph and Twitter card metadata added |
| SEO-06 | 1200 × 630 `og-image.jpg` created and served from `/docs-assets/` |
| SEO-07 | `poweredByHeader: false` |
| SEO-11 | Every README and guide image now has real alt text |

Still open: SEO-09 and SEO-10.

## 4. What is deliberately not done

| Temptation | Why it was refused |
|---|---|
| Keyword stuffing in the README | It reads badly and does not help. Terms appear once, in real sentences. |
| Fake reviews or aggregate ratings in structured data | Would be a false claim. |
| Testimonials | None exist. |
| User counts or download counts | Not measured, so not shown. |
| Claiming TikTok, X or LinkedIn support for search traffic | False. Those connectors do not exist. |
| Indexing the demo dashboard | It is sample data and must stay out of the index. |

## 5. Where traffic could honestly come from

| Surface | Status |
|---|---|
| GitHub repository and README | Public, indexed by search engines |
| Documentation pages on GitHub | Public |
| Live demo (app URL) | Public, but the workspace is `noindex`; only `/` and `/login` are open |
| `rexora.io` | A separate site; cross-linking it to the demo would help and is not done yet |
| Social posts | Not created; the marketing kit is copy, not a campaign |

## 6. Verification commands

```bash
curl -s https://rexora-app.netlify.app/robots.txt
curl -s https://rexora-app.netlify.app/sitemap.xml
curl -s https://rexora-app.netlify.app/app/summit-agency/overview | grep -o '<meta name="robots"[^>]*>'
curl -sI https://rexora-app.netlify.app/ | grep -i "x-powered-by"
```

The last command should print nothing after the change is deployed.

## 7. Limits of this audit

- No Search Console, Bing or Ahrefs data was used, so no ranking or traffic claim is made.
- Core Web Vitals were not measured on a real device profile.
- The deployed site still runs the pre-change build until the next deploy.
