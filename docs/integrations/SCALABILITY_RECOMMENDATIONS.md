# Rexora Production Scalability & Capacity Planning Guidelines

## 1. Architectural Scaling Dimensions

Rexora is architected across three decoupled scalability tiers:
1. **Frontend Tier (Netlify Edge CDN):** Globally distributed static assets with sub-50ms Time to First Byte (TTFB). Scalability is virtually unlimited.
2. **API Tier (Node.js Express / Netlify Serverless Functions):** Stateless request handlers auto-scaled across multi-region edge nodes.
3. **Database & Queue Tier (Supabase PostgreSQL):** Stateful relational store and durable job queue with connection pooling and read replicas.

---

## 2. Capacity Milestones & Scaling Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SCALING ROADMAP BY TIER                         │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Phase 1: Launch Capacity (0 – 10,000 Active Users):                   │
│  ├── Supabase Pro Tier (Compute: 2 vCPU, 8 GB RAM)                    │
│  ├── Connection Pool: Supavisor Transaction Pool (Pool size: 30)       │
│  ├── Background Workers: 2 container instances (5s tick interval)     │
│  └── Storage: Supabase Private S3 Bucket (100 GB cap)                  │
│                                                                        │
│  Phase 2: Growth Capacity (10,000 – 100,000 Active Users):             │
│  ├── Supabase Compute: 4 vCPU, 16 GB RAM + 1 Read Replica             │
│  ├── Separate Read/Write Traffic: Route analytics queries to Replica   │
│  ├── Redis Caching Tier: Upstash / Redis for sub-5ms leaderboard cache │
│  └── Background Workers: 6 horizontally scaled worker pods             │
│                                                                        │
│  Phase 3: Enterprise Scale (100,000+ Active Users):                    │
│  ├── Dedicated PostgreSQL Cluster with multi-region read replicas     │
│  ├── Event Streaming: Dedicated Apache Kafka / RabbitMQ publisher      │
│  └── Partitioning: Hash partition analytics_snapshots by workspace_id │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Recommended Operational Thresholds

| Metric | Normal Range | Alert Threshold | Remediation Action |
| :--- | :---: | :---: | :--- |
| **Database CPU Utilization** | $< 40\%$ | $> 75\%$ for 5 mins | Provision Supabase compute upgrade |
| **Database Disk IOPS** | $< 500\text{ IOPS}$ | $> 2,000\text{ IOPS}$ | Review query indexes; add read replica |
| **Worker Queue Lag** | $< 10\text{ seconds}$ | $> 60\text{ seconds}$ | Scale worker instances from 2 to 4 |
| **API Response Time ($P_{95}$)** | $< 50\text{ ms}$ | $> 200\text{ ms}$ | Inspect slow query logs in Supabase |
| **Error Rate (5xx)** | $0.00\%$ | $> 0.5\%$ | Trigger PagerDuty Sev-1 incident runbook |
