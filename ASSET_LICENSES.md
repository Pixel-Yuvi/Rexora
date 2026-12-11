# REXORA — Dependency, Media & Brand Asset Provenance Audit

**Last Verified:** 2026-12-08  
**Compliance Outcome:** **100% Permissive (Zero GPL / AGPL Runtime Dependencies)**

---

## 1. GPL Removal & Creative Studio Video Pipeline

| Item                                                      | Previous State                                                      | Current Verified State                                                                                                            | License       |
| :-------------------------------------------------------- | :------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------- | :------------ |
| `@ffmpeg/core` (`0.12.10`) + `public/ffmpeg/` (`32.3 MB`) | Bundled `GPL-2.0-or-later` WASM runtime                             | **Uninstalled & Deleted** after WebCodecs Playwright verification passed                                                          | N/A (Removed) |
| `@ffmpeg/ffmpeg` (`0.12.15`), `@ffmpeg/util` (`0.12.2`)   | MIT wrapper for GPL WASM binary                                     | **Uninstalled**                                                                                                                   | N/A (Removed) |
| **`mp4-muxer` (`5.2.2`)** + W3C WebCodecs/Canvas2D        | Not installed (`mediabunny` rejected for `MPL-2.0` copyleft vs MIT) | Active MP4 container muxer paired with `VideoEncoder` / `AudioEncoder` / `Canvas2D` (`src/services/localAutoClipperWebCodecs.ts`) | **MIT**       |

---

## 2. Installed Runtime & Dev Packages License Summary

Verified directly from installed `node_modules/*/package.json` manifests:

- **Frontend Dependencies (`package.json`):** Next.js `15.5.29` (`MIT`), React `19.3.1` (`MIT`), React DOM `19.3.1` (`MIT`), TanStack Query `5.107.1` (`MIT`), Motion `12.43.0` (`MIT`), Anime.js `4.0.0` (`MIT`), Recharts `2.15.4` (`MIT`), Radix UI packages (`MIT`), Tailwind CSS `3.4.19` (`MIT`), Lucide React `1.70.0` (`ISC`), `mp4-muxer` `5.2.2` (`MIT`), `@netlify/plugin-nextjs` `5.16.10` (`MIT`), `serverless-http` `4.0.0` (`MIT`), TypeScript `5.9.3` (`Apache-2.0`).
- **Backend Dependencies (`server/package.json`):** `@supabase/supabase-js` `2.119.0` (`MIT`), Express `4.22.3` (`MIT`), Helmet `8.3.0` (`MIT`), CORS `2.8.6` (`MIT`), `express-rate-limit` `7.5.1` (`MIT`), `jsonwebtoken` `9.0.3` (`MIT`), `bcryptjs` `2.4.3` (`MIT`), Zod `3.25.76` (`MIT`), `dotenv` `16.6.1` (`BSD-2-Clause`), `serverless-http` `4.0.0` (`MIT`).

---

## 3. Fonts, Brand Marks, Promo & Mock Asset Provenance

| Asset Location                                                                                                                    | Owner / Provenance                                                  | License / Rights                                                                                       | Notes                                                                                                                                                                                                                                                     |
| :-------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/assets/branding/*.svg` (`rexora-mark.svg`, `rexora-icon.svg`, `rexora-logo-horizontal.svg`, `rexora-mark-monochrome.svg`) | Original Rexora SVG brand marks                                     | Original / Rexora Proprietary                                                                          | Zero watermarks; primary marks for app UI & documentation                                                                                                                                                                                                 |
| `public/Logo.png`, `rexora-logo-legacy-reference.png`, `rexora-logo-universal.png`                                                | Third-party Scalebranding preview (`scalebranding.com/logo/419305`) | Watermarked Preview (Not cleared for commercial marketing hero)                                        | Excluded from README/marketing showcases; replace PNGs with exports from `rexora-icon.svg` before public release                                                                                                                                          |
| `public/assets/promo/*.png` (`01..20`), `public/rexora-motion.webm`, `public/rexora-promo.mp4`                                    | Generated locally via Playwright & Motion pipeline from Rexora UI   | Original / Rexora Proprietary                                                                          | Zero external stock branding                                                                                                                                                                                                                              |
| `src/mocks/*` & `server/src/integrations/__mocks__/*`                                                                             | Demo Sandbox fixtures                                               | Sample preview URLs (isolated strictly to Demo Sandbox UI; excluded from authenticated Postgres flows) | Non-mock fallbacks in `authService.ts`, `commentService.ts`, `chatService.ts`, `youtubeConnector.ts`, `instagramConnector.ts`, `facebookConnector.ts`, `usePresence.ts`, and `MediaLibraryPage.tsx` replaced cleanly with Rexora initials / local assets. |
