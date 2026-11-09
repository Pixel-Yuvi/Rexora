# REXORA — COMPLETE 30-SCREEN UX SPECIFICATIONS
## Comprehensive Screen-by-Screen UX Specifications, Data Contracts, Permissions, and State Behaviors

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## Screen 01: Login (`/auth/login`)
- **Purpose:** Secure entry point for returning users to authenticate into their Rexora account.
- **Primary User:** All registered users (Owners, Admins, Editors, Analysts, Viewers).
- **Main Content:** Universal Bull Logo header, email/password form, OAuth social buttons (Google, GitHub), "Remember me" checkbox, "Forgot password?" link, link to Registration.
- **Navigation Context:** Public unauthenticated shell; redirects authenticated users to their last active workspace.
- **Primary Action:** "Sign In" button (initiates credential verification).
- **Secondary Actions:** "Continue with Google", "Continue with GitHub", "Create an account".
- **Data Requirements:** Form inputs (`email`, `password`, `remember_me`), OAuth client IDs.
- **Permissions:** Public / Unauthenticated.
- **Loading State:** Button disables, text changes to "Signing in...", animated teal spinner ring appears.
- **Empty State:** Autofocus on Email input field; placeholders show formatting hints (`name@company.com`).
- **Success State:** Instant redirect to `/app/:workspaceSlug/overview` or path in `?redirect=` parameter.
- **Error State:** RFC 7807 red alert banner: *"Invalid email or password. Please try again."*; input borders turn `#DC2626`.
- **Responsive Behavior:** Split-screen (45% brand graphic left / 55% form right) on desktop (≥1024px); centered floating card (440px max) on tablet and mobile.

---

## Screen 02: Registration (`/auth/register`)
- **Purpose:** Onboarding gateway allowing new users to create an account and initiate workspace provisioning.
- **Primary User:** Prospective workspace owners or team members joining via public link.
- **Main Content:** Universal Bull Logo, full name input, work email input, password strength meter, terms acceptance checkbox, social OAuth options.
- **Navigation Context:** Public unauthenticated shell; accepts optional `?invite_token=` query param.
- **Primary Action:** "Create Account" button.
- **Secondary Actions:** Social sign-up (Google, GitHub), "Already have an account? Sign in".
- **Data Requirements:** Form inputs (`full_name`, `email`, `password`, `terms_accepted`).
- **Permissions:** Public / Unauthenticated.
- **Loading State:** Button disables with spinner: "Creating account..."; inputs become read-only.
- **Empty State:** Clean empty form fields with live validation hints below password field (8+ chars, 1 number, 1 special).
- **Success State:** Redirect to `/auth/verify` with message to check email for confirmation code.
- **Error State:** Alert banner showing specific error (e.g. *"Email already registered"*, *"Password does not meet complexity requirements"*).
- **Responsive Behavior:** Same layout adaptation as Screen 01 (split-screen on desktop, centered card on mobile).

---

## Screen 03: Password Recovery (`/auth/forgot-password`)
- **Purpose:** Self-service password reset flow for users who lost their credentials.
- **Primary User:** Any registered user locked out of their account.
- **Main Content:** Reset password explanation, email input field, captcha protection, "Back to sign in" link.
- **Navigation Context:** Public unauthenticated shell.
- **Primary Action:** "Send Reset Instructions" button.
- **Secondary Actions:** "Back to Sign In" link.
- **Data Requirements:** User email address.
- **Permissions:** Public / Unauthenticated.
- **Loading State:** Button disables with spinner: "Sending recovery link...".
- **Empty State:** Email input with autofocus and placeholder.
- **Success State:** Screen replaces form with green checkmark banner: *"Check your inbox. We've sent a password reset link to your email."* with 60s cooldown.
- **Error State:** Generic message to prevent email harvesting: *"If an account exists for this email, reset instructions have been sent."*
- **Responsive Behavior:** Centered 440px card across all screen sizes.

---

## Screen 04: Email Verification (`/auth/verify`)
- **Purpose:** Email confirmation screen validating ownership of the registered email address.
- **Primary User:** Newly registered users awaiting email activation.
- **Main Content:** Verification icon, email address notification text, 6-digit numeric OTP input or magic link verification status, "Resend email" action with timer.
- **Navigation Context:** Public shell, handles `?token=` and `?type=signup` query parameters.
- **Primary Action:** "Verify & Continue" button (or automatic verification on magic link click).
- **Secondary Actions:** "Resend verification email", "Use different email".
- **Data Requirements:** `token` (from URL or user entry), `email` address.
- **Permissions:** Authenticated session (email unverified).
- **Loading State:** Pulsing verification indicator while checking token validity.
- **Empty State:** 6 empty digit boxes with auto-advance focus.
- **Success State:** Animated green checkmark, brief pause, then automatic redirect to `/app/onboarding`.
- **Error State:** *"Invalid or expired verification code. Please request a new code."*
- **Responsive Behavior:** Centered 440px card with large touch-friendly OTP input fields on mobile.

