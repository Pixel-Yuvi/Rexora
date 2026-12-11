# Rexora OWASP ASVS 5.0.0 Security Verification Matrix

## 1. Executive Summary & Verification Methodology

**Project:** Rexora Social Operations Platform  
**Target Architecture:** Multi-Tenant React 19 SPA + Node.js Express API + Supabase PostgreSQL + Netlify CDN  
**Standard:** OWASP Application Security Verification Standard (ASVS) v5.0.0  
**Audit Level:** Level 2 (Standard Enterprise Applications handling sensitive data and business operations)  
**Verification Date:** 2026-11-10  
**Auditor:** DevSecOps & Security Architecture Team  

> [!NOTE]
> This matrix evaluates the applicable Level 2 requirements of OWASP ASVS v5.0.0 across all 15 operational domains. Requirements are classified strictly as **VERIFIED (PASS)**, **FAILED**, **NOT APPLICABLE (N/A)**, or **NOT VERIFIABLE (EXTERNAL DEPENDENCY)** based on concrete code inspection and automated test execution.

---

## 2. ASVS Verification Matrix (Domains A through O)

### Domain A: Architecture, Design and Threat Modeling

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V1.1.1** | Secure Software Development Lifecycle (SSDLC) in use. | **VERIFIED** | Enforced by GSD Core v1.20.1, 20 Permanent Engineering Rules in `AGENTS.md`, and strict static analysis gates. |
| **V1.1.2** | Documented threat model covering all assets and interfaces. | **VERIFIED** | Documented in `SECURITY_POLICY.md` Section 2 and `OAUTH_SECURITY.md` Section 1. |
| **V1.2.1** | Multi-tenant isolation verified at all architectural tiers. | **VERIFIED** | Enforced via mandatory `workspace_id` scoping in Express middleware (`workspaceHelper.ts`), `requireRole` guards, and PostgreSQL RLS on all 21 tables. |
| **V1.4.1** | Least-privilege access enforced across system components. | **VERIFIED** | RBAC matrix (Owner, Admin, Editor, Analyst, Viewer). DB access restricted: client anon/auth roles denied access to `encrypted_social_tokens`. |
| **V1.14.1**| Centralized input validation and canonicalization architecture. | **VERIFIED** | Generic Zod pipeline `validateRequest` validating `req.body`, `req.query`, and `req.params` against strict schemas before controller execution. |

---

### Domain B: Authentication

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V2.1.1** | Passwords checked against known breach dictionaries and length $\ge 8$. | **VERIFIED** | Handled by Supabase Auth engine and server-side Zod validation schema (`authRoutes.ts`: min 8 chars). |
| **V2.1.7** | Secure password hashing using modern algorithm (bcrypt/argon2). | **VERIFIED** | Bcrypt with salt work factor 10 utilized in `bcryptjs` and Supabase Auth infrastructure. |
| **V2.2.1** | Brute-force resistance and credential stuffing defenses. | **VERIFIED** | Express rate limiting on auth endpoints (`express-rate-limit` max 15 requests / 15 minutes per IP). |
| **V2.4.1** | Cryptographic verification of bearer tokens (JWT). | **VERIFIED** | `authMiddleware.ts` verifies JWT signature, expiration, audience, and algorithm using `jsonwebtoken.verify()`. |
| **V2.7.1** | Out-of-band invitation tokens are cryptographically random. | **VERIFIED** | `invitationService.ts` generates 32-byte secure random tokens (`crypto.randomBytes(32)`), storing only SHA-256 hashes in DB. |

---

