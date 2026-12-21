# REXORA — Asset Licences and Provenance

Every visual asset in this repository is listed here with its source and licence. If an asset is not listed, it must not be published.

**Rule:** no image from Google Images, Pinterest, image-search results, screenshots of other products, or any source with unclear rights.

---

## 1. Original Rexora artwork (owned)

| Asset | Path | Creator | Licence | Attribution |
|---|---|---|---|---|
| Mascot Rexi | `docs/assets/mascots/rexi-welcome.webp` | Generated for Rexora, 2026-12-11 | © Rexora, all rights reserved | None |
| Mascot Nova | `docs/assets/mascots/nova-explain.webp` | Generated for Rexora, 2026-12-11 | © Rexora, all rights reserved | None |
| Mascot Pixel | `docs/assets/mascots/pixel-create.webp` | Generated for Rexora, 2026-12-11 | © Rexora, all rights reserved | None |
| Mascot Astra | `docs/assets/mascots/astra-protect.webp` | Generated for Rexora, 2026-12-11 | © Rexora, all rights reserved | None |
| Hero banner (README) | `docs/assets/branding/hero-inked.webp` | Generated for Rexora, 2026-12-12, printed-ink style | © Rexora, all rights reserved | None |
| Hero banner (earlier, used by the marketing kit) | `docs/assets/branding/hero.webp` | Generated for Rexora, 2026-12-11 | © Rexora, all rights reserved | None |
| Architecture diagram | `docs/assets/branding/architecture.svg` | Written by hand for Rexora, 2026-12-12 | © Rexora, all rights reserved | None |
| Social preview card | `docs/assets/branding/social-preview.svg`, `social-preview.png` | Written by hand and rendered from the SVG, 2026-12-12 | © Rexora, all rights reserved | None |
| Logo plate for light pages | `docs/assets/branding/rexora-logo-on-dark.svg` | The repository lockup on a dark plate, 2026-12-12 | © Rexora, all rights reserved | None |
| Open Graph card | `docs/assets/branding/og-image.jpg` | Generated art plus Rexora typography | © Rexora, all rights reserved | None |
| Rexora wordmark, mark, icon | `public/assets/branding/*.svg`, `assets/branding/*.svg` | Rexora | © Rexora, all rights reserved | None |

See [`docs/assets/mascots/MANIFEST.md`](docs/assets/mascots/MANIFEST.md) for character descriptions and alt text.

## 2. Application screenshots (owned)

| Asset | Path | Source | Licence |
|---|---|---|---|
| Product captures | `public/assets/promo/*.png`, `docs/assets/screenshots/*` | Captured from a local build of this repository with Playwright | © Rexora, all rights reserved |

Screenshots show the Rexora interface only. They contain no customer data: the workspace shown is the built-in demo workspace with sample records.

## 3. Fonts

| Font | Files | Licence | Attribution |
|---|---|---|---|
| Montserrat | `public/fonts/Montserrat-ExtraBold.ttf` | SIL Open Font License 1.1 | Not required |
| Anton | `public/fonts/Anton-Regular.ttf` | SIL Open Font License 1.1 | Not required |
| Bebas Neue | `public/fonts/BebasNeue-Regular.ttf` | SIL Open Font License 1.1 | Not required |
| Plus Jakarta Sans | `public/fonts/PlusJakartaSans-Bold.ttf` | SIL Open Font License 1.1 | Not required |
| Inter | `public/fonts/Inter-Bold.ttf` | SIL Open Font License 1.1 | Not required |
| JetBrains Mono | `public/fonts/JetBrainsMono-Bold.ttf` | SIL Open Font License 1.1 | Not required |
| Oswald | `public/fonts/Oswald-Bold.ttf` | SIL Open Font License 1.1 | Not required |

The OFL permits embedding and web use. The font files are not modified. Italic styles and the OFL text are obtained from the upstream releases.

Bricolage Grotesque, DM Sans and JetBrains Mono are also loaded through `next/font/google` at build time, under the same OFL.

## 4. Code dependencies with attribution duties

| Package | Licence | Duty |
|---|---|---|
| `mp4-muxer` | MIT | Keep the licence text with the distributed bundle |
| `serverless-http` | MIT | Keep the licence text |
| `lucide-react` | ISC | Keep the licence text |
| `recharts` | MIT | Keep the licence text |
| `@radix-ui/*` | MIT | Keep the licence text |
| `@tanstack/react-query` | MIT | Keep the licence text |
| `animejs` | MIT | Keep the licence text |
| `motion` | MIT | Keep the licence text |

No GPL, LGPL or AGPL runtime dependency is part of the production bundle. The audit behind that claim is in [`docs/reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md`](docs/reports/phase-e/CREATIVE_STUDIO_LICENSE_REPORT.md).

## 5. Material removed from the published tree

| Path | Why | Status |
|---|---|---|
| `Images se download kro/` | 19 personal phone screenshots. Not Rexora content and not licensed for publication | Removed from Git; files stay on the owner's disk |
| `design/references/` | Screenshots of other products, kept as internal design reference | Removed from Git; rights not documented |
| `design/screenshots/` | Working captures with outdated UI | Removed from Git |
| `research/` | Scraped research notes with unverified provenance | Removed from Git |
| `.agents/` (1,115 files) | Third-party agent framework, not part of the product | Still on disk; not part of the product documentation |

None of these may be reused in public documentation.

## 6. External images

**None.** No stock photograph, icon pack or third-party illustration is published in this repository. If one is added later, record: file name, source URL, creator, licence, attribution duty, download date and commercial-use status, before the commit.

## 7. Reporting a problem

If you believe an asset here infringes your rights, open an issue at [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose). The asset will be removed while the claim is checked.
