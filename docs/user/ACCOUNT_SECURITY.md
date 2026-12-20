# Account Security

<img src="../assets/mascots/astra-protect.webp" alt="Astra beside a shield." width="88" align="right" />

**Astra here.** Short list of what to do, and what Rexora already does for you.

<br clear="right" />

## 1. Your side of the deal

| Do | Why |
|---|---|
| Use a unique password, kept in a password manager | Reuse turns one breach into many |
| Never share a login | Invite the person instead; a shared login hides who did what |
| Sign out on shared computers | The session cookie stays until it is cleared |
| Check the role you give someone | An editor can publish |
| Review connected accounts monthly | An old token is a forgotten door |
| Turn on multi-factor authentication where available | It stops most account takeovers |

## 2. What Rexora does for you

| Control | Detail |
|---|---|
| Session cookie | HTTP-only and `SameSite=Lax`, so page scripts cannot read it |
| Token verification | Signature, audience and expiry checked on every protected request |
| Legacy token purge | Old local tokens are deleted on load, never trusted |
| Server-side page gate | Workspace pages redirect to sign-in when auth is configured |
| Rate limit | 15 authentication attempts per minute per IP |
| Password hashing | Handled by the identity provider, never by Rexora |
| Social tokens | AES-256-GCM, decryptable only on the server |
| Tenant isolation | Role check in the API and row-level security in the database |

## 3. Connected accounts

Open **Connected Accounts** and read the token health column.

| Label | Meaning | Action |
|---|---|---|
| Healthy | Working | None |
| Expiring soon | Refresh due | Press sync |
| Needs reconnection | Refresh failed | Disconnect and reconnect |
| Revoked | Permission removed at the platform | Reconnect and re-approve |

Remove accounts you no longer use. A disconnected account deletes its token.

## 4. If you suspect a problem

1. Change your password immediately.
2. Disconnect every social account you do not recognise.
3. Tell the workspace owner, so the role can be reduced or removed.
4. Report it privately. See [Security](../../SECURITY.md).

Do not post details in a public issue.

## 5. Roles and least privilege

Give people the smallest role that lets them work:

- A client who reads reports: **Viewer**.
- A strategist who reports: **Analyst**.
- A creator: **Editor**.
- A team lead: **Admin**.
- Keep **Owner** to one or two people.

## 6. Data you should not put in Rexora

- Passwords in a caption draft.
- Card numbers in a media file.
- Another person's private information without consent.
- Real customer data in the public demo.

## 7. What Rexora does not do yet

- Multi-factor authentication in its own interface.
- "Sign out everywhere".
- Self-service account deletion.
- Session history.

Each of these is tracked in [Roadmap](../../ROADMAP.md).

## 8. Privacy

How data is handled: [Privacy Policy](../../PRIVACY.md). How data moves through Rexora: [Architecture](../../ARCHITECTURE.md).
