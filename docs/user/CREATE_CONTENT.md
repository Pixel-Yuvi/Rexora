# Create Content

![Content Studio](../assets/screenshots/studio-desktop.webp)

## 1. Open the studio

Sidebar → **Content Studio**. The screen has three parts:

| Area | What it is for |
|---|---|
| Left | Channel selection and per-channel caption overrides |
| Middle | The main composer: caption, media, hashtags |
| Right | A live phone preview for the selected channel |

## 2. Write a post

1. Type the caption in the composer.
2. Attach media if the channel needs it.
3. Select one or more channels.
4. Check the preview for each channel.

## 3. Adapt per channel

Every channel has its own override. Use it when a caption must change:

- Instagram: hashtags at the end.
- YouTube Shorts: a short hook, a title under 100 characters.
- Facebook: a longer, conversational tone.

The base caption is used wherever you do not write an override.

## 4. Media rules

| Item | Limit |
|---|---|
| Video formats | MP4, MOV, WebM, M4V |
| Size | 500 MB per clip in the clipper |
| Image formats | JPG, PNG, WebP |
| Ratio | Match the channel: 9:16 for Reels and Shorts, 1:1 or 4:5 for feed |

## 5. Save as a draft

Press **Save**. The post is stored with the status `DRAFT`. It is visible in **Posts** and on the **Calendar**, but nothing is published.

## 6. Send for approval

If your workspace uses approvals, submit the draft. It moves to `PENDING_APPROVAL`. An owner or admin can approve it or ask for changes. See [Approval workflow](APPROVAL_WORKFLOW.md).

## 7. Use the asset library

Open **Media Library** to pick something already uploaded. Assets are organised in folders. Selecting one in the studio attaches it.

## 8. Bring in a clip from the studio

1. Clip a video in **Creative Studio**.
2. Save the export to the Media Library.
3. Return to **Content Studio** and attach it.

## 9. AI help

If the deployment has a model configured, the assistant can suggest a hook or a caption. It is optional. With no provider, Rexora uses local rules and no network call. It never invents statistics about your audience.

## 10. Common mistakes

| Mistake | Result |
|---|---|
| Sending a post with no channel | Nothing to publish; the composer warns you |
| Using a landscape video for a Reel | The platform crops or rejects it |
| Relying on the base caption for every channel | The text may exceed a channel limit |
| Saving without a role above viewer | `403`; viewers cannot create content |

## 11. What happens after saving

| Status | Meaning |
|---|---|
| `DRAFT` | Saved, not reviewed |
| `PENDING_APPROVAL` | Waiting for an approver |
| `APPROVED` | Ready to schedule |
| `SCHEDULED` | In the queue for a time |
| `PUBLISHED` | Confirmed by the platform |
| `FAILED` | The platform rejected it; read the message |
