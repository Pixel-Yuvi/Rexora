# Support

## Where to ask

| Need | Where |
|---|---|
| Something is broken, and it is not a security problem | [Open an issue](https://github.com/Pixel-Yuvi/Rexora/issues) |
| A security problem | [Private vulnerability report](https://github.com/Pixel-Yuvi/Rexora/security/advisories/new) — never a public issue |
| A question about how Rexora works | [FAQ](FAQ.md), then the [user guides](docs/user/GETTING_STARTED.md) |
| A question about the code | [Troubleshooting](TROUBLESHOOTING.md), then an issue with the `question` label |

There is no paid support plan, no service-level agreement and no phone line. This is a small project. Reports are read as time allows.

## What makes a report quick to fix

1. What you did, step by step.
2. What you expected.
3. What happened instead. A screenshot helps.
4. Browser and operating system.
5. The exact error text, if there is one.

**Never paste** an access token, a database URL, a service-role key, a customer record or another person's personal data into an issue. If you must show a value, replace it with `REDACTED`.

## Before you report a problem

Check these first. They explain most confusion:

- **The demo shows sample data.** Anything you create in the demo workspace may vanish when you reload. That is expected.
- **Social accounts cannot connect without your own developer app.** See [`docs/user/CONNECT_SOCIAL_ACCOUNTS.md`](docs/user/CONNECT_SOCIAL_ACCOUNTS.md).
- **Analytics can be empty.** With no connected account there is no data to show, and Rexora shows an empty state rather than invented numbers.
- **The microphone prompt appears only after you press record.** It is never requested in the background.

## Status of things you may ask about

| Item | Status |
|---|---|
| Product documentation | Published |
| Live demo | Online, sample data |
| Public roadmap | [ROADMAP.md](ROADMAP.md) |
| Commercial licence | Not offered here |
| Data deletion tooling | Partly implemented — see [`ACCOUNT_DELETION_POLICY.md`](ACCOUNT_DELETION_POLICY.md) |

## Contact

Use the GitHub issue tracker for public matters. For anything that must stay private, use the private vulnerability reporting form on the repository. Do not send secrets by email.
