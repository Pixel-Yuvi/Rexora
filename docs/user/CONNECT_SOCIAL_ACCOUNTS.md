# Connect Social Accounts

![Connected accounts screen](../assets/screenshots/accounts-desktop.webp)

## 1. What this screen does

**Connected Accounts** shows which platforms are linked to your workspace, the permissions granted, and the health of each token.

In the public demo the screen is labelled **SIMULATION / DEMO** and the button reads **Connect Channel (Demo)**. Nothing connects.

## 2. Which platforms work

| Platform | Status |
|---|---|
| YouTube | Connect flow built. The publish call to Google is **not written yet** |
| Instagram | Connect flow built. The publish call to Meta is **not written yet** |
| Facebook Page | Connect flow built. The publish call to Meta is **not written yet** |
| TikTok | **Not supported** |
| X | **Not supported** |
| LinkedIn | **Not supported** |

If you press publish today, Rexora answers `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` and says the post was not sent. That is deliberate: a false "published" message would be worse than an honest error.

## 3. Before you connect

You need the deployment operator to set up provider credentials. Without them the connect action cannot work, and the app says so instead of failing silently.

| Requirement | Where it comes from |
|---|---|
| Google OAuth client | Google Cloud console, with the YouTube Data API enabled |
| Meta app | Meta for Developers, with Instagram and Pages permissions |
| Registered redirect URI | `<your origin>/api/v1/auth/social/<platform>/callback<platform>` |
| HTTPS origin | Your deployment URL |

## 4. Connect YouTube

1. Open **Connected Accounts**.
2. Press **Connect channel** and choose YouTube.
3. Sign in to the Google account that owns the channel.
4. Approve the two scopes: upload, and read-only.
5. You return to Rexora with the channel listed.

## 5. Connect Instagram

1. The Instagram account must be **Business** or **Creator**, linked to a Facebook Page.
2. Choose Instagram, then approve the permissions for basic access and publishing.
3. Return to Rexora. The account appears with its granted scopes.

A personal Instagram account cannot publish through the official API. This is a platform rule, not a Rexora setting.

## 6. Connect a Facebook Page

Choose Facebook, sign in, pick the Page you administer, and approve page posting. Only Pages you manage appear.

## 7. What the token health label means

| Label | Meaning | What to do |
|---|---|---|
| Healthy | Token works | Nothing |
| Expiring soon | Refresh is due | Press sync |
| Needs reconnection | Refresh failed | Disconnect, then connect again |
| Revoked | Permission removed at the provider | Reconnect and re-approve |

## 8. Disconnect

Press the disconnect control on the account card. The stored token is deleted, not disabled. Scheduled posts for that account then fail with a readable reason.

Disconnecting here does **not** delete content already published. Remove that at the platform.

## 9. Permissions Rexora asks for

| Platform | Scopes |
|---|---|
| YouTube | `youtube.upload`, `youtube.readonly` |
| Instagram | `instagram_basic`, `instagram_content_publish`, `pages_read_engagement` |
| Facebook | `pages_manage_posts`, `pages_read_engagement` |

If a screen asks for more than this, stop and report it.

## 10. Why a connection can fail

| Message | Cause |
|---|---|
| `redirect_uri_mismatch` | The callback URL is not registered exactly |
| `invalid_client` | Wrong client id or secret on the server |
| `access_denied` | You declined the permission |
| "App not verified" | The provider has not reviewed the app yet |
| "Business account required" | Instagram personal account |

## 11. Privacy

Tokens are encrypted with AES-256-GCM and stored where the browser cannot read them. Rexora never asks for your platform password. See [Privacy](../../PRIVACY.md).
