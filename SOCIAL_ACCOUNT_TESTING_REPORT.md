# Social Account Testing Report

**Date:** 2026-12-11
**Status: BLOCKED — no live provider test was executed.**

## Why this is blocked, and not faked

A real connect-and-publish test needs three things that do not exist in this repository or on this machine:

1. A developer app at each provider, with a registered redirect URI.
2. An account that the owner has authorised for testing.
3. A live database to store the encrypted token.

There is no `.env`, no client ID and no test account. Rather than invent results, this report records the exact procedure, the current implementation status, and the evidence you must capture when you run it.

**No account was connected. No post was published. No analytics were read.**

## Implementation status, from the code

| Provider | Connector file | OAuth | Refresh | Publish | Analytics |
|---|---|---|---|---|---|
| YouTube | `server/src/integrations/youtube/youtubeConnector.ts` | Implemented | Implemented | Resumable upload | Partial |
| Instagram | `server/src/integrations/instagram/instagramConnector.ts` | Implemented | Implemented | 3-step container | Partial |
| Facebook | `server/src/integrations/facebook/facebookConnector.ts` | Implemented | Implemented | Page feed | Partial |
| TikTok, X, LinkedIn | — | — | — | — | — |

"Implemented" means code exists and is covered by unit tests with a mock connector. It does **not** mean it was ever run against the live provider.

## Safety rules for the test session

- Use a dedicated test account that the owner controls. Never a stranger's account.
- Never paste a token into a terminal, a screenshot or an issue.
- Do not publish publicly. Use unlisted or scheduled-to-draft where the provider allows it.
- If a post must go public for the test, get explicit approval first, then delete it.
- Screenshots must hide the account handle, the email, and any token.

## Procedure per provider

### 1. YouTube

1. Create a Google Cloud project. Enable **YouTube Data API v3**.
2. Configure the OAuth consent screen. Add the test account as a test user.
3. Create an OAuth client of type **Web application**. Add `https://<your-origin>/api/v1/social/callback/youtube` as a redirect URI.
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. Sign in to Rexora, open **Connected Accounts**, press connect, approve the scopes.
6. Verify: a row appears in `social_accounts`; a row appears in `encrypted_social_tokens`; the ciphertext is not readable text.
7. Upload a 10-second private video. Confirm the provider returns an ID and the post status becomes `PUBLISHED`.
8. Delete the test video at the provider.
9. Disconnect in Rexora. Confirm the account row is gone and publishing to it now fails with a clear message.

**Evidence to capture:** the connected account card, the post status after publish, and the provider's own page showing the video ID.

### 2. Instagram

1. Create a Meta app. Add the Instagram product.
2. Use an Instagram **Business** or **Creator** account linked to a Facebook Page.
3. Request `instagram_basic`, `instagram_content_publish`, `pages_read_engagement`.
4. Add the redirect URI `https://<your-origin>/api/v1/social/callback/instagram`.
5. Set `META_APP_ID` and `META_APP_SECRET`.
6. Connect, then publish a single image to the test account.
7. Confirm the three steps in the server log: container created, container status `FINISHED`, publish returned a media ID.

**Common failure:** a personal account. Publishing is impossible there by platform rule.

### 3. Facebook Page

1. Same Meta app. Request `pages_manage_posts`.
2. Connect a Page the test user administers.
3. Publish a text post. Confirm the post ID and that the post is visible only to the intended audience.
4. Delete the post at the provider.

### 4. Token refresh

1. Wait for the access token to near expiry, or shorten the stored expiry in a test database.
2. Trigger a publish. Confirm the connector refreshes the token, stores the new ciphertext, and completes the publish.
3. Force a refresh failure by revoking the app permission at the provider. Confirm Rexora marks the account for reconnection and does **not** report success.

### 5. Disconnect

1. Disconnect the account in Rexora.
2. Confirm the token row is deleted, not merely hidden.
3. Confirm scheduled posts for that account move to a failed state with a readable reason.

## Evidence template

Fill this in when the test is run. Until then it stays empty on purpose.

| Check | Provider | Result | Date | Evidence file |
|---|---|---|---|---|
| OAuth connect | YouTube | not run | — | — |
| OAuth connect | Instagram | not run | — | — |
| OAuth connect | Facebook | not run | — | — |
| Publish | YouTube | not run | — | — |
| Publish | Instagram | not run | — | — |
| Publish | Facebook | not run | — | — |
| Token refresh | all | not run | — | — |
| Disconnect | all | not run | — | — |

## What users see today

Because no credentials are configured in the public demo:

- **Connected Accounts** shows the demo channels with a clear sample-data label.
- Connect buttons that require provider credentials are disabled, with an explanation, instead of pretending to connect.
- Analytics shows an empty state rather than invented numbers.

That behaviour is the correct one. It is what the product-quality audit checks.
