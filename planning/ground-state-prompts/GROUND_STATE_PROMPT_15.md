# REXORA — GROUND STATE PROMPT 15
## Production Hardening, Playwright E2E Verification, Security Audit and Netlify Deployment

---

### 1. Objective
Execute final production hardening, run the complete Playwright End-to-End (E2E) test suite, perform an exhaustive OWASP security audit, optimize client bundle sizes, configure Netlify deployment assets (`netlify.toml`, proxy redirects, and security headers), deploy the production build, and deliver the final engineering handover report.

---

### 2. Context
This is the final stage of the Rexora Ground-Up development cycle. All features (frontend, backend, database, authentication, realtime, social connectors, and publishing scheduler) have been implemented and individually tested. Prompt 15 connects all pieces end-to-end in a production-equivalent environment, conducts automated regression testing in headless Chromium, verifies that security headers and CSP rules are enforced, and deploys the production platform to Netlify.

---

### 3. Relevant Skills
- `playwright-cli` (Automated end-to-end user flow testing in real browser)
- `security-and-hardening` (Final OWASP Top 10 penetration testing and CSP header validation)
- `web-design-guidelines` (Lighthouse performance and visual QA)
- `supabase` (Production database connection and pool limits)

---

### 4. Implementation Instructions
1. **Netlify Production Configuration (`netlify.toml`):**
   - Build settings:
     ```toml
     [build]
       base = "client"
       publish = "dist"
       command = "npm run build"

     [[redirects]]
       from = "/api/*"
       to = "https://rexora-api.onrender.com/api/:splat"
       status = 200
       force = true

     [[redirects]]
       from = "/*"
       to = "/index.html"
       status = 200

     [[headers]]
       for = "/*"
       [headers.values]
         X-Frame-Options = "DENY"
         X-Content-Type-Options = "nosniff"
         X-XSS-Protection = "1; mode=block"
         Referrer-Policy = "strict-origin-when-cross-origin"
         Strict-Transport-Security = "max-age=31536000; includeSubDomains; preload"
         Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https: wss:; media-src 'self' https: blob:;"
     ```
2. **Bundle Optimization & Performance Audit:**
   - Run Rollup visualizer to verify client JS bundle < 350kB gzipped.
   - Code-split routes using `React.lazy()` and `<Suspense>` to ensure fast initial page loads (Lighthouse Performance score >= 90).
3. **Comprehensive Playwright E2E Test Suite:**
   - Test User Flow 1: Sign up, log in, view dashboard bento widgets.
   - Test User Flow 2: Connect mock social account, compose post with media, schedule post for future date.
   - Test User Flow 3: Verify post appears on visual publishing calendar.
   - Test User Flow 4: Trigger publishing job and verify real-time status change toast notification.
4. **Final Security Audit:**
   - Run `npm audit` across both `client/` and `server/` to ensure zero high/critical vulnerabilities.
   - Verify that all database tables have active RLS policies.
   - Verify that zero `.env` or secret keys are tracked in Git.
5. **Netlify Deployment Execution:**
   - Execute production build: `npm run build` in `client/`.
   - Validate that `dist/` contains valid `index.html`, hashed assets, and proper structure.
   - Deploy to Netlify staging/production using Netlify CLI or Git continuous deployment.

---

### 5. Dependencies
- Successful completion of all preceding Ground State Prompts (00 through 14).
- Clean Git working tree with all previous commits verified.
- Playwright CLI installed and configured.

---

### 6. Deliverables
1. Production-ready `netlify.toml` with strict CSP and redirect rules.
2. Code-split production bundle in `client/dist/`.
3. Complete E2E test report in `tests/E2E_REPORT.md`.
4. Production security audit report in `research/PRODUCTION_SECURITY_AUDIT.md`.
5. Netlify live deployment verification.
6. Final project handover report in `FINAL_HANDOVER.md`.
7. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] 100% of Playwright E2E tests pass across all critical user flows.
- [ ] Zero high or critical vulnerabilities in `npm audit`.
- [ ] Production build succeeds with code-splitting (initial bundle < 350kB gzipped).
- [ ] Security headers (CSP, HSTS, X-Frame-Options) verified on live responses.
- [ ] Live Netlify deployment verified with working SPA routing.
- [ ] All 16 Ground State Prompts executed, verified, and closed in GSD.

---

### 8. Verification Commands
```bash
# 1. Production client build
cd client
npm run build

# 2. Run Playwright E2E suite
npx playwright test

# 3. Security audit
npm audit
cd ../server
npm audit
```

---

### 9. Expected Test Evidence
- Playwright test report showing all E2E test specs green.
- Netlify deploy log confirming clean build and CDN distribution.
- Zero npm audit security findings.

---

### 10. Failure Conditions
- Any failing E2E test scenario.
- Insecure Content Security Policy allowing arbitrary script injection.
- Direct database credentials or production secrets exposed in client bundles.

---

### 11. Completion Report
Upon verifying all acceptance criteria, publish the final engineering report in `FINAL_HANDOVER.md`, tag the release in Git (`git tag -a v1.0.0 -m "Rexora v1.0.0 Production Release"`), update `planning/EXECUTION_TRACKER.md`, and close the bootstrap milestone in GSD Core.
