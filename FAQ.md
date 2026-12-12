# Frequently Asked Questions

<img src="docs/assets/mascots/rexi-welcome.webp" alt="Rexi waving." width="88" align="right" />

**Rexi here.** Short answers, no marketing. Every answer is tagged so you know what you are getting.

**Tags:** `Available now` · `Needs provider approval` · `Needs configuration` · `Planned` · `Not supported`

<br clear="right" />

---

## About Rexora

**1. What is Rexora?**
A workspace for planning, reviewing and publishing social media content, with a video clipper and a voice studio that run on your own computer. `Available now`

**2. Who is Rexora designed for?**
Small teams and solo creators who publish on more than one channel: agencies, creators, in-house marketing teams. `Available now`

**3. Is Rexora suitable for creators and agencies?**
Yes for both. A workspace holds multiple channels and multiple people, with five roles. Agencies can keep a separate workspace per client. `Available now`

**4. What makes Rexora different?**
Two things. Clipping and voice recording happen on your device — your source video is never uploaded. And the app is honest about state: when data is missing it shows an empty state, not invented numbers. `Available now`

**5. Is Rexora open source?**
No. The source is public for review and learning, but no copying or redistribution rights are granted. See [Licence](README.md#licence). `Available now`

**6. Is Rexora free?**
There is no paid plan today and no pricing page. There is also no guarantee of free service forever. The live demo is open to anyone. `Available now`

**7. How do I get started?**
Open <https://rexora-app.netlify.app> and press **Enter Interactive Demo Sandbox**, or install locally with the steps in [README](README.md#quick-start). `Available now`

## Accounts and security

**8. How do I create an account?**
With a configured Supabase project, use the sign-up form on `/login`. In the public demo no account is created; you enter a sandbox. `Needs configuration`

**9. How do I sign in?**
Email and password, or Google/GitHub if those providers are configured. Sessions use HTTP-only cookies. You can turn on a six-digit authenticator code (TOTP), and the sign-in form then asks for it. `Needs configuration` (accounts) / `Available now` (two-factor)

**10. How do I connect my social accounts?**
Open **Connected Accounts**, press connect, approve the scopes at the provider. It needs a Meta or Google app owned by whoever runs the deployment. Note: the connect flow and token storage exist, but the final publish call to the provider is not written yet, so a publish returns `501` instead of a false success. `Needs provider approval` + `Planned` (transport)

**11. Which permissions does Rexora request?**
YouTube: upload and read-only. Instagram: basic plus content publishing. Facebook: page posts and page read. Nothing else is requested. `Available now`

**12. Can I disconnect an account?**
Yes. Disconnecting deletes the stored token, not just the link. Scheduled posts for that account then fail with a readable reason. `Available now`

**13. How are access tokens stored?**
Encrypted with AES-256-GCM in `encrypted_social_tokens`. The key lives only on the server. Browsers never receive a token. `Available now`

**14. Can team members see each other's information?**
Within a workspace, members see shared content. Across workspaces, no: role checks and PostgreSQL row-level security both apply. Proving that with two live tenants is still an open task. `Available now` (design) / unproven at runtime

**15. How do I delete my account?**
You can file the request from the account screen, and cancel it while it is pending. The request sets a deletion date 30 days ahead. Two limits: the record is kept in memory today, so a server restart clears it, and no worker performs the deletion yet. Removing a workspace is separate and needs its owner. `Available now` (request and cancel) / `Planned` (completion)

## Content management

**16. How do I create a post?**
**Content Studio** → write, pick channels, adapt the caption per channel, then save as draft or send for approval. `Available now`

**17. Can I customise content for individual platforms?**
Yes. Each channel has its own caption override and preview. `Available now`

**18. Can I save drafts?**
Yes. Drafts persist in your workspace database. In the public demo, changes are local and may reset on reload. `Available now`

**19. Can I schedule posts?**
Yes. Scheduling writes a queued job; a Postgres-backed worker picks it up with `FOR UPDATE SKIP LOCKED`. Running that against a live database is unproven here. `Available now` (UI) / `Needs configuration`

**20. What happens when a post fails?**
The post moves to `FAILED` and keeps the provider's own error message. It is never marked published. You can retry. `Available now`

**21. Can I reschedule content?**
Yes, before it enters publishing. After publishing begins, cancel and create a new schedule. `Available now`

**22. Which media formats are supported?**
Video: MP4, MOV, WebM, M4V. Images: the usual web formats. Audio: WAV, MP3, M4A, OGG, WebM. `Available now`

## Media and Creative Studio

**23. Does Rexora support local video clipping?**
Yes. Trim, split, reorder, reframe into six formats, burn animated subtitles, export H.264/AAC MP4 in the browser. `Available now`

**24. Does video processing upload my original video?**
No. The file is read in the browser with WebCodecs. Only an export you explicitly save leaves the device. `Available now`

**25. Can I record voiceovers?**
Yes, in Voice Studio. The microphone is requested only after you press record. `Available now`

**26. Can I edit audio?**
Yes: trim, split, cut a middle selection, detect and remove silence, and apply six audio presets. `Available now`

**27. Can I export videos?**
Yes, as MP4 from the clipper, and as WAV or WebM from the voice studio. `Available now`

**28. Where are exported files saved?**
Wherever your browser puts a download. If you press save to the Media Library, the file also goes to your workspace storage. `Available now`

**29. How do I add media to the Media Library?**
Upload from the library screen or save an export from the studio. Uploads use a short-lived signed URL straight to storage. `Available now`

## Collaboration

**30. Can I invite teammates?**
Yes. Invitations are hashed, expire after seven days, and are bound to the invited email address. `Available now`

**31. Which workspace roles are available?**
Owner, Admin, Editor, Analyst, Viewer. See [RBAC_AND_PERMISSIONS.md](RBAC_AND_PERMISSIONS.md). `Available now`

**32. How do approvals work?**
An editor submits a post; an owner or admin approves or asks for changes. Approved posts can be scheduled. `Available now`

**33. Can multiple people collaborate on content?**
Yes: comments on posts, tasks with due dates, version history, and an activity log. `Available now`

**34. How do notifications work?**
An in-app feed, plus a bell badge. Email or push delivery is not implemented. `Available now` (in-app) / `Not supported` (email, push)

## AI and integrations

**35. Does Rexora support AI-generated captions?**
There is a creative-assist endpoint. By default it uses local rules and no network call. With a configured provider it can draft hooks and captions. `Available now` (local) / `Needs configuration` (model)

**36. Which AI models are supported?**
Any server that speaks the OpenAI-compatible chat API, pointed at by `OFM_BASE_URL`, plus an opt-in Beichen provider. No model is bundled. `Needs configuration`

**37. Can I use my own AI provider?**
Yes, if it is OpenAI-compatible. Set the base URL and key on the server. `Needs configuration`

**38. Does Rexora support MCP?**
Yes. `server/src/mcp/rexoraMcpHandler.ts` exposes Rexora operations, and `scripts/ai-council.mjs` runs a local multi-model council. `Available now` (developer tooling)

**39. Which social platforms are supported?**
YouTube, Instagram and Facebook Pages have connectors, validation and token handling. The provider HTTP transport is not written yet, so publishing is blocked on purpose. TikTok, X and LinkedIn have no connector at all. `Not supported` for those three

**40. Why might an integration require additional approval?**
Every platform requires an app review before non-test users can authorize it. Instagram publishing also requires a Business or Creator account. `Needs provider approval`

## Troubleshooting

**41. Why can't I connect my social account?**
Most common causes: no provider credentials on the server, a redirect URI mismatch, an unreviewed app, or a personal Instagram account. See [Troubleshooting](TROUBLESHOOTING.md). `Available now`

**42. Why did my scheduled post fail?**
Either the provider rejected it (expired token, media still processing, a rate limit), or the provider transport is not wired yet and Rexora refused to fake a success. Open the post to read the exact message. `Available now`

**43. Why is analytics data unavailable?**
No connected account means no data. Rexora shows an empty state rather than a fake number. `Available now`

**44. Why is a video format unsupported?**
Your browser may not expose H.264 encoding through WebCodecs. Try Chrome or Edge on desktop, and MP4 as the source. `Available now`

**45. Why is microphone permission required?**
Only for recording in Voice Studio. The prompt appears after you press record, never in the background. `Available now`

**46. What should I do when an upload fails?**
Check file size and type first, then your connection. Signed URLs expire quickly, so retry from the library screen. `Available now`

**47. How can I contact support?**
Open an issue on GitHub, or use private reporting for anything sensitive. See [SUPPORT.md](SUPPORT.md). `Available now`

---

## Still unsure?

Read [Getting Started](docs/user/GETTING_STARTED.md), or open the demo and click around. Nothing you do in the demo affects a real account.
