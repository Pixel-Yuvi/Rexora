# Rexora Social Platform Integrations Architecture

## 1. Provider-Based Decoupled Architecture

Rexora integrates with diverse social media platforms through a modular, decoupled provider architecture. Each third-party network (YouTube, Instagram, Facebook) is implemented as an autonomous connector conforming to the strict `ISocialConnector` contract. This pattern isolates network-specific protocols, rate limit semantics, media encoding quirks, and API changes behind a standardized interface.

```
                      ┌────────────────────────┐
                      │    PublishingEngine    │
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │ SocialConnectorRegistry│
                      └───────────┬────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        ▼                         ▼                         ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│YouTubeConnector│        │InstagramConn. │         │FacebookConn.  │
│(Google OAuth) │         │(Meta Graph)   │         │(Meta Graph)   │
└───────┬───────┘         └───────┬───────┘         └───────┬───────┘
        │                         │                         │
        ▼                         ▼                         ▼
 Google Data API v3         Instagram Graph API       Facebook Graph API
```

---

## 2. Standardized Connector Contract: `ISocialConnector`

All platform connectors implement the TypeScript contract defined in [`providerInterface.ts`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/server/src/integrations/core/providerInterface.ts):

```typescript
export interface ISocialConnector {
  readonly platform: SocialPlatform;

  getCapabilities(): PlatformCapabilities;

  publishPost(
    post: PostPayload,
    credentials: DecryptedSocialToken
  ): Promise<PublishResult>;

  validatePost(post: PostPayload): ValidationResult;

  fetchMetrics(
    accountId: string,
    credentials: DecryptedSocialToken,
    dateRange: DateRange
  ): Promise<NormalizedMetrics>;

  verifyToken(credentials: DecryptedSocialToken): Promise<TokenStatus>;

  refreshToken(credentials: DecryptedSocialToken): Promise<DecryptedSocialToken>;
}
```

---

## 3. Platform Capability Matrix

Rexora validates all post payloads before attempting network transmission, preventing invalid payload rejections, wasted network quotas, and unrecoverable downstream errors.

| Dimension | YouTube | Instagram | Facebook |
| :--- | :--- | :--- | :--- |
| **Supported Post Types** | `VIDEO`, `SHORT` | `IMAGE`, `VIDEO`, `REEL`, `CAROUSEL` | `STATUS`, `IMAGE`, `VIDEO` |
| **Max Text Length** | 5,000 characters | 2,200 characters | 63,206 characters |
| **Max Hashtags** | 15 hashtags | 30 hashtags | Unlimited |
| **Max Image File Size** | N/A (Video Only) | 8 MB | 10 MB |
| **Max Video File Size** | 256 GB (Rexora client cap: 5 GB) | 100 MB (Feed) / 1 GB (Reels) | 10 GB |
| **Min Video Duration** | 1 second | 3 seconds | 1 second |
| **Max Video Duration** | 12 hours | 60 seconds (Feed) / 15 mins (Reels) | 240 minutes |
| **Supported Aspect Ratios** | `16:9`, `9:16` (Shorts) | `1:1`, `4:5`, `9:16` (Reels) | `16:9`, `9:16`, `1:1`, `4:5` |
| **Supported Image MIME Types** | None | `image/jpeg`, `image/png` | `image/jpeg`, `image/png`, `image/gif`, `image/webp` |
| **Supported Video MIME Types** | `video/mp4`, `video/quicktime`, `video/webm` | `video/mp4`, `video/quicktime` | `video/mp4`, `video/quicktime` |

---

## 4. Standardized Error Taxonomy

All downstream platform errors are intercepted and translated into strongly-typed `SocialIntegrationError` domain exceptions:

```typescript
export type SocialIntegrationErrorCode =
  | 'AUTH_REVOKED'
  | 'TOKEN_EXPIRED'
  | 'RATE_LIMITED'
  | 'INVALID_MEDIA_FORMAT'
  | 'MEDIA_TOO_LARGE'
  | 'CAPTION_TOO_LONG'
  | 'CONTAINER_PROCESSING_FAILED'
  | 'PLATFORM_UNAVAILABLE'
  | 'PERMISSION_DENIED'
  | 'NETWORK_TIMEOUT';
```

### Retryability Classification
- **Retryable Errors:** `RATE_LIMITED` (429), `PLATFORM_UNAVAILABLE` (500/502/503/504), `NETWORK_TIMEOUT`, and `CONTAINER_PROCESSING_FAILED` (transient encoding queue stalls). The scheduler re-enqueues the job with exponential backoff.
- **Terminal (Non-Retryable) Errors:** `AUTH_REVOKED`, `TOKEN_EXPIRED` (when refresh token is invalid), `INVALID_MEDIA_FORMAT`, `CAPTION_TOO_LONG`, `PERMISSION_DENIED`. The scheduler immediately halts retries and marks the post as `FAILED` with actionable operator diagnostics.

---

## 5. Rate Limiting & Backoff Calculation

Downstream API responses are monitored for rate limit headers:
- Meta: `X-App-Usage` and `X-Business-Use-Case-Usage`
- Google: HTTP 429 quota exhaustion responses

### Full Jitter Exponential Backoff Formula
To eliminate synchronous retry collisions across multiple worker instances, Rexora calculates retry delays using full jitter exponential backoff:

```typescript
export function calculateBackoffSeconds(
  attempt: number,
  baseSeconds: number = 2,
  maxSeconds: number = 300
): number {
  const exponential = Math.min(maxSeconds, baseSeconds * Math.pow(2, attempt));
  // Full jitter: random uniformly distributed between 0 and exponential
  return Math.floor(Math.random() * exponential) + 1;
}
```

$$\text{Delay}_{\text{seconds}} = \text{random}(1, \min(\text{maxSeconds}, \text{baseSeconds} \times 2^{\text{attempt}}))$$

---

## 6. Offline Mock Connector Test Harness

To test high-load concurrency, network partition recovery, and edge-case failure modes without consuming real third-party API quotas, Rexora includes [`MockSocialConnector`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/server/src/integrations/__mocks__/mockSocialConnector.ts):
- Simulates configurable network latency (50ms – 2000ms).
- Simulates configurable failure rates and specific error codes (e.g., simulating HTTP 429 Rate Limiting on attempt 1, followed by success on attempt 2).
- Simulates async media container transcoding delays.
