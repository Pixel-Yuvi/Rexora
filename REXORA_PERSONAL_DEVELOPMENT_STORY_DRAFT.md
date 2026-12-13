# Rexora personal development story, draft

**Status:** draft in the owner's first-person voice, built only from facts in the repository.
**Rule used:** every sentence comes from `README.md`, `CHANGELOG.md`, `planning/DECISION_LOG.md`, the commit log or a check I ran. Anything that is my inference as an AI, or that only you can know, is marked **[confirm]** or **[fill in]**. Delete the markers only when the sentence is true for you.

---

## Why I started

I do content for a few small clients. Every month the same mess: the caption in one document, the cut video in another folder, the approval somewhere in chat, the numbers in three dashboards. None of it was hard. It was just spread out.

Rexora is my attempt to put all of that in one place: the calendar, the composer, the media, the approvals and the reports. **[confirm: that this is the reason you started, in your own words]**

## What I wanted to build

A workspace for small teams. Write a post once, change it per channel, get it approved, schedule it, then read the result in one report.

Two parts of it are not normal for a dashboard. The video clipper and the voice studio run inside the browser tab, with WebCodecs and the Web Audio API. So a client's raw footage never leaves my laptop.

## How it went

I started on 2026-11-09. **[confirm: what you did on the first two days yourself]**

- **9–10 November.** I laid out the design system and the product spec, and built the first dashboard.
- **11 November.** I audited my own work and found the dashboard was a demo tied to in-memory data. I wrote the problems down and stopped calling it finished. That audit is still in the repository: `docs/security/SECURITY_FINDINGS.md`.
- **12 November to 8 December.** The database schema, row-level security, authentication, persistence, chat and analytics.
- **9 December.** The clipper and the voice studio.
- **11 December.** A hardening pass: personal data out of 114 files, a fix for a publish that reported success without contacting the platform, `noindex` on private routes.
- **12 December.** Two-factor sign-in, account-deletion requests, error pages, deploy workflows.
- **13 December.** One commit identity, an in-repo search index and an agent verification gate.

I used AI agents throughout. They wrote large parts of the code. I set the direction, chose the design and the stack, read the output and decided what stayed. **[confirm: name two or three changes you personally made or rejected. That is the part a reviewer trusts most.]**

## What broke, and what I learned

1. **A publish that lied.** The YouTube, Instagram and Facebook connectors returned `success: true` with a made-up video id and never called the platform. I had built a demo and called it a connector. Now a publish throws `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` until the real HTTP call exists, and a test holds that in place. Lesson: a green check is not proof.
2. **A preview check that always failed.** The pull request workflow pinned a commit of an action that does not exist, and the repository has no Netlify secrets. It now checks for the credentials first and says plainly that no preview was deployed. Lesson: a red check that everyone ignores is worse than no check.
3. **Records in memory.** Two-factor and account deletion live in memory. A restart clears them. I wrote that down in `planning/DECISION_LOG.md` instead of promising it away. Lesson: say what is not built.

## What works now

The honest, verified list is the table in `README.md`. In short: 18 workspace screens over real Postgres queries when a database is configured, sample data otherwise; five roles checked in Express and again in row-level security; the clipper and the voice studio on-device; a scheduling queue that survives restarts; the theme system.

## What is not there

- The real HTTP call to YouTube, Instagram and Facebook. The queue, the encrypted tokens and the OAuth state exist; the platform call does not.
- TikTok, X and LinkedIn.
- A job that actually completes a scheduled account deletion.
- Live proof of the database policies, the OAuth flows and the analytics. I never had provider credentials here, so I never ran them.

## What I am working on next

**[fill in: the next thing you actually plan to build. Keep it to one or two items.]**

## What I would say to someone starting the same thing

**[fill in: one honest paragraph. Do not use advice you have not used yourself.]**
