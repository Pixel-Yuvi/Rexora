# Approval Workflow

![Approvals](../assets/screenshots/approvals-desktop.webp)

## 1. Why a workflow

Publishing without review is how a brand posts the wrong price. Approvals put one deliberate pause between writing and publishing.

## 2. States

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> PENDING_APPROVAL: editor submits
  PENDING_APPROVAL --> APPROVED: owner or admin approves
  PENDING_APPROVAL --> DRAFT: changes requested
  APPROVED --> SCHEDULED: time chosen
  SCHEDULED --> PUBLISHED: platform confirms
```

## 3. Submit a post

1. Open a draft in **Content Studio** or **Posts**.
2. Press submit.

The post moves to `PENDING_APPROVAL` and appears in **Approvals** with a count badge in the sidebar.

## 4. Review a post

Open the item in **Approvals**. You see:

- the caption for each channel
- the media
- the phone preview
- the author and the time

| Action | Effect |
|---|---|
| Approve | Status becomes `APPROVED`; it can now be scheduled |
| Request changes | Status returns to `DRAFT`, with your comment attached |

## 5. What an approver should check

- [ ] The claim in the caption is true
- [ ] No missing or placeholder text
- [ ] The media matches the channel ratio
- [ ] The right accounts are selected
- [ ] The time is correct, in the right timezone
- [ ] Nothing confidential appears in the image

## 6. Rules that are enforced

| Rule | Where |
|---|---|
| Only owner and admin can approve | `rbacGuard` plus a database policy |
| An editor cannot approve their own post | Role check |
| An approved post cannot be edited without returning to draft | Status guard in the service |

In the demo, approvals are local and reset on reload.

## 7. When a post is rejected

Rejection is a state change, not a deletion. The comment says what to fix. Edit the draft and resubmit; the version history keeps both versions.

## 8. Escalation

If nobody approves, nothing publishes. That is intentional. If you need an out-of-hours approver, invite a second admin.

## 9. Audit

Every approval writes to `activity_logs` with the actor, the post and the time. The log survives the post, so you can answer "who approved this" months later.

## 10. Limitations

- No per-channel approver.
- No approval deadline or reminder.
- No approval by email link.

These are not built. Do not assume otherwise.
