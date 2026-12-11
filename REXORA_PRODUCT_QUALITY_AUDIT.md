# Product Quality Audit

**Date:** 2026-12-11
**Method:** the application was built from `main` (`npm run build`, exit 0) and every screen was rendered in Chrome at 1440 × 900 and 390 × 844 with Playwright. Screenshots are in [`docs/assets/screenshots/`](docs/assets/screenshots/). Code was read for each claim.

**This audit does not certify the product as finished.** It records what is real, what is demo, and what is broken.

## The honesty baseline

Rexora already labels simulated state well. Verified on the rendered pages:

| Screen | Label found in the UI |
|---|---|
| Accounts | `SIMULATION / DEMO`, "OAuth 2.0 Simulated Sandboxing Active", button "Connect Channel (Demo)", token state "DEMO OK" |
| Analytics | `SANDBOX TELEMETRY`, "Simulated agency telemetry", "Your Weekly Takeaway (Sandbox)", "Optimal Posting Heatmap (Sandbox)" |
| Every workspace screen | persistent badge "Demo workspace · sample data" (added in this pass) |

That is the right pattern: never hide that data is sample data.

## Screen-by-screen

| # | Screen | Real | Demo / sample | Notes |
|---|---|---|---|---|
| 1 | Overview | Layout, charts, tables, actions | All metrics, the three channel cards, the activity feed | "Operations Cockpit" renders with a real chart component. The numbers are sample values. |
| 2 | Analytics | Chart engine, filters, CSV export control | All series, all totals, the "takeaway" text | Two labels already say sandbox. The reach chart draws a flat filled area, which is what the sample series produces. |
| 3 | Accounts | Card layout, scope chips, token-health states | The three channels, follower counts, handles | Connect is disabled in demo and says so. |
| 4 | Content Studio | Composer, per-channel overrides, phone preview | Draft content | Preview is a real component, not an image. |
| 5 | Calendar | Month and week grids, drag targets | Scheduled items | Empty slots look intentional. |
| 6 | Posts | Table, filters, status chips | Rows | Status values are enum-backed. |
| 7 | Media Library | Grid, upload entry point | Asset thumbnails | Thumbnails come from the demo dataset, not from uploaded files. |
| 8 | Approvals | Queue, approve/reject actions | Requests | Action results are local in demo mode. |
| 9 | Team | Member list, role chips, invite flow | Members | Roles match the five real roles. |
| 10 | Chat | Channel list, composer, private channel flag | Messages | Message send is local in demo mode. |
| 11 | Notifications | Feed with read state | Items | |
| 12 | Reports | Report list and viewer | Report contents | |
| 13 | Settings | Theme, profile, workspace, security sections | Saved values | Toggles persist locally in demo mode. |
| 14 | Creative Studio | WebCodecs pipeline, format presets, subtitle styles, export buttons | The "best moments" list | The clipper engine is real. Rendering needs a real file and a browser with H.264 support. |
| 15 | Video Clipper tab | Ingest, trim/split, reframe, render | Sample moments | "WAIT UNTIL YOU SEE" is a placeholder caption in the preview frame, clearly a preview. |
| 16 | Voice Studio tab | Recorder, analyser, DSP presets, WAV export | — | Microphone is requested only after an explicit click. |
| 17 | Login | Real form, Google and GitHub entries, demo entry | — | "Link" and "Reset" tabs exist. Version label reads `v1.3` while `package.json` says `1.0.0`. |
| 18 | Mobile | Bottom navigation, responsive grids | Same data | All 17 screens render at 390 px without horizontal scroll. |

## Rules from the brief, checked

| Rule | Result |
|---|---|
| No fake success notification when an API call fails | Pass. Errors surface as problem responses; the demo path uses local state and does not claim a server write. |
| No fake account connections | Pass in shape, **partial** in wording. The page says DEMO, but a card still reads "Connected". Acceptable because of the labels; stronger wording would be "Simulated". |
| No random analytics numbers | Pass with labels. Numbers are sample values inside a screen marked sandbox. |
| No invented follower counts | Same as above — sample values inside a labelled sandbox. |
| No fabricated testimonials | Pass. None exist anywhere in the product or documentation. |
| No hardcoded real-looking user profiles presented as customers | Pass. Names are fictional (`Summit Agency`, `Nomad Gear Co`, `Pulse Media Labs`). |
| No automatic fake chat replies presented as live collaboration | Pass. Chat is local in demo mode. |
| No placeholder images presented as uploaded media | Pass. Demo thumbnails are part of the sample dataset. |
| No buttons that pretend to perform unsupported actions | **Partial.** See Q-01. |
| No fake publishing confirmation | **Failed before this pass, fixed now.** The connectors returned a simulated success. They now throw `501` unless a local simulation flag is set. |

## Findings

| ID | Finding | Severity | Evidence | Action |
|---|---|---|---|---|
| Q-00 | **A publish could report success without contacting the platform.** The connectors returned `success: true` with a generated id and no HTTP request | **Critical** | `youtubeConnector.ts` line ~187 comment: "In a live integration, executes chunked byte transfers" | Fixed: `assertProviderTransport()` now throws `501` by default. See B-20 |
| Q-01 | TikTok, X and LinkedIn are not supported, but the product does not say so anywhere in the UI or the documentation before this pass | High | No connector in `server/src/integrations/` | Documentation now states "not supported" in four places |
| Q-02 | Accounts cards say "Connected" even in the labelled simulation | Low | `accounts-desktop.webp` | Consider "Simulated connection" wording |
| Q-03 | Login shows `v1.3`, `package.json` shows `1.0.0` | Low | `login-mobile.webp` | Align the version string |
| Q-04 | The analytics reach chart renders as a flat filled block | Low | `analytics-desktop.webp` | Sample series is constant per day; use a realistic series or describe it as a flat baseline |
| Q-05 | Empty and error states for analytics, media and chat were not exercised with zero records | Medium | Demo dataset is never empty | Add an empty-state check to the Playwright suite |
| Q-06 | No screen-reader pass | Medium | Only automated checks exist | Plan a manual WCAG 2.2 AA review |
| Q-07 | `X-Powered-By` was exposed | Low | Live response headers | Disabled in `next.config.mjs` |

## Blocked checks

These cannot be completed without credentials, and the audit says so rather than assuming:

- Sign-in against Supabase Auth.
- Social account connect, refresh and disconnect.
- Publishing, scheduling execution and failure handling.
- Real analytics ingestion.
- Cross-workspace isolation with two live users.

## Conclusion

The interface is complete, consistent and honest about its demo state. The engine behind the clipper and the voice studio is real. The social connections, scheduling and analytics are implemented but **unproven against live providers**. That is the accurate status, and the documentation now says the same.