---

## Screen 05: Workspace Onboarding (`/app/onboarding`)
- **Purpose:** Guided wizard enabling first-time users to create their initial agency or creator workspace.
- **Primary User:** Newly verified Workspace Owners.
- **Main Content:** 3-step progressive wizard: 1. Workspace Name & URL Slug, 2. Brand Logo & Timezone, 3. Connect Channels (or skip).
- **Navigation Context:** Standalone onboarding shell (no sidebar/header).
- **Primary Action:** "Continue" / "Complete Setup" button.
- **Secondary Actions:** "Skip channel connection for now", "Back to previous step".
- **Data Requirements:** Workspace name, slug, logo file, timezone string, selected channel types.
- **Permissions:** Authenticated user with 0 workspaces.
- **Loading State:** Stepper advances with smooth slide transition; "Setting up your workspace..." spinner on final submission.
- **Empty State:** Step 1 defaults to user's name: *"Sarah's Agency"* with slug `sarahs-agency`.
- **Success State:** Direct transition into `/app/:workspaceSlug/overview` with confetti celebration animation.
- **Error State:** Inline validation: *"Workspace slug already taken. Try another."*
- **Responsive Behavior:** 640px centered stepper card; on mobile, steps collapse into numeric progress indicator (`Step 2 of 3`).

---

## Screen 06: Overview (`/app/:workspaceSlug/overview`)
- **Purpose:** High-level command center displaying operational KPIs, queue status, and recent activity.
- **Primary User:** All workspace roles (content customized per role).
- **Main Content:** 4 Bento metric cards (Total Reach, Scheduled Posts, Approval Queue Count, Active Channels), Quick Action bar, Publishing mini-calendar, Recent Activity feed.
- **Navigation Context:** Primary landing view in AppShell; top navigation item in sidebar.
- **Primary Action:** "+ Create Post" quick action button in top header.
- **Secondary Actions:** "View Full Calendar", "Connect New Account", "Review Approvals".
- **Data Requirements:** Aggregated follower counts, post queue counters, upcoming 7-day scheduled posts, recent audit log events.
- **Permissions:** All workspace members (Viewers see read-only summaries; Owners/Admins see full metrics).
- **Loading State:** 4 shimmer skeleton bento cards, skeleton table for recent activity.
- **Empty State:** New workspace displays "Getting Started Checklist" with progress bar (0/3 complete).
- **Success State:** Real-time counter updates via Supabase WebSocket channels.
- **Error State:** Error banner at top of dashboard: *"Failed to load latest channel metrics. Click to refresh."*
- **Responsive Behavior:** 12-col Bento grid on desktop $\rightarrow$ 8-col on tablet $\rightarrow$ 1-col stacked cards on mobile.

---

## Screen 07: Analytics (`/app/:workspaceSlug/analytics`)
- **Purpose:** Deep telemetry cockpit providing cross-network audience reach, engagement benchmarks, and top content performance.
- **Primary User:** Social Media Analysts, Administrators, Workspace Owners.
- **Main Content:** Platform multi-selector filter, date range picker, Follower Growth Area Chart (Recharts), Engagement Sparklines, Platform Share Donut, Top Posts Leaderboard table.
- **Navigation Context:** Workspace cluster in sidebar (`/analytics`).
- **Primary Action:** "Export Report" button (PDF / CSV).
- **Secondary Actions:** Date range selector (7d, 30d, 90d, custom), channel toggle pills.
- **Data Requirements:** Daily metric snapshots (views, likes, shares, comments), post-level telemetry data.
- **Permissions:** Owner, Admin, Editor, Analyst. (Hidden from Viewer).
- **Loading State:** Shimmering chart canvas containers with animated opacity pulses.
- **Empty State:** *"No analytics data available for the selected period. Connect channels to begin gathering metrics."*
- **Success State:** Interactive charts with custom tooltip on hover showing exact numbers and % delta.
- **Error State:** Inline chart error box with "Retry Loading Telemetry" button.
- **Responsive Behavior:** Desktop renders side-by-side area and donut charts; mobile stacks charts vertically with horizontal scroll on data tables.

---

