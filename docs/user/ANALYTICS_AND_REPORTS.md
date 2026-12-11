# Analytics and Reports

![Analytics](../assets/screenshots/analytics-desktop.webp)

## 1. Read the label first

At the top of the analytics screen you may see a badge such as **SANDBOX TELEMETRY**. That badge means the numbers are sample data. In a workspace with connected accounts and a live database, the same screen shows real figures instead.

If the numbers are sample data, do not make decisions from them.

## 2. What the screen shows

| Block | Meaning |
|---|---|
| Net reach | Cumulative views or impressions over the selected window |
| Audience engagements | Likes, comments, saves and shares together |
| Average engagement rate | Engagements divided by impressions |
| Total publications | Published plus queued dispatches |
| Reach and impressions chart | Daily values across channels |
| Platform split | Reach against engagement per channel |
| Posting heatmap | When your audience was active |

## 3. Windows

| Window | Use it for |
|---|---|
| 7 days | Spotting a bad day |
| 30 days | Normal reporting |
| 90 days | Trends across a quarter |

## 4. Where the numbers come from

Each platform's analytics API, collected into `analytics_snapshots` and `analytics_metrics`. Every platform reports differently, so a "view" on one is not the same thing as a "view" on another. Rexora does not normalise them into a single truth; it shows what each platform reports.

## 5. Export

Press **Export CSV**. The file contains the rows currently on screen, not the whole history. The column names match the table headers.

## 6. Reports

Open **Reports** for saved report views. In the demo the report bodies are sample content. With a live database, a report reads from the same metrics as the analytics screen.

## 7. What the analytics engine does not do

- It does not estimate missing data.
- It does not compare against competitors.
- It does not forecast.
- It does not attribute conversions, because no conversion data is collected.

If a number is missing, you see a gap or an empty state, not a guess.

## 8. Why analytics can be empty

| Cause | What to do |
|---|---|
| No connected account | Connect a platform |
| Token expired | Reconnect the account |
| Platform returned nothing yet | Wait; some APIs lag by hours |
| The workspace is new | Nothing to report yet |

## 9. Turning numbers into decisions

Three questions that work with this data:

1. Which channel grew in the last 30 days, and by how much?
2. Which day of the week produced the best engagement rate?
3. Did the last five posts beat the previous five?

If the data cannot answer a question honestly, it is better to say "not enough data" than to guess.

## 10. Privacy

Analytics here are aggregate figures returned by the platform. Rexora does not build individual audience profiles and does not receive personal data about your followers.
