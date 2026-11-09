# REXORA — GROUND STATE PROMPT 08
## Node.js & Express Layered Backend Architecture, Middleware and Foundation

---

### 1. Objective
Scaffold the production backend API service inside `server/` using Node.js, Express, and TypeScript. Establish a clean layered architecture (Routes → Middleware → Controllers → Services → Data Access), implement enterprise security middleware (Helmet, CORS whitelist, Express Rate Limit), configure a centralized Zod validation pipeline, implement a uniform RFC 7807 Problem Details error handler, create `/health` and `/ready` monitoring endpoints, and verify clean server boot and test execution.

---

### 2. Context
With the frontend client thoroughly specified and validated, backend development begins. Rexora requires a robust, modular Express backend to orchestrate business logic, handle social platform API webhooks, manage background scheduling queues, and enforce server-side security invariants. This stage builds the foundation of the backend service without coupling it to proprietary cloud runtimes.

---

### 3. Relevant Skills
- `api-and-interface-design` (REST interface design, route hierarchy, RFC 7807 error format)
- `security-and-hardening` (Helmet HTTP headers, CORS whitelisting, rate limiting, request validation)

---

### 4. Implementation Instructions
1. **Initialize Backend Package (`server/`):**
   - Initialize inside `server/`:
     ```bash
     mkdir server && cd server
     npm init -y
     npm install express cors helmet express-rate-limit zod dotenv
     npm install -D typescript @types/node @types/express @types/cors tsx jest @types/jest ts-jest supertest @types/supertest
     npx tsc --init
     ```
2. **Directory Structure Setup (`server/src/`):**
   - `config/` (Environment variable loader and validation with Zod)
   - `middlewares/` (authMiddleware, validateRequest, rateLimiter, errorHandler, requestLogger)
   - `routes/` (v1 route aggregators: authRoutes, workspaceRoutes, postRoutes, analyticsRoutes, mediaRoutes)
   - `controllers/` (Input extraction, status code mapping)
   - `services/` (Core business logic, post scheduling, social dispatch)
   - `types/` (Shared TypeScript contracts, API responses, error types)
   - `utils/` (Logger, RFC 7807 ProblemDetails builder)
3. **Enterprise Middleware Configuration:**
   - `helmet()`: Secure HTTP headers (HSTS, CSP, XSS filter, frameguard).
   - `cors()`: Origin whitelist allowing only configured frontend origins.
   - `rateLimiter()`: 100 requests per minute per IP for general endpoints; 5 per minute for auth endpoints.
   - `validateRequest(schema)`: Generic middleware executing Zod schemas on `req.body`, `req.query`, and `req.params`.
4. **RFC 7807 Problem Details Error Handler:**
   - Centralized error-handling middleware that catches all synchronous and asynchronous errors:
     ```json
     {
       "type": "https://api.rexora.com/errors/validation-failed",
       "title": "Bad Request",
       "status": 400,
       "detail": "Invalid post title: Must be at least 3 characters",
       "instance": "/api/v1/posts"
     }
     ```
5. **System Health Endpoints:**
   - `GET /health`: Returns `{ status: "ok", timestamp: ISO, uptime: seconds }`.
   - `GET /ready`: Verifies database connectivity and returns 200 OK or 503 Service Unavailable.
6. **Automated Unit & Integration Test Suite:**
   - Configure Jest and Supertest to verify `/health` and middleware error handling.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 07.
- Node.js (v26.12.1) and npm (11.20.0).
- Architectural patterns in `ARCHITECTURE.md` and `PROJECT_RULES.md`.

---

### 6. Deliverables
1. Working `server/` application with `package.json`, `tsconfig.json`, and Jest configuration.
2. Layered backend source code in `server/src/`.
3. Security middleware stack (Helmet, CORS, Rate Limit, Zod validator).
4. RFC 7807 Problem Details error handler.
5. Automated tests in `server/src/__tests__/health.test.ts` passing 100%.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] `server/` compiles with zero TypeScript errors (`npm run build`).
- [ ] `GET /health` returns HTTP 200 OK with valid JSON status payload.
- [ ] Invalid requests automatically return RFC 7807 Problem Details JSON format.
- [ ] CORS rejects unauthorized origins and permits configured frontend host.
- [ ] Automated tests pass with `npm test`.

---

### 8. Verification Commands
```bash
# 1. Compile backend
cd server
npm run build

# 2. Run unit and integration tests
npm test
```

---

### 9. Expected Test Evidence
- Supertest output showing `GET /health` responding with 200 OK.
- Jest test suite summary reporting 100% tests passing.

---

### 10. Failure Conditions
- Placing business logic or direct database queries directly inside route files.
- Returning unformatted error stack traces or non-standard error JSON.
- Using permissive CORS (`*`) in production configurations.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(server): scaffold express typescript backend with layered architecture and security middlewares`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 09.
