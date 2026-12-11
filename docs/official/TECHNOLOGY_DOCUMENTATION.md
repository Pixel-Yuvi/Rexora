# Technology Documentation

Official sources for each technology in Rexora, with the version in use and what Rexora depends on it for.

Checked on 2026-12-11.

---

## Application stack

| Technology | Version | Official documentation | Used for |
|---|---|---|---|
| Next.js | 15.5 | <https://nextjs.org/docs> | App Router, server components, route handlers, metadata routes |
| React | 19.0 | <https://react.dev/reference/react> | UI and client state |
| TypeScript | 5.7 | <https://www.typescriptlang.org/docs/handbook/intro.html> | Type safety across client and server |
| Node.js | 20 LTS | <https://nodejs.org/docs/latest-v20.x/api/> | Server runtime |
| Express | 4.21 | <https://expressjs.com/en/4x/api.html> | REST API |
| `serverless-http` | 4.x | <https://github.com/dougmoscapel/serverless-http> | Mount Express inside a Next route handler |
| Tailwind CSS | 3.4 | <https://tailwindcss.com/docs> | Styling from a token layer |
| Radix UI | 1.x | <https://www.radix-ui.com/primitives/docs/overview/introduction> | Accessible dialog, dropdown, tooltip |
| TanStack Query | 5.x | <https://tanstack.com/query/latest/docs/framework/react/overview> | Server state, caching, retries |
| Recharts | 2.15 | <https://recharts.org/en-US/api> | SVG charts |
| Motion | 12.x | <https://motion.dev/docs> | Component transitions |
| animejs | 4.x | <https://animejs.com/documentation> | Route and list stagger |
| Zod | 3.x | <https://zod.dev> | Request validation |

### Next.js specifics Rexora relies on

- **Route handlers**: `src/app/api/[[...slug]]/route.ts` implements `GET`, `POST`, `PUT`, `PATCH`, `DELETE` and `OPTIONS`. Docs: <https://nextjs.org/docs/app/building-your-application/routing/route-handlers>
- **Metadata routes**: `robots.ts` and `sitemap.ts`. Docs: <https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots>
- **`next/font`**: Bricolage Grotesque, DM Sans and JetBrains Mono are loaded at build time. Docs: <https://nextjs.org/docs/app/building-your-application/optimizing/fonts>
- **`serverExternalPackages`**: keeps `express`, `serverless-http`, `@supabase/supabase-js`, `bcryptjs` and `jsonwebtoken` out of the bundler.

## Data layer

| Technology | Version | Official documentation | Used for |
|---|---|---|---|
| PostgreSQL | 15+ | <https://www.postgresql.org/docs/current/> | Relational store |
| Supabase | hosted | <https://supabase.com/docs> | Hosted Postgres, Auth, Storage |
| Supabase Auth | GoTrue | <https://supabase.com/docs/guides/auth> | Sign-in, JWT issuing, password reset |
| Supabase Storage | — | <https://supabase.com/docs/guides/storage> | Private media bucket, signed URLs |
| Row Level Security | PostgreSQL 9.5+ | <https://www.postgresql.org/docs/current/ddl-rowsecurity.html> | Tenant isolation |
| `FOR UPDATE SKIP LOCKED` | PostgreSQL 9.5+ | <https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE> | Publish queue without double-claiming |

### Supabase rules Rexora follows

- Enable RLS on every table in `public`.
- Never expose the service-role key to a browser.
- Use short-lived signed URLs for private objects.
- Wrap `auth.uid()` in `(SELECT auth.uid())` inside policies so the planner caches the plan. Reference: <https://supabase.com/docs/guides/database/postgres/row-level-security#performance>
- Set `search_path = ''` on `SECURITY DEFINER` functions.

## Media in the browser

| Technology | Official documentation | Used for | Reality check |
|---|---|---|---|
| WebCodecs `VideoDecoder` / `VideoEncoder` | <https://w3c.github.io/webcodecs/> | Decode and re-encode video locally | H.264 support depends on the browser and OS codec set |
| `AudioEncoder` | <https://w3c.github.io/webcodecs/#audioencoder-interface> | AAC audio track for the MP4 | Not available in every browser |
| Web Audio API | <https://www.w3.org/TR/webaudio/> | Recording, analysis, effects | Requires a user gesture for the microphone |
| `OfflineAudioContext` | <https://www.w3.org/TR/webaudio/#OfflineAudioContext> | Render effects faster than real time | Memory grows with duration |
| `MediaRecorder` | <https://w3c.github.io/mediacapture-record/> | WebM/Opus fallback export | Container support differs by browser |
| `mp4-muxer` | <https://github.com/Vanilagy/mp4-muxer> | Write an MP4 container from encoded chunks | MIT licence; no GPL code |
| Canvas 2D | <https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API> | Reframe, burn subtitles | Frame-accurate drawing depends on decode timing |

**FFmpeg is not used.** An earlier plan to bundle FFmpeg WASM was dropped because of licence size and GPL concerns. The decision record is in [`docs/reports/phase-e/REXORA_FFMPEG_ENGINE_DECISION.md`](../reports/phase-e/REXORA_FFMPEG_ENGINE_DECISION.md).

## Hosting and delivery

| Technology | Official documentation | Used for |
|---|---|---|
| Netlify | <https://docs.netlify.com/> | Build, deploy, CDN, headers |
| Netlify Next.js runtime | <https://docs.netlify.com/frameworks/next-js/overview/> | App Router and API route hosting |
| Netlify headers and redirects | <https://docs.netlify.com/routing/headers/> | Security headers |
| GitHub Actions | <https://docs.github.com/en/actions> | CI and deploy workflows |

## Security references

| Reference | Link | Used for |
|---|---|---|
| OWASP Top 10 | <https://owasp.org/www-project-top-ten/> | Threat baseline |
| OWASP ASVS | <https://owasp.org/www-project-application-security-verification-standard/> | Verification checklist |
| OWASP API Security Top 10 | <https://owasp.org/API-Security/editions/2023/en/0x00-header/> | BOLA and authorization review |
| RFC 7807 problem details | <https://www.rfc-editor.org/rfc/rfc7807> | Error response shape |
| RFC 6749 (OAuth 2.0) | <https://www.rfc-editor.org/rfc/rfc6749> | OAuth flows |
| RFC 7636 (PKCE) | <https://www.rfc-editor.org/rfc/rfc7636> | Authorization code protection |
| WCAG 2.2 | <https://www.w3.org/TR/WCAG22/> | Accessibility target |

## Version policy

- Versions are pinned in `package.json` and both lockfiles.
- A version is upgraded only after `npm run build` and the test suites pass.
- Known open advisory at the time of writing: `zod < 4.6.6`. See [`REXORA_REMEDIATION_TRACKER.md`](../audits/REXORA_REMEDIATION_TRACKER.md).
