# PHANTOM submission readiness

**Date:** 2026-12-13
**Repository:** `github.com/Pixel-Yuvi/Rexora` (public, default branch `main`)
**Snapshot checked:** `1d1201b`
**Prepared by an AI agent (Freebuff).** Every number below came from a command or a page read in this session. Nothing was submitted, and no PHANTOM organiser was contacted.

---

## 1. What PHANTOM asks for

Read from <https://phantom.hackclub.com/> and <https://phantom.hackclub.com/prizes> on 2026-12-13.

| Rule | What the site says |
|---|---|
| Event | A 3-day escape room hackathon in Philadelphia, 12–14 February 2027 |
| Who | Teens aged 13–18 (event schema says high school students) |
| Price | Free. Stay and food are covered |
| Hours to qualify | **50 hours** of building, on one project or across several |
| How hours count | Hackatime records your coding time. You submit the project, reviewers approve hours, approved hours become fragments |
| Fragments | 500 fragments ≈ 50 h for an invite. 10 fragments ≈ 1 h. Extra hours pay a flight stipend at $8.50/h |
| Variety allowed | Multiple projects and multiple kinds of project are explicitly allowed |

The site has no visible page on AI use. `/faq` returns HTTP 404. The FAQ on the home page is rendered in the browser, and only the questions are in the page source. The two AI mentions I could find are prize descriptions: the "ai grant" says *"$10 to spend on ai credits and subscriptions! you better not submit ai projects though"*, and the free-domain prize says *"host your dream website (or ai slop)"*. Those are jokes in a shop description, not a written policy.

Other Hack Club programs do publish a rule. The Wrangler docs say about 10% of a project may be AI-written, and AI artwork is not allowed. **That is not PHANTOM's rule.** Do not assume it applies, and do not assume the opposite either.

## 2. Recorded time, as of this check

I read the Hackatime API with the local key. The key was not printed.

| Measure | Value | How |
|---|---|---|
| Cumulative seconds, 7–13 Dec 2026 | **2 h 18 m 18 s** | `/api/hackatime/v1/users/current/summaries?start=2026-12-07&end=2026-12-13` |
| Needed for the invite | 50 h | PHANTOM home page |
| Short by | **47 h 41 m 42 s** | subtraction |
| Lifetime total | not returned | the `/projects` endpoint answered with an HTML page, not JSON |

So the "about 2.2 hours" you had in mind is correct for this week. Nothing in this session added or changed hours.

## 3. Is Rexora submittable today?

**No, for three separate reasons.**

1. **Hours.** 2 h 18 m against a 50 h bar. That gap is real work, not paperwork.
2. **AI share is unknown and probably large.** The repository was built with several AI coding agents. `git log` cannot show the split any more, because the history was rewritten to one author on 2026-12-13 (details in `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md`). Without that evidence, a reviewer cannot check the AI share, and you cannot claim one.
3. **No published AI rule for PHANTOM.** You would be guessing at the bar.

What *is* ready: the code builds, the tests pass, the demo is live, the README is honest about what works, and the repository holds real screenshots. Those are the parts a reviewer looks at after the hours.

## 4. Two honest paths

**Path A, keep building Rexora.** Continue in the editor with Hackatime running. 47 h 42 m of real building gets you to the bar. The hours must be real work you do, not idle editor time. At the same time, write the parts a reviewer will ask about yourself: the next feature, the next fix. That also gives you commit-level evidence of your own work, which the rewritten history does not show.

**Path B, ask first.** The AI question decides whether Rexora is even eligible. Send the note in section 5 before you spend 47 more hours on it.

Path B is cheaper. Do it first.

## 5. Draft question for the organisers

Send this yourself, from your own account, in `#ask-phantom` on the Hack Club Slack or to the address on the site. It says the truth and asks one clear question.

> Hi, I am building Rexora, a social media workspace, for PHANTOM. I want to be straight with you before I put hours into it: I used AI coding agents (Claude, Codex, local models) for a large part of the implementation. I set the product direction, design, database rules and reviewed the output, but much of the code was written or edited by agents.
>
> I could not find an AI policy on phantom.hackclub.com, and the Wrangler docs (10% AI, no AI art) are a different program. Two questions:
> 1. What is PHANTOM's rule on AI-assisted code? Is there a share limit?
> 2. If a project is over that limit, is it better to submit it as-is and let a reviewer decide, or to not submit it?
>
> I am not trying to hide the AI use; I would rather know the rule than guess. Thanks.

Do not send it for me, and do not send it in a way that implies I am the person asking.

## 6. Checklist before you submit (not done)

- [ ] Organisers answered the AI question.
- [ ] You have 50 approved hours, or you know your project is accepted below the bar.
- [ ] `AI_USAGE_AND_AUTHORSHIP_DISCLOSURE.md` is filled in where it says `[confirm]`.
- [ ] The Hackatime project is `Rexora` (pinned by `.wakatime-project`, committed in `1d1201b`), so hours land under one name.
- [ ] The demo URL works: <https://rexora-app.netlify.app> redirects to the sample workspace and returned HTTP 200 in this session.
- [ ] The README status table still matches the code.
- [ ] You read `REXORA_PUBLIC_RELEASE_SECURITY_REPORT.md` and agree with the open items.

## 7. What I could not check

- Whether your Hackatime account is linked to a PHANTOM project on the event site. That page needs your login.
- PHANTOM's hidden FAQ answers. They are rendered by JavaScript and I did not open them in a browser.
- Any AI rule that lives only in Slack.
