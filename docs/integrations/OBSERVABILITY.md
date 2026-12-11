# Rexora Observability & Production Monitoring Architecture

## 1. Observability Pillars & Architecture

Rexora enforces end-to-end operational visibility across three core pillars:
1. **Structured JSON Logging:** High-fidelity machine-readable logs emitted with standard severity levels, ISO timestamps, and UUIDv4 correlation IDs.
2. **Platform & Queue Telemetry:** Metrics tracking API response latencies, database connection pool utilization, publishing queue lags, and worker heartbeats.
3. **Health & Readiness Probes:** Container and serverless probes for orchestrator uptime monitoring.

```
Incoming Request (HTTP / WebSocket)
           │
           ▼
┌──────────────────────────────────┐
│  Correlation ID Assignment       │  Header: X-Correlation-ID (or generated UUIDv4)
└──────────────────┬───────────────┘
                   │
                   ▼
┌──────────────────────────────────┐
│  Request Context Logger          │  Outputs structured JSON to stdout / Datadog
└──────────────────┬───────────────┘
                   │
                   ▼
┌──────────────────────────────────┐
│  Metrics & Queue Instrumentation │  Tracks latency, status codes, and active leases
└──────────────────────────────────┘
```

---

## 2. Structured Log Specification & Privacy Safeguards

All logs conform to the standard schema:
```json
{
  "level": "INFO",
  "timestamp": "2026-11-10T09:08:53.627Z",
  "message": "HTTP Request Completed",
  "method": "POST",
  "path": "/api/v1/posts",
  "statusCode": 201,
  "durationMs": 4,
  "correlationId": "99aef24c-1b4f-4bef-96a7-cad2a41a2dcf",
  "ip": "127.0.0.1",
  "workspaceId": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  "userId": "user-creator-1"
}
```

### Privacy & Secret Redaction Policy:
The logger strictly suppresses or redacts:
- `Authorization: Bearer <token>`
- `refreshToken`, `accessToken`, `client_secret`
- Plaintext user passwords or credit card numbers
- Raw database connection strings containing passwords

---

## 3. System Health & Readiness Endpoints

- **`GET /health`:** Basic process liveness probe. Returns HTTP 200 with uptime and memory usage stats.
- **`GET /ready`:** Deep dependency readiness probe. Verifies database connectivity, table accessibility, and storage bucket availability before accepting user traffic.
