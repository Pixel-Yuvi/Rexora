# Third-Party Processors

**Status: DRAFT — needs legal review.**
**Last updated:** 2026-12-11

Every external service that can touch Rexora data, with what it receives and why. If a service is listed as "optional", it is inactive until an operator configures it.

## 1. Active in every deployment

| Service | Purpose | Data received | Location | Notes |
|---|---|---|---|---|
| **Supabase** | PostgreSQL database, authentication, file storage | Account data, workspace data, content, media metadata, encrypted tokens | Chosen per project (region set at creation) | Row-level security enforces tenant isolation |
| **Netlify** | Hosting, CDN, build and server logs | Request metadata, IP address, browser headers | Global CDN | Serves the app and the API |
| **GitHub** | Source hosting, CI runs | Code, build logs | Global | No production user data passes through CI |

## 2. Active only when you connect an account

| Service | Purpose | Data received | Notes |
|---|---|---|---|
| **Google / YouTube** | OAuth, video upload, channel analytics | Access and refresh tokens, the video file you publish, title, description, tags | Google's API terms apply |
| **Meta / Instagram** | OAuth, image and Reel publishing, insights | Tokens, the media you publish, captions | Requires a reviewed Meta app |
| **Meta / Facebook** | OAuth, Page posting | Tokens, post content | Same app as Instagram |

When you disconnect an account, the stored token is deleted and Rexora stops calling that provider. Data already published stays on the platform under that platform's rules.

## 3. Optional, configured by an operator

| Service | Purpose | Data received | Default |
|---|---|---|---|
| **Local model gateway** (`OFM_BASE_URL`) | Creative assistance | The prompt text you send | Off; may run on the same machine |
| **Beichen** (`BEICHEN_API_KEY`) | Creative assistance through a hosted model | The prompt text you send | Off; a missing key returns an error |
| **Email provider** | Invitations, password reset | Email address, message text | Off until configured |

If an AI call happens, only the text you send is transmitted. Your media is not sent.

## 4. Services that are not used

Rexora does **not** use: Google Analytics, Meta Pixel, Hotjar, FullStory, Segment, Mixpanel, Sentry, or any advertising network. There is no tracking script in the application.

## 5. Your responsibility

If you self-host Rexora, **you** are the controller of the data, and you must have your own agreements with Supabase, Netlify and each social provider you enable.

## 6. Sub-processors of the processors

Supabase, Netlify and the social platforms use their own sub-processors. Their published lists govern those arrangements.