## Screen 08: Connected Accounts (`/app/:workspaceSlug/accounts`)
- **Purpose:** Centralized hub for managing social network OAuth connections and viewing channel health.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Grid of connected channel cards (YouTube, Instagram, Facebook), connection status badges (Active, Expiring Soon, Disconnected), follower counts, "+ Connect Channel" action card.
- **Navigation Context:** Social cluster in sidebar (`/accounts`).
- **Primary Action:** "+ Connect Social Account" button.
- **Secondary Actions:** "Reconnect Account", "Refresh Tokens", "View Account Details", "Disconnect Account".
- **Data Requirements:** Channel list, platform IDs, account handles, avatars, token status, last synced timestamps.
- **Permissions:** Owner, Admin (full edit); Editor, Analyst (view only); Viewer (hidden).
- **Loading State:** 3 skeleton channel cards with placeholder avatars.
- **Empty State:** Empty state graphic showing social icons and button: *"Connect your first account to unlock scheduling."*
- **Success State:** Green active pills `#20C878`, token valid indicators, follower numbers hydrated.
- **Error State:** Amber alert badge on cards with expired tokens: *"Token expired. Click Reconnect to restore publishing."*
- **Responsive Behavior:** 3-column card grid on desktop $\rightarrow$ 2-column on tablet $\rightarrow$ 1-column list on mobile.

---

## Screen 09: Account Details (`/app/:workspaceSlug/accounts/:accountId`)
- **Purpose:** Detailed management view for a single connected social channel.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Channel banner, profile picture, account handle, granted OAuth scopes list, token expiry countdown, assigned team members, recent published posts list.
- **Navigation Context:** Sub-view of Connected Accounts; breadcrumb: `Accounts > :accountName`.
- **Primary Action:** "Sync Channel Data" button.
- **Secondary Actions:** "Reconnect OAuth", "Manage Member Access", "Disconnect Channel".
- **Data Requirements:** Full channel profile, OAuth scope array, token issue date, permissions list, recent dispatches.
- **Permissions:** Owner, Admin (full edit); Editor, Analyst (view only).
- **Loading State:** Profile skeleton banner, loading badges for scopes.
- **Empty State:** N/A (valid `accountId` required).
- **Success State:** Displays real-time API sync indicator and exact token expiration date.
- **Error State:** Red connection error banner if API returns 401 Unauthorized during sync.
- **Responsive Behavior:** 2-column layout (profile left / activity right) on desktop $\rightarrow$ stacked 1-column on mobile.

---

## Screen 10: Content Studio (`/app/:workspaceSlug/studio`)
- **Purpose:** Unified multi-network post creation studio with AI hook generator, media dropzone, and live device simulator.
- **Primary User:** Content Editors, Administrators, Workspace Owners.
- **Main Content:** Target channel selector pills, multi-platform caption textarea, AI Hook Copilot assistant panel, media asset dropzone, real-time character counters, live device preview container.
- **Navigation Context:** Publishing cluster in sidebar (`/studio`).
- **Primary Action:** "Schedule Post" / "Submit for Approval" button.
- **Secondary Actions:** "Save Draft", "AI Hook Variations", "Attach Media", "Customize per Channel".
- **Data Requirements:** Connected channel list, user media assets, draft payload (if editing existing draft).
- **Permissions:** Owner, Admin, Editor. (Hidden from Analyst, Viewer).
- **Loading State:** Studio loads with saved draft auto-populated if `?draftId=` exists; subtle auto-save spinner.
- **Empty State:** Blank editor with helpful placeholder: *"What are you sharing with your audience today?"*.
- **Success State:** Toast notification: *"Draft saved"* or *"Post scheduled successfully"*.
- **Error State:** Red validation popovers if character limit exceeded or mandatory media missing.
- **Responsive Behavior:** 2-column split (composer 55% left / live preview 45% right) on desktop; tabbed view (Edit / Preview) on mobile.

---

## Screen 11: Post Editor (`/app/:workspaceSlug/studio/editor/:postId`)
- **Purpose:** Deep editing interface for customizing channel-specific variations of an existing post.
- **Primary User:** Content Editors and Administrators.
- **Main Content:** Channel tab selector (YouTube Shorts vs Instagram Reel vs Facebook Post), independent caption overrides, media cropping tool, custom thumbnail uploader, first comment scheduler.
- **Navigation Context:** Deep editor sub-route; breadcrumb: `Studio > Edit Post #postId`.
- **Primary Action:** "Save & Update Post" button.
- **Secondary Actions:** "Revert to Master Copy", "Open Simulator", "Discard Changes".
- **Data Requirements:** Full post record, channel-specific override records, media URLs.
- **Permissions:** Owner, Admin, Editor (author only if unapproved).
- **Loading State:** Full-page editor skeleton with pulsating tab buttons.
- **Empty State:** N/A (requires valid `postId`).
- **Success State:** Toast: *"Post variations saved successfully"*; updates live preview immediately.
- **Error State:** Modal dialog if post is currently locked by publishing engine: *"Cannot edit post: Currently publishing."*
- **Responsive Behavior:** Full-width container with vertical channel accordion on mobile viewports.

