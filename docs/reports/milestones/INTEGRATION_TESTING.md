# Rexora Integration Testing Standards & Automated Verification Suites

## 1. Quality Standards & Testing Imperative

In accordance with Rexora Permanent Engineering Rules 6, 7, 8, 17, and 18:
- **Rule 7 (Comprehensive Unit Testing):** All core logic, state machines, and crypto algorithms must be backed by automated tests.
- **Rule 8 (Integration & API Testing):** Validate end-to-end API flows, database queries, and storage adapters with reproducible integration tests.
- **Rule 17 (Tested Integration Principle):** Never claim a third-party service or internal API works until it has been tested and verified with reproducible evidence.
- **Rule 18 (Uncompromised Acceptance Criteria):** Never skip, waive, or superficially mark acceptance criteria as passed without concrete test logs.

---

## 2. Test Architecture & Directory Structure

```
server/src/__tests__/
├── health.test.ts          # Root API health & memory diagnostics (3 tests)
├── auth.test.ts            # Authentication, JWT, and password hashing (5 tests)
├── rbac.test.ts            # RBAC role matrix, cross-tenant leaks, BOLA protection (6 tests)
├── media.test.ts           # Media presigned URLs, MIME validation, storage isolation (6 tests)
├── posts.test.ts           # Post CRUD, validation, scheduled state (6 tests)
├── connectors.test.ts      # Social connectors, crypto tokens, PKCE, error taxonomy (10 tests)
├── scheduler.test.ts       # Publishing engine, SKIP LOCKED concurrency, reaper (8 tests)
├── collaboration.test.ts   # Realtime comments, notifications, chat channels (10 tests)
└── analytics.test.ts       # Metrics aggregator, snapshots, leaderboard (3 tests)

Total: 9 Test Suites, 57 Tests (100% Passed)
```

---

## 3. High-Concurrency Race Condition Verification

To prove that multiple worker threads will never double-publish a single scheduled post, Rexora includes a dedicated concurrency stress test in [`scheduler.test.ts`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/server/src/__tests__/scheduler.test.ts):

### Test Specification:
- **Setup:** Create 5 scheduled posts with identical due timestamps ($\text{scheduled\_at} \le \text{NOW()}$).
- **Concurrency Load:** Launch 10 worker threads simultaneously using `Promise.all()` to claim available posts via `claimScheduledPosts()`.
- **Assertions:**
  1. Exactly 5 posts are claimed in total.
  2. Each post is claimed by exactly **1 worker thread**.
  3. Zero duplicate claims across all 10 worker threads.
  4. Subsequent worker attempts return 0 claims.

```typescript
// Excerpt from scheduler.test.ts
const workerPromises = Array.from({ length: 10 }).map((_, idx) =>
  publishingEngine.claimScheduledPosts(`worker-thread-${idx}`, 5)
);

const results = await Promise.all(workerPromises);
const allClaimedPosts = results.flat();

expect(allClaimedPosts.length).toBe(5);
const claimedIds = allClaimedPosts.map((p) => p.id);
const uniqueIds = new Set(claimedIds);
expect(uniqueIds.size).toBe(5); // Zero duplicate claims
```

---

## 4. Mock Social Connector Test Harness

The [`MockSocialConnector`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/server/src/integrations/__mocks__/mockSocialConnector.ts) replicates downstream platform behaviors without calling live Google/Meta APIs:

### Capabilities Simulated:
1. **Configurable Latency:** Injects realistic HTTP delays (50ms – 2000ms).
2. **Transient Rate Limiting (429):** Returns HTTP 429 on first invocation and succeeds on retry.
3. **Container Transcoding Queues:** Simulates Instagram video container polling cycles (`IN_PROGRESS` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `FINISHED`).
4. **Token Revocation (401/403):** Simulates invalidated OAuth credentials and verifies automatic `AUTH_REVOKED` classification.

---

## 5. Cryptographic Tamper & Fault Injection Tests

Rexora verifies encryption integrity and anti-CSRF defenses under adversarial conditions:

1. **Ciphertext Bit-Flipping Test:** Decrypting a token whose ciphertext or auth tag has been altered by a single byte immediately throws a GCM authentication failure.
2. **OAuth State Nonce Tamper Test:** Modifying the state payload parameters (such as changing `workspaceId`) invalidates the HMAC-SHA256 signature and returns `400 Bad Request`.
3. **State Nonce Expiration Test:** Submitting a state token generated >15 minutes ago is rejected with `STATE_EXPIRED`.

---

## 6. End-to-End Browser Regression (Playwright)

Rexora maintains a 34-test Playwright suite covering desktop and mobile viewports:
- **Command:** `npx playwright test`
- **Browsers:** Headless Chrome channel (`Desktop Chrome` at 1440x900, `Mobile Viewport` Pixel 5 at 390x844).
- **Coverage:** WCAG 2.2 AA accessibility, responsive reflow, visual snapshots, route transitions across all 11 core routes.
- **Results:** 33 Passed, 1 Skipped (Desktop-only shortcut on mobile), 0 Failed.
