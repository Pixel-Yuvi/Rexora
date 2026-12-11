# Rexora Database Disaster Recovery & Continuity Plan

## 1. Objectives & Service Level Agreements (SLAs)

The **Rexora Database Recovery Plan** outlines the technical procedures required to restore data integrity and resume operational service in the event of hardware failures, datacenter outages, accidental data corruption, or catastrophic data loss.

### Core Recovery Metrics
- **Recovery Point Objective (RPO):** $< 5\text{ minutes}$ (Maximum tolerable data loss interval).
- **Recovery Time Objective (RTO):** $< 30\text{ minutes}$ (Maximum tolerable downtime until application restoration).
- **Critical Data Assets:** Customer brand accounts, scheduled post queue, media metadata, OAuth token records, activity audit trails.

---

## 2. Backup Mechanisms & Storage Architecture

Rexora employs a dual-tiered backup strategy:

```
┌────────────────────────────────────────────────────────┐
│                   SUPABASE POSTGRESQL                  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Tier 1: Continuous WAL Archiving (PITR):             │
│  ├── Continuous Write-Ahead Log (WAL) streaming        │
│  ├── Sub-second recovery granularity                   │
│  └── 7-day rolling retention window                    │
│                                                        │
│  Tier 2: Daily Full Logical Snapshots (pg_dump):      │
│  ├── Automated cron execution at 02:00 UTC             │
│  ├── AES-256 encrypted tarball exports                 │
│  ├── Replicated to offsite AWS S3 / Cloudflare R2      │
│  └── 30-day retention schedule                         │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## 3. Step-by-Step Restoration Runbook

### Scenario A: Point-in-Time Recovery (PITR) via Supabase Dashboard / CLI
*Used for recovering from operator error (e.g. accidental `DELETE FROM posts`) or software bug occurring at time $T$.*

1. **Halt Incoming Writes:**
   - Put the API into maintenance mode via Netlify environment flag `MAINTENANCE_MODE=true`.
   - Pause background publishing daemons (`STOP_WORKERS=true`).
2. **Identify Target Timestamp:**
   - Check `activity_logs` or audit records for the exact second $T_{\text{error}} - 1\text{ second}$.
3. **Execute Point-in-Time Restore:**
   ```bash
   # Using Supabase CLI or management API
   supabase db restore --target-time "2026-11-10T08:45:00Z"
   ```
4. **Verify Table Integrity:**
   - Run verification queries on `workspaces`, `posts`, and `encrypted_social_tokens`.
5. **Re-Enable Services:**
   - Clear `MAINTENANCE_MODE` and restart workers.

---

### Scenario B: Full Disaster Recovery from Logical Dump (`pg_dump` / `pg_restore`)
*Used in the event of complete cloud region outage.*

1. **Provision Target PostgreSQL Instance:**
   - Spin up a secondary Supabase project or managed PostgreSQL 16 cluster in an alternative region (e.g. AWS `eu-west-1` or `ap-south-1`).
2. **Fetch Latest Encrypted Backup:**
   ```bash
   aws s3 cp s3://rexora-backups-vault/2026-11-10_0200_backup.dump.enc ./
   openssl enc -d -aes-256-cbc -in 2026-11-10_0200_backup.dump.enc -out backup.dump -pass file:/etc/backup-key.secret
   ```
3. **Execute Logical Restore:**
   ```bash
   pg_restore --clean --if-exists --no-owner --no-privileges -d "$TARGET_DATABASE_URL" backup.dump
   ```
4. **Run Migration Verifications:**
   - Execute all migrations in `supabase/migrations/` to guarantee schema currency.
5. **Update Netlify Connection Strings:**
   - Update `DATABASE_URL` and `SUPABASE_URL` in Netlify production environment variables and trigger an immediate redeploy.

---

## 4. Disaster Recovery Testing Cadence

- **Automated Verification:** Staging database executes automated restoration tests weekly using previous day's logical backup.
- **Failover Drill:** Bi-annual simulated disaster drill verifying RTO $< 30$ minutes and zero loss of scheduled posts.