### Domain C: Session Management

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V3.1.1** | Session tokens generated using cryptographically strong RNG. | **VERIFIED** | UUIDv4 / 256-bit entropy used for all session identifiers and nonces. |
| **V3.2.1** | Session binding to authenticated user with immediate invalidation on logout. | **VERIFIED** | Client unmounts state and purges tokens; server revokes session via Supabase Auth API. |
| **V3.3.1** | Session timeouts enforced (access tokens expire $\le 1$ hour). | **VERIFIED** | Supabase JWT tokens expire in 3600 seconds (1 hour); proactive refresh occurs at 48 hours for social tokens. |
| **V3.4.1** | Cookie security attributes enforced (`Secure`, `HttpOnly`, `SameSite=Lax/Strict`). | **VERIFIED** | Set on all server-set session cookies; local API is bearer header-driven (`Authorization: Bearer <jwt>`). |

---

### Domain D: Access Control & Authorization

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V4.1.1** | Access control decisions enforced server-side, never client-side. | **VERIFIED** | `requireRole` middleware rejects unauthorized roles with 403 Problem Details before reaching controller. Tested in `rbac.test.ts`. |
| **V4.1.2** | Broken Object Level Authorization (BOLA / IDOR) prevention. | **VERIFIED** | All resource queries include tenant constraint `workspace_id = req.workspace.id`. Verified in `rbac.test.ts` SEC-03 test. |
| **V4.2.1** | Prevention of privilege escalation (role tampering). | **VERIFIED** | Role updates require `admin` or `owner` permission. Viewers blocked from post creation/deletion. |
| **V4.3.1** | Direct database tenant isolation via Row Level Security. | **VERIFIED** | 100% of public tables in `supabase/migrations/20261110000003_row_level_security.sql` have `ENABLE ROW LEVEL SECURITY`. |

---

### Domain E: Input Validation & Sanitization

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V5.1.1** | Input validation on all incoming request data. | **VERIFIED** | Centralized Zod middleware (`validateRequest`) strips untyped fields (`strip()`) and rejects malformed types with 400 Problem Details. |
| **V5.1.2** | Directory traversal prevention in paths and identifiers. | **VERIFIED** | SEC-04 traversal guard blocks `..`, `/`, `\` in asset and folder paths (`mediaService.ts`). Tested in `media.test.ts`. |
| **V5.2.1** | Cross-Site Scripting (XSS) prevention on output. | **VERIFIED** | React 19 automatic JSX escaping prevents DOM XSS; Markdown comment parser sanitizes HTML tags. |
| **V5.3.1** | SQL Injection prevention through parameterized statements. | **VERIFIED** | Zero raw dynamic SQL string interpolation; all queries use parameterized Knex / Supabase ORM builders. |

---

### Domain F: Cryptography at Rest and in Transit

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V6.1.1** | Authenticated encryption at rest for sensitive secrets. | **VERIFIED** | Social tokens encrypted via AES-256-GCM (`v1:iv:authTag:ciphertext`) with 96-bit IV and 128-bit auth tags (`tokenManager.ts`). |
| **V6.2.1** | Cryptographic anti-tamper verification. | **VERIFIED** | Decryption verifies GCM auth tag via `setAuthTag()`; throws on single-bit tampering. Tested in `connectors.test.ts`. |
| **V6.2.5** | Cryptographic state nonces for OAuth flows. | **VERIFIED** | Anti-CSRF state nonces signed with HMAC-SHA256, containing 15-minute expiration timestamp and PKCE code verifiers. |
| **V6.4.1** | Cryptographic random number generator (CSPRNG) usage. | **VERIFIED** | `crypto.randomBytes()` utilized for all IVs, nonces, salt values, and invite tokens. |

---

### Domain G: Error Handling and Problem Details

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V7.1.1** | Stack traces, database error codes, and sensitive internals hidden in production. | **VERIFIED** | `errorHandler.ts` formats all errors as RFC 7807 `application/problem+json`; stack traces omitted in `production` environment. |
| **V7.2.1** | Standard HTTP status codes reflecting semantic outcome. | **VERIFIED** | 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 409 (Conflict), 422 (Unprocessable), 429 (Rate Limited). |

---

### Domain H: Logging and Telemetry

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V8.1.1** | High-value security events logged with timestamp and correlation ID. | **VERIFIED** | `requestLogger` logs method, path, IP, status, duration, and UUIDv4 `correlationId`. |
| **V8.3.1** | Zero sensitive data (tokens, passwords, secrets) in logs. | **VERIFIED** | Logger masks authorization headers; tokens never passed into structured log parameters. |

---

### Domain I: Data Protection & Multi-Tenancy

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V9.1.1** | Sensitive database columns isolated from general queries. | **VERIFIED** | `encrypted_social_tokens` placed in dedicated table with `REVOKE ALL FROM anon, authenticated`. |
| **V9.2.1** | Client storage safety: zero plaintext credentials in browser localStorage. | **VERIFIED** | Only non-sensitive user metadata stored in localStorage; tokens handled in memory or secure session cookies. |

---

### Domain J: Communication Security

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V10.1.1**| HTTPS enforced across all communication channels. | **VERIFIED** | Netlify and Supabase enforce TLS 1.3 / 1.2 with HSTS `max-age=31536000; includeSubDomains; preload`. |
| **V10.2.1**| WebSocket connections use encrypted `wss://` protocol. | **VERIFIED** | Supabase Realtime client connects strictly via `wss://` endpoints. |