---

## Screen 12: Content Preview (`/app/:workspaceSlug/studio/preview/:postId`)
- **Purpose:** Full-fidelity device simulator rendering exact native appearances across YouTube, Instagram, and Facebook.
- **Primary User:** Content Editors, Reviewers, Client Guests.
- **Main Content:** Realistic smartphone mockup (iPhone frame) with native platform UI chrome (handles, avatars, sound icons, like buttons, caption truncation).
- **Navigation Context:** Sub-view of Studio or modal view from Calendar/Queue.
- **Primary Action:** "Approve Preview" (if reviewer) or "Back to Editor".
- **Secondary Actions:** Platform toggle (YouTube / Instagram / Facebook), Device toggle (Mobile / Desktop).
- **Data Requirements:** Post text, media URLs, channel avatars, simulated engagement counts.
- **Permissions:** All workspace roles.
- **Loading State:** Wireframe phone silhouette with spinning teal loader.
- **Empty State:** Phone shows placeholder graphic: *"Select a post to preview."*
- **Success State:** Interactive mockup allows clicking "more" to test caption truncation behavior.
- **Error State:** *"Unable to render preview for this media type."*
- **Responsive Behavior:** Centered mockup scaled to fit viewport height with zoom controls.

---

## Screen 13: Content Calendar (`/app/:workspaceSlug/calendar`)
- **Purpose:** Interactive visual grid displaying scheduled, draft, and published content across time.
- **Primary User:** All workspace roles.
- **Main Content:** Month / Week / Day view toggles, channel filter dropdown, calendar date cells with colored post pills, unassigned draft drawer sidebar.
- **Navigation Context:** Publishing cluster in sidebar (`/calendar`).
- **Primary Action:** Click any empty date cell to create a post for that timestamp.
- **Secondary Actions:** Drag-and-drop posts between date cells, filter by platform, switch month/week.
- **Data Requirements:** Scheduled posts array with timestamps, status codes, channel platform icons.
- **Permissions:** All roles (Viewers have drag-and-drop disabled).
- **Loading State:** Calendar grid skeleton with shimmering date headers.
- **Empty State:** Calendar displays empty date cells with prompt: *"No posts scheduled this month. Click a date to add one."*
- **Success State:** Smooth drag-and-drop animations with instant visual snap to target date slot.
- **Error State:** Toast alert if moving post fails collision check or API returns scheduling conflict.
- **Responsive Behavior:** Full 7-column month grid on desktop $\rightarrow$ 3-day view on tablet $\rightarrow$ chronological vertical Agenda list on mobile.

---

## Screen 14: Scheduled Post Details (`/app/:workspaceSlug/scheduled/:postId`)
- **Purpose:** Detailed inspection view for an individual scheduled post awaiting automated dispatch.
- **Primary User:** All workspace roles.
- **Main Content:** Target channels, scheduled UTC/local timestamp, countdown timer, media preview, caption, approval history timeline, audit trail.
- **Navigation Context:** Opens inside 32% Contextual Slide-Over Drawer (`?drawer=post-14`) or full page.
- **Primary Action:** "Edit Scheduled Post" button.
- **Secondary Actions:** "Reschedule Post", "Publish Now (Bypass Queue)", "Cancel Schedule (Move to Drafts)", "Delete".
- **Data Requirements:** Full post entity, channel metadata, scheduled job ID, approval sign-off details.
- **Permissions:** Owner, Admin, Editor (view/edit); Viewer, Analyst (view only).
- **Loading State:** Drawer slide-over animation with shimmering content blocks.
- **Empty State:** N/A (valid `postId` required).
- **Success State:** Live countdown updates every second (*"Publishes in 2h 14m"*).
- **Error State:** Banner if scheduled time is in the past: *"Scheduled time has passed without dispatch. Check Failed Posts."*
- **Responsive Behavior:** 32% desktop drawer $\rightarrow$ 50% tablet drawer $\rightarrow$ 90vh bottom-sheet modal on mobile.

---

## Screen 15: Draft Management (`/app/:workspaceSlug/drafts`)
- **Purpose:** Centralized staging table for managing in-progress and unassigned content ideas.
- **Primary User:** Content Editors and Administrators.
- **Main Content:** Search bar, author filter, sort dropdown (Last Modified, Created), data table/grid of drafts with thumbnails, author avatars, and completion scores.
- **Navigation Context:** Publishing cluster in sidebar (`/drafts`).
- **Primary Action:** "+ Create New Draft" button.
- **Secondary Actions:** "Delete Draft", "Duplicate Draft", "Submit for Approval", "Open in Editor".
- **Data Requirements:** Array of posts with `status = 'draft'`, author profiles, last modified dates.
- **Permissions:** Owner, Admin, Editor. (Hidden from Viewer).
- **Loading State:** Table skeleton rows with placeholder thumbnail boxes.
- **Empty State:** Friendly empty graphic: *"No drafts found. Start writing your next viral post!"* with "+ Create Draft" button.
- **Success State:** Checkbox multi-select enables bulk delete or bulk submission.
- **Error State:** Red toast if draft deletion fails.
- **Responsive Behavior:** Dense data table on desktop $\rightarrow$ card list with swipe actions on mobile.

