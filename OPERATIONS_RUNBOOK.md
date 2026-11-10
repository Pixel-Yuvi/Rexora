# Rexora Operations Runbook & Maintenance Procedures

## 1. Routine Operational Procedures

### 1.1 Restarting Background Publishing Daemons
When upgrading worker container nodes or deploying changes:
```bash
# Graceful shutdown (sends SIGTERM, awaits active in-flight jobs for 30s)
kill -15 $WORKER_PID

# Start background worker daemon
cd server && NODE_ENV=production node dist/scheduler/schedulerWorker.js &
```

### 1.2 Inspecting Stuck Jobs in the Dead Letter Queue (DLQ)
```sql
SELECT id, workspace_id, title, status, retry_count, last_error, updated_at
FROM posts
WHERE status = 'FAILED'
ORDER BY updated_at DESC
LIMIT 20;
```

### 1.3 Manually Re-Triggering a Stalled Post Dispatch
```bash
curl -X POST "https://app.rexora.io/api/v1/posts/{post_id}/publish-now" \
  -H "Authorization: Bearer $ADMIN_JWT" \
  -H "X-Workspace-ID: $WORKSPACE_ID"
```

---

## 2. Social Token Reconnection & Remediation

When a brand owner changes passwords or revokes permissions, the platform marks the account `NEEDS_RECONNECT`:
1. In-app notification delivered to Workspace Admin with direct link to `/accounts`.
2. Admin clicks **Reconnect Channel** which launches OAuth with fresh state nonce.
3. System verifies token validity via `connector.verifyToken()` and updates status to `active`.
4. Any queued posts for this platform transition from stalled back to `SCHEDULED`.

---

## 3. Instant Production Rollback Procedure

If a production deploy exhibits critical runtime regressions:
1. Navigate to Netlify Dashboard $\rightarrow$ **Deploys**.
2. Select previous known good release commit (e.g. `0a13300`).
3. Click **Publish Deploy** (Rollback executes globally within 2 seconds).
4. Verify edge CDN points to rollback commit:
   ```bash
   curl -I https://app.rexora.io
   ```
