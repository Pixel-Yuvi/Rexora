# Contributing to Rexora

Thanks for looking. Rexora is **proprietary software** published for review, so please read the rules before you send anything.

## Before you start

Bug reports and feature requests have a form under [Issues](https://github.com/Pixel-Yuvi/Rexora/issues/new/choose). The form asks for the screen, the steps and whether the data on screen was sample data, which saves a round trip.

| Question | Answer |
|---|---|
| Can I open an issue? | Yes. Bug reports and clear feature requests are welcome. |
| Can I open a pull request? | Yes, for small, focused fixes. Open an issue first for anything large. |
| Can I copy the code into my own project? | **No.** See [Licence](README.md#licence). |
| Can I use the mascots or logo? | **No.** They are Rexora property. See [ASSET_LICENSES.md](ASSET_LICENSES.md). |
| Do I need to sign a CLA? | Not at the moment. By contributing you agree your change is licensed to Rexora under the same terms as the project. |

## Ways to help that need no code

- Reproduce a bug and describe the exact steps.
- Check the documentation against the real application and tell us where it is wrong.
- Test the live demo on a phone or an unusual screen size.
- Report a security problem privately. See [SECURITY.md](SECURITY.md).

## Local setup

```bash
git clone https://github.com/Pixel-Yuvi/Rexora.git
cd Rexora
npm install
npm --prefix server install
cp .env.example .env.local
cp server/.env.example server/.env
npm run dev
```

You can work without a database: the app falls back to the labelled demo workspace.

## Before you open a pull request

Run all four. A pull request that fails any of them will not be merged.

```bash
npm run typecheck              # TypeScript, no errors
npm run lint                   # ESLint, zero warnings
npm --prefix server test       # Jest
npm run build                  # API + web build
```

If you change a count the README quotes, run `node scripts/repo-stats.mjs` and update the number from its output. Do not type a number from memory.

If your change touches a screen, also run:

```bash
npx playwright test
```

## Code rules

1. **TypeScript everywhere.** No `any` in new code unless you explain why in a comment.
2. **Server checks are the real checks.** A UI hide is not authorization. Every new endpoint needs a role check and, if it reads tenant data, an RLS policy.
3. **Validate input with Zod.** Never trust a query string, body or parameter.
4. **No secrets in code, tests or fixtures.** Use `.env.example` placeholders.
5. **No fake data in the product.** If data is missing, render an empty state. Never invent numbers, testimonials or a "published" confirmation.
6. **Keep the demo honest.** Anything that is sample data must stay inside the demo workspace, which is labelled in the UI.
7. **Follow the design tokens.** Colours, spacing, radii and motion come from the token layer. Do not invent new values.
8. **Accessibility is not optional.** Keyboard reachable, visible focus, real labels, alt text on every image, contrast at WCAG 2.2 AA.
9. **Small commits.** One idea per commit, conventional message: `fix(studio):`, `feat(clipper):`, `docs(readme):`.

## Commit and pull request style

```
feat(clipper): keep the audio track when splitting a clip

The split action rebuilt the segment list without carrying source audio.
Adds the audio slice and a test for a 3-segment split.
```

A pull request should say: what was wrong, what changed, how you checked it, and what you could not check.

## Documentation contributions

- Keep claims checkable. If a feature needs credentials, say so.
- Use the present tense and short sentences.
- Add a screenshot only if it comes from a local build of this repository.
- Every image needs real alt text.

## What will be rejected

- A change that hides a failure behind a success toast.
- A commit that adds a real key, token, database dump or customer record.
- An image with unclear rights.
- A claim that a provider integration works when it was never run.
- A rewrite of Git history.

## Code of conduct

All participation follows the [Code of Conduct](CODE_OF_CONDUCT.md).
