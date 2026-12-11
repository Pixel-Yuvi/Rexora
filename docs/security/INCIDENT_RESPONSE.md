# Rexora Incident Response & Production Escalation Standard

## 1. Severity Levels & SLA Response Times

| Severity | Definition | Business Impact | SLA Response | SLA Resolution |
| :---: | :--- | :--- | :---: | :---: |
| **SEV-1 (Critical)** | Core publishing queue stalled, complete API outage, or security breach. | Brand dispatches failing across all customers; data compromise risk. | $< 15\text{ minutes}$ | $< 2\text{ hours}$ |
| **SEV-2 (High)** | Single social platform connector failing (e.g. Meta rate limit or YouTube 500s). | Dispatches to one platform blocked; other networks healthy. | $< 30\text{ minutes}$ | $< 6\text{ hours}$ |
| **SEV-3 (Medium)** | Non-critical functionality degraded (e.g. analytics sync delayed or chat slow). | Creators can publish; reporting data lagging. | $< 2\text{ hours}$ | $< 24\text{ hours}$ |
| **SEV-4 (Low)** | Minor UI cosmetic glitch or non-blocking documentation issue. | No loss of service or operational impact. | $< 8\text{ hours}$ | Next release |

---

## 2. Five-Phase Incident Lifecycle

```mermaid
flowchart LR
    A["Phase 1: Detection"] --> B["Phase 2: Triage & Assign"]
    B --> C["Phase 3: Containment"]
    C --> D["Phase 4: Eradication & Recovery"]
    D --> E["Phase 5: Blameless Post-Mortem"]
```

### Phase 1: Detection & Alerting
- Triggered automatically via Netlify error spikes, Supabase alert triggers, or PagerDuty.
- Incident Commander (IC) designated immediately.

### Phase 2: Triage & Status Page Update
- IC verifies severity level and updates `status.rexora.io` to notify customers.
- Primary war room established on dedicated incident Slack channel.

### Phase 3: Containment & Mitigation
- If publishing engine is in an uncertain state, trigger `STOP_WORKERS=true`.
- If bad deploy occurred, execute immediate 1-click Netlify rollback to prior verified release SHA.

### Phase 4: Eradication & Verification
- Deploy hotfix through standard CI/CD pipeline (`ci.yml` must pass 100% green).
- Verify database consistency and release worker pause flags.

### Phase 5: Blameless Post-Mortem
- Conduct post-mortem review within 48 hours.
- Document root cause, timeline of events, lessons learned, and preventive action items.
