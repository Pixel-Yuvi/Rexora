# Account Setup

## 1. Two kinds of "account"

It helps to keep these apart:

| Term | Meaning |
|---|---|
| **Your Rexora account** | Your email and password, used to sign in |
| **A workspace** | The shared space that holds content, channels and people |

You can belong to several workspaces. Your role can be different in each.

## 2. Create your Rexora account

1. Open `/login` and choose **Sign Up**.
2. Enter your email, a display name and a password.
3. Submit. If email confirmation is enabled on this deployment, open the message and confirm.

The demo does not create accounts. Sign-up needs a deployment with Supabase configured.

## 3. Sign in

![Sign-in screen](../assets/screenshots/login-desktop.webp)

| Method | Note |
|---|---|
| Email and password | Always available when configured |
| Google | Only if the deployment has Google credentials |
| GitHub | Only if the deployment has GitHub credentials |

A signed-in session is held in an HTTP-only cookie. It is not readable by page scripts.

## 4. Forgot password

Press **Forgot password** on the sign-in form and enter your email. The link arrives by email when email delivery is configured. If email is not configured, the operator must reset it for you.

## 5. Your profile

Open **Settings → Profile**.

| Field | What it affects |
|---|---|
| Display name | Shown to workspace members and on comments |
| Avatar | Shown in the member list and activity feed |
| Timezone | How dates and times are displayed to you |
| Theme | Dark, light, or follow the system |

Timezones matter. Scheduling uses a timezone, and a wrong one moves your posts by hours.

## 6. Workspaces

### Create one

1. Open the workspace switcher at the top left.
2. Choose **New workspace**.
3. Give it a name and a URL slug.

You become the **Owner** of a workspace you create.

### Join one

You need an invitation. See [Team collaboration](TEAM_COLLABORATION.md). The invitation is bound to your email address, so it cannot be used by someone else.

### Switch

Use the workspace switcher. Each workspace keeps its own content, channels and members.

## 7. Approval to enter

Some deployments require approval before a new member can see data. In that state you see a pending screen and nothing else. An owner or admin approves you, then the workspace appears.

## 8. Sign out

Use the menu at the top right. Signing out clears the session cookie. On a shared computer, always sign out.

## 9. Account safety

- Use a unique password, and a password manager.
- Never share a login. Invite the person instead.
- If a device is lost, ask the operator to revoke your sessions.
- Multi-factor authentication is not in the Rexora UI yet; enable it at the identity provider if it is available there.

## 10. Deleting your account

Full self-service deletion does not exist yet. Read [Account Deletion Policy](../../ACCOUNT_DELETION_POLICY.md) before you rely on it.
