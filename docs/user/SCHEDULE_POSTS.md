# Schedule Posts

![Calendar](../assets/screenshots/calendar-desktop.webp)

## 1. Where scheduling happens

Two screens work together:

| Screen | Role |
|---|---|
| **Calendar** | See the week or month, and move a post to a date |
| **Posts** | See the list, filter by status, and open a post |

## 2. Schedule an approved post

1. Open a post with the status `APPROVED`.
2. Choose a date and time.
3. Confirm the timezone.
4. Save.

The post moves to `SCHEDULED` and a row is written to `publishing_jobs`.

## 3. How the queue works

```mermaid
flowchart LR
  S["SCHEDULED"] --> W["Worker claims the job<br/>FOR UPDATE SKIP LOCKED"]
  W --> P["Publishing"]
  P -->|"provider confirms"| OK["PUBLISHED"]
  P -->|"provider error"| F["FAILED + provider message"]
  F -->|"retry"| S
```

The worker claims a job so that two workers never take the same one. If a worker dies mid-job, its lease expires and the job becomes available again.

## 4. Timezones

The time you pick is shown in your profile timezone. The queue stores an absolute timestamp. If a post appears at the wrong hour, check the profile timezone first.

## 5. Reschedule

Open a scheduled post, change the time, save. A post already in `PUBLISHING` cannot be moved; cancel it and create a new schedule.

## 6. Cancel

Set the status to `CANCELLED`. The job is skipped even if the worker already claimed it, because the service rechecks status before calling the provider.

## 7. What happens when a post fails

| Cause | What you see |
|---|---|
| Token expired | "Token refresh failed" and the account is marked for reconnection |
| Media still processing at the platform | The provider's own message |
| Rate limit | "Rate limited", and the job is requeued with backoff |
| Permission withdrawn | "Permission denied" and the account needs reconnecting |

The post keeps the message. It is never marked `PUBLISHED` unless the provider confirmed it.

## 8. Best posting times

The analytics screen shows a heatmap of when your audience was active, when real data exists. In the demo the heatmap is labelled sandbox data. Do not treat sample values as advice.

## 9. Limits

- One post per platform target. Several platforms on one post create several targets.
- A failed target does not cancel the others.
- A cancelled post cannot be resumed; duplicate it instead.

## 10. Before you schedule

- [ ] The post is approved
- [ ] The channel still shows a healthy token
- [ ] Media matches the channel ratio
- [ ] The time is in the intended timezone
- [ ] Someone is available to check the result

The last one matters most. Scheduled publishing runs without a human in the loop.