---

## Screen 16: Approval Queue (`/app/:workspaceSlug/approvals`)
- **Purpose:** Governance and review gateway where administrators and client stakeholders review and approve submitted posts.
- **Primary User:** Workspace Owners, Administrators, and Client Viewers.
- **Main Content:** Filter tabs (Pending My Review, All Pending, Approved, Rejected), queue cards with post preview, author info, submission timestamp, and quick-action buttons.
- **Navigation Context:** Publishing cluster in sidebar (`/approvals`); badge shows pending count (`16`).
- **Primary Action:** "Approve Post" button (green `#14B88A`).
- **Secondary Actions:** "Request Changes (Reject)", "Add Comment", "Open Full Preview".
- **Data Requirements:** Posts with `status = 'pending_approval'`, review assignments, comment counts.
- **Permissions:** Owner, Admin, Viewer (approval rights); Editor (view own submissions only).
- **Loading State:** Shimmering approval card list.
- **Empty State:** Celebration graphic with green checkmark: *"All caught up! Zero posts pending review."*
- **Success State:** 1-click approval smoothly animates approved card out of the queue with green glow.
- **Error State:** Rejection requires non-empty feedback string before submission can complete.
- **Responsive Behavior:** Desktop renders card grid with right-hand review drawer; mobile renders full-width cards with sticky bottom action buttons.

---

## Screen 17: Media Library (`/app/:workspaceSlug/media`)
- **Purpose:** Digital Asset Management (DAM) vault for uploading, organizing, and reusing images and videos across campaigns.
- **Primary User:** All workspace roles.
- **Main Content:** Folder tree navigation sidebar, search bar, file type filter (All, Images, Videos), storage meter bar, asset grid with thumbnail previews, multi-select toolbar.
- **Navigation Context:** Assets cluster in sidebar (`/media`).
- **Primary Action:** "+ Upload Media" button (opens drag-and-drop modal).
- **Secondary Actions:** "+ New Folder", "Bulk Delete", "Move to Folder", "Download Asset".
- **Data Requirements:** Media asset records (URL, thumbnail, dimensions, size, MIME type, folder_id).
- **Permissions:** Owner, Admin, Editor (upload/delete); Analyst, Viewer (view/download only).
- **Loading State:** Grid of pulsating gray thumbnail placeholders.
- **Empty State:** Dropzone invitation: *"Your media vault is empty. Drag and drop images or videos to begin."*
- **Success State:** Upload progress ring transitions to green checkmark upon cloud storage completion.
- **Error State:** Toast warning if file exceeds size limit (e.g. *"Video exceeds 100MB limit"*).
- **Responsive Behavior:** 4-col thumbnail grid on desktop $\rightarrow$ 3-col on tablet $\rightarrow$ 2-col on mobile.

---

## Screen 18: Media Details (`/app/:workspaceSlug/media/:mediaId`)
- **Purpose:** Deep inspector displaying high-resolution asset preview, metadata, and post usage history.
- **Primary User:** All workspace roles.
- **Main Content:** High-res image/video player, file name, dimensions (e.g. `1080x1920`), file size (`24.2 MB`), upload date, uploader avatar, list of posts utilizing this asset.
- **Navigation Context:** Opens inside Contextual Drawer (`?drawer=media-18`) or standalone view.
- **Primary Action:** "Use in New Post" button (launches Content Studio with asset attached).
- **Secondary Actions:** "Download Original", "Rename File", "Replace Asset", "Delete Asset".
- **Data Requirements:** Media record, linked posts array, CDN signed URL.
- **Permissions:** Owner, Admin, Editor (full edit/delete); Analyst, Viewer (view/download).
- **Loading State:** Spinner over media player container while high-res asset streams.
- **Empty State:** N/A (valid `mediaId` required).
- **Success State:** Video plays smoothly with custom audio and loop controls.
- **Error State:** *"Asset could not be loaded from storage. It may have been deleted."*
- **Responsive Behavior:** Desktop drawer $\rightarrow$ full-screen modal on mobile.

---

