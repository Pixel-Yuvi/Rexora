# Rexora Security Audit & Threat Model

## Threat Model (STRIDE)

| Threat Category | Potential Attack Vector | Rexora Mitigation Implementation | Status |
| :--- | :--- | :--- | :---: |
| **Spoofing** | Forged user claims or fake tenant ID | Mandatory Supabase JWT verification on every non-public route; server extracts user ID from verified token claims, never trusting client headers. | **VERIFIED** |
| **Tampering** | Parameter manipulation, malformed input | Strict Zod validation pipeline (`validateRequest`) on `req.body`, `req.query`, and `req.params`; rejected with 400 Problem Details. | **VERIFIED** |
| **Repudiation** | Denying scheduled or approved post actions | Immutable `public.activity_logs` audit trail and `public.post_versions` tracking author, changes, and timestamps. | **VERIFIED** |
| **Information Disclosure** | Cross-tenant data leakage | 100% Row Level Security (RLS) on all 21 database tables + server-side `requireRole` workspace guards. Encrypted tokens table is completely denied to clients. | **VERIFIED** |
| **Denial of Service** | Endpoint flooding or massive payload uploads | Express Rate Limiting (100 req/min general, 15 req/min auth) + 10MB JSON body limit + Direct-to-storage presigned media uploads. | **VERIFIED** |
| **Elevation of Privilege** | Viewers publishing or deleting workspace posts | `requireRole` middleware checks workspace membership and role hierarchy; database RLS rejects unprivileged mutations. | **VERIFIED** |

## Audit Summary & Quality Gate
- Zero plaintext secrets stored in git.
- Zero untrusted inputs passed to database or business logic.
- RFC 7807 Problem Details eliminates internal stack trace leakage.
- Pass verdict: 100% compliant with OWASP Top 10 and Rexora Rule 16.
