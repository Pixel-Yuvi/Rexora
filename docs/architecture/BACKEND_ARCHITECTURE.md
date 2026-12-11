# Rexora Backend Architecture

## Overview
The Rexora backend service is an enterprise Node.js & Express application built in TypeScript, architected for high resilience, multi-tenant isolation, and modular execution across local instances and serverless targets (e.g. Netlify Functions).

```
server/
  ├── app/                  # Application factory (createApp)
  ├── config/               # Environment configuration & Zod schema validation
  ├── controllers/          # HTTP request handlers & status code mapping
  ├── database/             # Relational data access repository & persistence
  ├── integrations/         # Supabase client, storage, social API adapters
  ├── middlewares/          # Security, auth, RBAC, Zod validation, error handling
  ├── routes/               # Modular Express v1 route definitions
  ├── services/             # Core business logic & scheduling
  ├── types/                # Domain models, Express augmentations, DTOs
  ├── utils/                # RFC 7807 problem details, logger, crypto, cursor pagination
  ├── __tests__/            # Supertest & Jest integration suites
  └── server.ts             # Standalone development entrypoint
```

## Layered Design & Separation of Concerns

1. **Routes (`routes/`):**
   - Pure routing definitions with parameter binding, rate limiting, and middleware attachments.
   - Zero business logic or database queries inside route files.

2. **Middlewares (`middlewares/`):**
   - `requestLogger`: Assigns unique `X-Correlation-ID` and logs structured request timing.
   - `helmet`: Sets strict security headers (CSP, HSTS, noSniff, frameguard).
   - `cors`: Whitelists permitted frontend origins, rejects unauthorized domains.
   - `standardRateLimiter` & `authRateLimiter`: Express rate limiters preventing abuse.
   - `validateRequest`: Centralized Zod schema validation on `body`, `query`, and `params`.
   - `authMiddleware`: Cryptographic JWT validation via Supabase JWT secret.
   - `requireRole`: Enforces RBAC permissions per workspace (`owner`, `admin`, `editor`, `analyst`, `viewer`).
   - `errorHandler`: Global exception handler formatting all errors into RFC 7807 Problem Details.

3. **Controllers (`controllers/`):**
   - Extracts validated parameters and routes to domain services.
   - Formats success responses with appropriate HTTP status codes (200, 201, 204).

4. **Services (`services/`):**
   - Houses domain business logic, content approval FSM transitions, token hashing, and keyset pagination.

5. **Storage & Integrations (`integrations/`):**
   - Manages direct client-to-storage presigned upload URL generation and MIME-type verification.
