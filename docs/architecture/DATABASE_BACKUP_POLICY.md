# Rexora Database Backup & Retention Policy

## 1. Purpose & Scope

This policy governs the creation, encryption, storage, validation, and retention of all production database backups for Rexora to ensure business continuity, data protection, and regulatory compliance (GDPR, SOC 2 Type II).

---

## 2. Backup Schedules & Formats

| Backup Type | Frequency | Execution Window | Format | Destination |
| :--- | :--- | :--- | :--- | :--- |
| **Continuous WAL** | Continuous | Real-time streaming | PostgreSQL WAL | Supabase Managed Storage |
| **Daily Full Dump** | Every 24 hours | 02:00 UTC | Custom format (`pg_dump -Fc`) | Encrypted Cloud Storage Vault |
| **Weekly Snapshot** | Every Sunday | 03:00 UTC | Compressed tarball | Cross-region replicated bucket |
| **Pre-Deployment** | On-Demand | Immediately before DDL migration | Custom format | Staging & Production Artifacts |

---

## 3. Encryption & Access Controls

1. **At-Rest Encryption:** All database backup archives are encrypted using AES-256 before egress transmission.
2. **Key Isolation:** Backup encryption keys are managed independently of application secret keys using AWS KMS or HashiCorp Vault.
3. **Immutability (WORM):** Backup storage buckets enforce Object Lock (Write-Once-Read-Many) to prevent accidental deletion, overwriting, or ransomware tampering.
4. **Least Privilege:** Access to backup storage vaults is restricted strictly to designated DevSecOps release engineers and denied to standard application service accounts.

---

## 4. Retention Schedule & Lifecycle Rules

```mermaid
flowchart LR
    A["Daily Backup (Day 1..7)"] -->|Retain 7 Days| B["Weekly Backup (Week 1..4)"]
    B -->|Retain 30 Days| C["Monthly Archive (Month 1..12)"]
    C -->|Retain 1 Year| D["Secure Purge"]
```

- **Daily Backups:** Retained for 7 days.
- **Weekly Backups:** Retained for 30 days.
- **Monthly Backups:** Retained for 12 months.
- **Automated Lifecycle Expiration:** Backups exceeding their retention window are automatically pruned by cloud bucket lifecycle policies.
