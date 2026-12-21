# Rexora — Official Legal Document (Consolidated)

**Status: DRAFT — not reviewed by a lawyer. Not legal advice.**
**Last updated:** 2026-12-11
**Applies to:** the Rexora web application, the public demo at `rexora-app.netlify.app`, and this source repository.

> This document consolidates Rexora's legal and policy pages into a single official reference. It is written from what the code actually does. It is **not a substitute for legal advice**, and it has **not been reviewed by a qualified lawyer**. Every field that needs a legal entity, jurisdiction, contact address, or enforceable limits is marked `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`. Do not rely on this document in production until those fields are completed and a lawyer has reviewed it.

---

## Table of contents

1. [Service provider & governing terms](#1-service-provider--governing-terms)
2. [Privacy policy](#2-privacy-policy)
3. [Cookie policy](#3-cookie-policy)
4. [Terms of service](#4-terms-of-service)
5. [Acceptable use policy](#5-acceptable-use-policy)
6. [Account deletion policy](#6-account-deletion-policy)
7. [Data retention policy](#7-data-retention-policy)
8. [Third-party processors](#8-third-party-processors)
9. [Security & vulnerability reporting](#9-security--vulnerability-reporting)
10. [Open-source & asset licences](#10-open-source--asset-licences)
11. [Contact](#11-contact)

---

## 1. Service provider & governing terms

| Item | Value |
|------|-------|
| Service provider (controller) | `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]` |
| Registered address | `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]` |
| Legal contact | `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]` |
| Governing law & courts | `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]` |

If you use the public demo at `rexora-app.netlify.app`, see section 2.9: the demo stores almost nothing and is not a private space.

## 2. Privacy policy

Full text is maintained at [`PRIVACY.md`](PRIVACY.md). Summary:

- **Controller:** the operator of the Rexora deployment you use (`[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`).
- **What we collect:** account data, workspace data, content, media, social account data, encrypted social tokens, analytics, and technical logs (correlation IDs, request path, status, duration, user ID).
- **We do not collect:** payment card data, government identity documents, precise location, biometric data, or health data.
- **What stays on your device:** the video file in the clipper, microphone audio until you export/save it, timeline state, undo history, theme preference, and the demo sandbox flag.
- **Processors:** Supabase (database, auth, file storage), Netlify (hosting, CDN, server logs), Google (YouTube) and Meta (Instagram, Facebook) when you connect those accounts, and an AI provider only if you configure one. Full list: [`THIRD_PARTY_PROCESSORS.md`](THIRD_PARTY_PROCESSORS.md).
- **We do not:** sell your data, run advertising pixels or third-party analytics scripts, use your content to train models, or claim end-to-end encryption. Data is encrypted in transit (HTTPS); social tokens are encrypted at rest (AES-256-GCM). Ordinary content is not end-to-end encrypted.
- **Retention:** posts, media, tasks, chat until you delete them; social tokens until you disconnect; activity log for the life of the workspace; server logs per the hosting provider's window. No scheduled purge job exists yet. See [`DATA_RETENTION_POLICY.md`](DATA_RETENTION_POLICY.md).
- **Your rights:** access/correction partly available in the app; export not yet automated (request from operator); deletion — workspace deletion is available, full account deletion is not yet self-service. See [`ACCOUNT_DELETION_POLICY.md`](ACCOUNT_DELETION_POLICY.md).
- **Children:** Rexora is not intended for anyone under 16, and we do not knowingly collect their data.

**Demo (2.9):** The public demo is open to anyone, shows sample data, stores the sandbox flag in your browser only, and must not be used for real personal or confidential information.

**Privacy contact:** `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`.

---

## 3. Cookie policy

Full text is maintained at [`COOKIE_POLICY.md`](COOKIE_POLICY.md). Summary:

| Cookie | Purpose | Type |
|--------|---------|------|
| `rexora_sb_access_token` | Proves your session to the API | HTTP-only, `SameSite=Lax`, `Secure` in production |
| `rexora_sb_refresh_token` | Renews the session without a new sign-in | HTTP-only, `SameSite=Lax`, `Secure` in production |

Both cookies are set by Rexora on its own origin and are not readable by JavaScript. Browser storage holds only `rexora_sandbox_active` (sessionStorage), `rexora-theme-preference` (localStorage), and clears a legacy `rexora_access_token` key. No advertising, cross-site tracking, or third-party analytics cookie is set, so no cookie banner is shown.

**Cookie contact:** `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`.


## 4. Terms of service

Full text is maintained at [`TERMS.md`](TERMS.md). Summary:

- **What Rexora is:** a workspace to plan, review, schedule and publish social media content, plus browser-based video clipper and voice studio tools.
- **Your content:** you own it. You grant Rexora a limited licence to store, copy, process and transmit your content solely to operate the service (save it, show it to workspace members, send it to a platform you connected). That licence ends when you delete the content or your workspace, apart from short-lived backup copies. Rexora does not use your content to train models.
- **Connected social platforms:** you authorise Rexora to act on your behalf within approved scopes. Publishing is subject to each platform's own terms, and you remain responsible for what is published.
- **Availability:** offered "as is" and "as available". No SLA, no promised uptime. The public demo can be reset or taken offline at any time.
- **Fees:** no paid plan today. If introduced, price and terms will be published first and no existing user will be charged without agreeing.
- **Liability:** total liability is limited to the amount you paid in the twelve months before the claim, or zero if you paid nothing (`[OWNER TO CONFIRM THIS LIMIT — LEGAL REVIEW REQUIRED]`). Indemnity scope `[OWNER TO CONFIRM SCOPE — LEGAL REVIEW REQUIRED]`.
- **Third-party services:** Supabase, Netlify, and the social platforms you connect; their terms apply to their part of the service.

---

## 5. Acceptable use policy

Full text is maintained at [`ACCEPTABLE_USE_POLICY.md`](ACCEPTABLE_USE_POLICY.md). You must not use Rexora to break the law, harass or defame, exploit children, infringe rights you don't own, spread malware/phishing, run spam or fake engagement, evade platform rules, impersonate, publish disallowed political advertising, or sell regulated goods where forbidden. You must not attack the service (access another workspace, probe/scan/load-test without permission, bypass rate limits or auth, exploit files, or reverse-engineer to extract others' data). Security research is welcome under the responsible disclosure rules in [`SECURITY.md`](SECURITY.md).


## 6. Account deletion policy

Full text is maintained at [`ACCOUNT_DELETION_POLICY.md`](ACCOUNT_DELETION_POLICY.md). Current state: deleting a workspace you own, leaving a workspace, disconnecting a social account, and deleting a post/media asset are all available today. Deleting your whole account and all data is **not self-service yet** — it needs an operator (open an issue at [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose)).

When deletion is carried out: profile, owned workspaces (with cascading rows), posts, media records/objects, social tokens, your chat messages, and activity log are deleted. Content already published to YouTube/Instagram/Facebook is NOT deleted (remove it at the platform), and records the operator must keep by law are retained (`[OWNER TO SPECIFY — LEGAL REVIEW REQUIRED]`). There is no published completion time; the process is manual today. A self-service deletion endpoint with export is on [`ROADMAP.md`](ROADMAP.md).

---

## 7. Data retention policy

Full text is maintained at [`DATA_RETENTION_POLICY.md`](DATA_RETENTION_POLICY.md). Rexora has **no scheduled purge job**; data lives until a user or operator deletes it. Account profiles, workspaces, posts, media, social tokens, chat, notifications, analytics, and activity logs are all retained until explicitly deleted (activity log is an audit trail by design). Invitation tokens are SHA-256 hashed and expire after 7 days. Social tokens are deleted (not disabled) on disconnect. Published content follows each platform's retention rules. Database backups are taken by Supabase per the project plan; deleted rows can persist in a backup until it expires.

Planned but not yet implemented: purge expired invitations, purge read notifications older than 90 days, purge activity log older than 24 months, export-then-delete account service, per-workspace retention setting. Until these exist, no retention period is promised to a user.

---

## 8. Third-party processors

Full list with purposes is at [`THIRD_PARTY_PROCESSORS.md`](THIRD_PARTY_PROCESSORS.md): Supabase, Netlify, Google (YouTube), Meta (Instagram/Facebook), and an optional AI provider.

---

## 9. Security & vulnerability reporting

Security practices are documented at [`SECURITY.md`](SECURITY.md) and [`docs/security/`](./docs/security/). Report security problems through the process in [`SECURITY.md`](SECURITY.md) — never through a public issue. For general support, use [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose).

---

## 10. Open-source & asset licences

Rexora is **proprietary software**. The source is public for review, learning, and collaboration requests; it is **not open source**, and no permission to copy, redistribute or sell is granted.

Runtime dependencies are permissive (MIT, Apache-2.0, ISC). Fonts are SIL OFL 1.1. There is no GPL, LGPL or AGPL code in the production bundle. Every asset is listed in [`ASSET_LICENSES.md`](ASSET_LICENSES.md). Open-source dependencies remain under their own licences.

---

## 11. Contact

| Purpose | Contact |
|---------|---------|
| Privacy questions | `[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]` |
| Security problems | [`SECURITY.md`](SECURITY.md) |
| General support / account deletion requests | [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose) |
| Abuse reporting | [`ACCEPTABLE_USE_POLICY.md`](ACCEPTABLE_USE_POLICY.md) §7 |

---

*This consolidated legal document is generated from the repository's draft policy pages. All draft pages carry their own "[LEGAL REVIEW REQUIRED]" markers, which apply here in full. The date at the top always reflects the current consolidated version.*

