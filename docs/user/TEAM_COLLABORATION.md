# Team Collaboration

![Team screen](../assets/screenshots/team-desktop.webp)

## 1. Who can do what

| Role | Typical person | Can publish | Can approve | Can invite |
|---|---|---|---|---|
| Owner | Founder or workspace creator | Yes | Yes | Yes |
| Admin | Account manager | Yes | Yes | Yes |
| Editor | Creator, copywriter | Yes | No | No |
| Analyst | Strategist, reporting | No | No | No |
| Viewer | Client, stakeholder | No | No | No |

Full matrix: [Workspaces and roles](../../ARCHITECTURE.md#3-workspaces-and-roles).

## 2. Invite someone

1. Open **Team**.
2. Press invite, and enter their email address and the role you want.
3. Send.

The invitation:

- is stored as a SHA-256 hash, never as a raw token
- expires after seven days
- is bound to the invited email address, so a different signed-in person cannot accept it

## 3. Accept an invitation

Open the link while signed in with the invited address. You join the workspace with the role in the invitation. If your deployment requires approval, you wait on the pending screen until an owner or admin approves you.

## 4. Change a role

An owner or admin opens **Team**, picks the member, and changes the role. Two rules hold:

- A workspace always keeps at least one owner.
- The last owner cannot demote themselves.

## 5. Remove someone

Removing a member ends their access immediately. Their comments and posts stay, because they are part of the workspace record.

## 6. Collaborate on content

| Feature | Where | What it does |
|---|---|---|
| Comments | Post detail | Threaded discussion, mentions |
| Version history | Post detail | Every saved revision with an author |
| Tasks | Workspace | Assignable items with a due date |
| Activity log | Sidebar | Who did what, and when |
| Chat | Sidebar | Channels, including private ones |
| Notifications | Sidebar | Mention, approval and failure alerts |

## 7. Approvals

An editor submits a draft; an owner or admin approves it or asks for changes. Nothing is scheduled until it is approved, when the workspace uses approvals. See [Approval workflow](APPROVAL_WORKFLOW.md).

## 8. Private channels

A private chat channel is visible only to its members. Access is checked twice: in the service layer and by a database policy on channel membership.

## 9. Notifications

In-app only. Email and push delivery are not implemented, so do not rely on them for urgent approval requests.

## 10. Working across clients

Use one workspace per client. Members, channels and media stay separate, and a client viewer never sees another client's content.

## 11. Etiquette that prevents mistakes

- Approve with a reason when you reject something.
- Use per-channel overrides instead of rewriting a caption after approval.
- Check the token health before scheduling a week of posts.
- Say what changed in a comment, not only in chat.
