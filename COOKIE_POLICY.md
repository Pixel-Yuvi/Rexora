# Cookie Policy

**Status: DRAFT — needs legal review.**
**Last updated:** 2026-12-11

Rexora uses the smallest set of cookies and browser storage that a signed-in application needs. There is no advertising cookie and no cross-site tracker.

## 1. Cookies we set

| Name | Purpose | Type | Duration |
|---|---|---|---|
| `rexora_sb_access_token` | Proves your session to the API | HTTP-only, `SameSite=Lax`, `Secure` in production | Short-lived; matches the access token |
| `rexora_sb_refresh_token` | Renews the session without a new sign-in | HTTP-only, `SameSite=Lax`, `Secure` in production | Longer, rotated on use |

Both cookies are set by Rexora on its own origin. They are not readable by JavaScript.

## 2. Browser storage we use

| Key | Storage | Purpose | Duration |
|---|---|---|---|
| `rexora_sandbox_active` | `sessionStorage` | Marks that you entered the demo sandbox | Until the tab closes |
| `rexora-theme-preference` | `localStorage` | Remembers dark, light or system theme | Until you clear it |
| `rexora_access_token` (legacy) | `localStorage` | Old token name. If found, it is deleted on load | Removed immediately |

The legacy key is a migration artefact. Any value found there is cleared, never trusted.

## 3. What we do not use

- No advertising or retargeting cookie.
- No third-party analytics script (no Google Analytics, no heat-map tool, no session recorder).
- No social login tracking pixel.
- No cookie banner is shown, because no non-essential cookie is set.

## 4. Third-party cookies

When you sign in through an OAuth provider, that provider may set its own cookies during the redirect. Those are governed by the provider's policy, not this one. The same applies to Netlify, which serves the site.

## 5. Managing cookies

You can delete or block cookies in your browser settings. Blocking the session cookies means you cannot stay signed in. Blocking storage means the theme choice and the demo sandbox will not persist.

## 6. Changes

If a new cookie is added, this page is updated in the same change.

## 7. Contact

`[TO BE COMPLETED BY OWNER — LEGAL REVIEW REQUIRED]`