## Screen 19: Team Management (`/app/:workspaceSlug/team`)
- **Purpose:** Member directory and role administration interface for managing workspace collaborators.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Member directory table (Avatar, Full Name, Email, Assigned Role dropdown, 2FA status, Last Active stamp, Actions menu), seat usage indicator.
- **Navigation Context:** Collaboration cluster in sidebar (`/team`).
- **Primary Action:** "+ Invite Team Member" button.
- **Secondary Actions:** "Change Role", "Remove Member", "Resend Invite", "Filter by Role".
- **Data Requirements:** Workspace members list, role enums, user profiles, seat quotas.
- **Permissions:** Owner, Admin (full edit); Editor, Analyst, Viewer (hidden or read-only directory).
- **Loading State:** Shimmering table rows with circular avatar placeholders.
- **Empty State:** N/A (workspace always has at least 1 member: the Owner).
- **Success State:** Instant optimistic update of role badge when changed in dropdown.
- **Error State:** Confirmation modal rejects action if Owner attempts to remove themselves.
- **Responsive Behavior:** Full table on desktop $\rightarrow$ compact user cards with role badge on mobile.

---

## Screen 20: Invitation Management (`/app/:workspaceSlug/team/invites`)
- **Purpose:** Control panel for tracking, revoking, and resending outstanding workspace invitations.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Pending invitations table (Invitee Email, Invited Role, Sent Date, Expiration Countdown, Status badge), "Invite Member" quick input.
- **Navigation Context:** Sub-view of Team Management; tab in Team view.
- **Primary Action:** "+ Send New Invite" button.
- **Secondary Actions:** "Revoke Invitation", "Resend Invitation Email", "Copy Invite Link".
- **Data Requirements:** Invitations array (`email`, `role`, `token`, `expires_at`, `status`).
- **Permissions:** Owner, Admin only.
- **Loading State:** Table skeleton with pulsing action buttons.
- **Empty State:** Clean banner: *"No pending invitations. All invited members have joined."*
- **Success State:** Copy link action displays checkmark and toast: *"Invitation link copied to clipboard"*.
- **Error State:** Toast error if inviting an email that is already a member.
- **Responsive Behavior:** Responsive table reflows to vertical card layout on mobile.

---

## Screen 21: Team Chat (`/app/:workspaceSlug/chat`)
- **Purpose:** Real-time messaging and operational coordination cockpit for workspace team members.
- **Primary User:** Owners, Admins, Editors, Analysts.
- **Main Content:** Channel navigation sidebar (`#general`, `#campaign-q4`, `#client-approvals`), real-time message stream, rich text message composer, emoji picker, attachment button.
- **Navigation Context:** Collaboration cluster in sidebar (`/chat`).
- **Primary Action:** "Send Message" (Enter key or submit button).
- **Secondary Actions:** "Create New Channel", "Attach Media Asset", "Mention Team Member (@)", "React with Emoji".
- **Data Requirements:** Channel list, message history, active presence list, unread counters.
- **Permissions:** Owner, Admin, Editor, Analyst. (Viewer restricted).
- **Loading State:** Skeleton chat bubbles with alternating left/right alignment.
- **Empty State:** Channel greeting: *"Welcome to #channel-name! This is the start of the conversation."*
- **Success State:** Real-time message delivery with subtle checkmark indicator; typing indicators.
- **Error State:** Failed messages show red exclamation icon with "Click to retry" prompt.
- **Responsive Behavior:** 2-column layout (channels left / chat right) on desktop $\rightarrow$ channels drawer with back arrow on mobile.

---

## Screen 22: Channel Details (`/app/:workspaceSlug/chat/:channelId`)
- **Purpose:** Configuration and participant management view for an individual chat channel.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Channel name, description, privacy toggle (Public to Workspace vs Private), member list, pinned messages, shared files repository.
- **Navigation Context:** Contextual Drawer from Chat (`?drawer=channel-info`).
- **Primary Action:** "Add Members to Channel" button.
- **Secondary Actions:** "Pin Message", "Mute Notifications", "Leave Channel", "Archive Channel".
- **Data Requirements:** Channel record, member IDs, pinned message objects, shared media URLs.
- **Permissions:** Owner, Admin (manage); channel members (view/participate).
- **Loading State:** Drawer skeleton with member avatars.
- **Empty State:** *"No shared files in this channel yet."*
- **Success State:** Toast confirmation on member addition.
- **Error State:** Warning dialog prevents archiving the default `#general` channel.
- **Responsive Behavior:** 32% desktop slide-over drawer $\rightarrow$ full modal on mobile.

---