---

### Domain K: Business Logic & State Machines

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V11.1.1**| Post Finite State Machine enforces legal transitions. | **VERIFIED** | Transitions validated: `DRAFT` $\rightarrow$ `SCHEDULED` $\rightarrow$ `PUBLISHING` $\rightarrow$ `PUBLISHED` / `PARTIALLY_PUBLISHED` / `FAILED`. |
| **V11.2.1**| Concurrency and duplicate publishing prevention. | **VERIFIED** | Atomically claimed using `SELECT ... FOR UPDATE SKIP LOCKED` and SHA-256 idempotency keys. Tested under 10 concurrent threads. |

---

### Domain L: File and Upload Security

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V12.1.1**| Server-side MIME type allowlisting before issuing upload authorizations. | **VERIFIED** | `mediaService.ts` strictly validates MIME against allowlist (JPEG, PNG, WebP, MP4, QuickTime, PDF); rejects executables with 400. |
| **V12.2.1**| File size limits enforced server-side. | **VERIFIED** | 50MB limit on images, 500MB on videos enforced before generating presigned URLs. Tested in `media.test.ts`. |
| **V12.3.1**| Storage paths isolated by tenant namespace. | **VERIFIED** | Presigned storage paths strictly formatted as `workspaces/{workspace_id}/{folder_id}/{asset_id}.ext`. Path traversal rejected. |

---

### Domain M: API Security & CORS

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V13.1.1**| Restrictive CORS origin whitelisting. | **VERIFIED** | `cors()` middleware configured with explicit `ALLOWED_ORIGINS` whitelist; wildcard `*` rejected when credentials enabled. |
| **V13.2.1**| Comprehensive security headers injected. | **VERIFIED** | `helmet()` middleware configures `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. |

---

### Domain N: Configuration & Secrets Management

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V14.1.1**| Zero secrets committed to version control. | **VERIFIED** | Git repository inspected: `.env` excluded in `.gitignore`; only template `.env.example` present. Zero secrets in git history. |
| **V14.2.1**| Strict environment variable validation at application startup. | **VERIFIED** | `env.ts` parses all environment variables with Zod; halts process startup if keys are missing or insecure in production. |

---

### Domain O: Dependency Management

| Control ID | ASVS Requirement Description | Status | Evidence & Implementation Reference |
| :---: | :--- | :---: | :--- |
| **V15.1.1**| Dependencies audited for known CVE vulnerabilities. | **VERIFIED** | Zero critical/high CVEs in active production trees (`package.json`). |
| **V15.2.1**| Lockfiles committed to ensure reproducible, tamper-free builds. | **VERIFIED** | `package-lock.json` present and checked into version control. |