## Screen 23: Tasks (`/app/:workspaceSlug/tasks`)
- **Purpose:** Editorial task tracking board assigning copy, video editing, and review duties to team members.
- **Primary User:** Content Editors, Administrators, Workspace Owners.
- **Main Content:** Kanban board / List view toggle (To Do, In Progress, Ready for Review, Completed), task cards with linked post thumbnails, assignee avatars, due dates.
- **Navigation Context:** Collaboration cluster in sidebar (`/tasks`).
- **Primary Action:** "+ Add New Task" button.
- **Secondary Actions:** Drag task across columns, filter by assignee, link to post draft.
- **Data Requirements:** Task objects, linked `postId`, assignee user profile, due date timestamps.
- **Permissions:** Owner, Admin, Editor, Analyst.
- **Loading State:** 4 Kanban column skeletons with placeholder card blocks.
- **Empty State:** Empty column shows dashed drop target: *"No tasks in this column."*
- **Success State:** Drag-and-drop reordering with optimistic column state update.
- **Error State:** Red toast if task status update fails to persist to database.
- **Responsive Behavior:** Multi-column Kanban on desktop $\rightarrow$ tabbed single-column or vertical list on mobile.

---

## Screen 24: Notifications (`/app/:workspaceSlug/notifications`)
- **Purpose:** Centralized notification inbox aggregating approval alerts, mentions, dispatches, and system updates.
- **Primary User:** All workspace roles.
- **Main Content:** Category tabs (All, Unread, Approvals, Mentions, System), notification items with actor avatars, timestamp, entity links, "Mark as Read" toggles.
- **Navigation Context:** Top header bell icon or Management cluster in sidebar (`/notifications`).
- **Primary Action:** "Mark All as Read" button.
- **Secondary Actions:** "Filter by Type", "Clear Read Notifications", click notification to navigate to target entity.
- **Data Requirements:** Notifications array (`title`, `body`, `type`, `is_read`, `target_url`, `created_at`).
- **Permissions:** All authenticated users (scoped to user's notifications).
- **Loading State:** List skeleton with shimmering circular badges.
- **Empty State:** Calming empty state graphic: *"You're all caught up! No notifications right now."*
- **Success State:** Unread dot disappears immediately upon clicking or reading.
- **Error State:** Toast error if bulk update fails.
- **Responsive Behavior:** Full-width list view across all viewports.

---

## Screen 25: Activity Log (`/app/:workspaceSlug/activity`)
- **Purpose:** Immutable compliance audit log tracking all operational actions within the workspace.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** Chronological audit timeline, event type filter, actor filter, date range picker, event entries with actor name, action verb, target object, IP address, and Diff drawer trigger.
- **Navigation Context:** Collaboration cluster in sidebar (`/activity`).
- **Primary Action:** "Export Audit Log (CSV)" button.
- **Secondary Actions:** "Filter by Actor", "Filter by Event Type", click entry to inspect exact JSON change diff.
- **Data Requirements:** Audit log records (`actor_id`, `event_type`, `entity_id`, `diff_json`, `ip_address`, `timestamp`).
- **Permissions:** Owner, Admin only.
- **Loading State:** Timeline skeleton with vertical connecting line.
- **Empty State:** *"No activity recorded for the selected filter."*
- **Success State:** Clicking an entry opens the Audit Diff Drawer showing colored before/after JSON.
- **Error State:** Inline error banner if query times out.
- **Responsive Behavior:** Desktop renders full metadata columns; mobile renders simplified sentence view (*"Sarah published Reel #42 2 hours ago"*).

---

## Screen 26: Reports (`/app/:workspaceSlug/reports`)
- **Purpose:** Client reporting center for generating, scheduling, and downloading branded PDF and CSV performance summaries.
- **Primary User:** Social Media Analysts, Administrators, Workspace Owners, Viewers.
- **Main Content:** Saved report templates, automated recurring report schedules (Weekly, Monthly), recent report exports list with direct download links.
- **Navigation Context:** Management cluster in sidebar (`/reports`).
- **Primary Action:** "+ Generate New Report" button (opens configuration modal).
- **Secondary Actions:** "Download PDF", "Download CSV", "Edit Schedule", "Delete Report".
- **Data Requirements:** Report templates, scheduled reporting jobs, generated file URLs.
- **Permissions:** Owner, Admin, Analyst (create/edit); Viewer (download/view only).
- **Loading State:** Report card skeletons with placeholder download buttons.
- **Empty State:** Graphic showing report preview: *"No reports generated yet. Create your first branded PDF report."*
- **Success State:** System generates PDF and triggers immediate browser download with progress bar.
- **Error State:** Error toast if date range contains zero metric data points.
- **Responsive Behavior:** 2-column card grid on desktop $\rightarrow$ 1-column list on mobile.

---

## Screen 27: Workspace Settings (`/app/:workspaceSlug/settings`)
- **Purpose:** Master configuration panel for workspace branding, operational timezones, approval policies, and billing.
- **Primary User:** Workspace Owners (all tabs) and Administrators (operational tabs).
- **Main Content:** Tabbed configuration interface: General Settings, Brand Customization (logo, colors), Approval Rules (mandatory toggle), Timezone & Regional, Billing & Subscription.
- **Navigation Context:** Management cluster in sidebar (`/settings`).
- **Primary Action:** "Save Settings Changes" button.
- **Secondary Actions:** "Upload Workspace Logo", "Upgrade Plan", "Transfer Ownership", "Delete Workspace".
- **Data Requirements:** Workspace record, subscription tier, billing status, approval settings flags.
- **Permissions:** Owner (unrestricted); Admin (General, Branding, Approvals only); Editor, Analyst, Viewer (hidden).
- **Loading State:** Form skeletons with tab bar.
- **Empty State:** Form inputs prefilled with current active database values.
- **Success State:** Toast banner: *"Workspace settings updated successfully"*.
- **Error State:** Inline validation errors or destructive action modal with confirmation typing requirement (*"Type 'DELETE' to confirm"*).
- **Responsive Behavior:** Left vertical tab navigation on desktop $\rightarrow$ horizontal scrolling pill tabs on mobile.

---

## Screen 28: User Profile (`/settings/profile`)
- **Purpose:** Personal user account management applicable across all workspaces.
- **Primary User:** All authenticated users.
- **Main Content:** Avatar uploader, full name input, email address display, job title, interface theme selector (System, Sovereign Dark, Independent Light), language preference.
- **Navigation Context:** Header avatar dropdown $\rightarrow$ Profile Settings (`/settings/profile`).
- **Primary Action:** "Update Profile" button.
- **Secondary Actions:** "Change Avatar", "Select Theme", "Cancel Changes".
- **Data Requirements:** User auth record, user profile record.
- **Permissions:** All authenticated users (scoped to own account).
- **Loading State:** Profile form skeleton with circular avatar loader.
- **Empty State:** Prefilled with current session data.
- **Success State:** Toast: *"Profile updated"*; header avatar and name refresh immediately.
- **Error State:** Red alert if uploaded image exceeds 5MB or has unsupported format.
- **Responsive Behavior:** Centered 680px form container across all viewports.

---

## Screen 29: Security Settings (`/settings/security`)
- **Purpose:** Security control panel for managing password changes, Two-Factor Authentication (2FA), and active sessions.
- **Primary User:** All authenticated users.
- **Main Content:** Change Password form (Current Password, New Password, Confirm New Password), Two-Factor Authentication (TOTP QR code generator, backup codes), Active Login Sessions table with "Log out other sessions" action.
- **Navigation Context:** Header avatar dropdown $\rightarrow$ Security Settings (`/settings/security`).
- **Primary Action:** "Update Password" / "Enable 2FA" button.
- **Secondary Actions:** "Revoke Session", "Download Backup Codes", "Disable 2FA".
- **Data Requirements:** Password validation endpoints, 2FA TOTP secrets, session metadata array (browser, IP, last active).
- **Permissions:** All authenticated users.
- **Loading State:** Shimmering security status badges.
- **Empty State:** 2FA status shows "Disabled" with prompt to configure.
- **Success State:** Modal displays 10 one-time emergency backup codes with "Copy All" and "Download" buttons.
- **Error State:** *"Current password incorrect. Please try again."*
- **Responsive Behavior:** Vertical stacked security cards (Password $\rightarrow$ 2FA $\rightarrow$ Sessions) across all screen sizes.

---

## Screen 30: Integration Settings (`/app/:workspaceSlug/settings/integrations`)
- **Purpose:** Configuration dashboard for external webhook endpoints, notification bots, and agency automation tools.
- **Primary User:** Workspace Owners and Administrators.
- **Main Content:** External integrations list: Slack Webhook connector, Discord Bot, Zapier API Keys, Custom Webhook Endpoints table with test payload buttons.
- **Navigation Context:** Sub-view of Workspace Settings (`/settings/integrations`).
- **Primary Action:** "+ Add Webhook Endpoint" button.
- **Secondary Actions:** "Send Test Payload", "Regenerate API Key", "Toggle Webhook Active/Inactive", "Delete Webhook".
- **Data Requirements:** Webhook subscription records (URL, subscribed events array, secret key, status).
- **Permissions:** Owner and Administrator only.
- **Loading State:** Integration card skeletons with toggle switches.
- **Empty State:** Integration cards show "Not Configured" with setup buttons.
- **Success State:** "Send Test" action shows live status badge: `200 OK (142ms)` with green pulse.
- **Error State:** Red badge: `500 Server Error (Failed to deliver payload)` with error log popup.
- **Responsive Behavior:** 2-column integration grid on desktop $\rightarrow$ 1-column on mobile.
