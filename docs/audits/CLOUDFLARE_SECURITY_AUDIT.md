# REXORA — Cloudflare Security Assessment

**Date:** 2026-12-11
**Type:** readiness assessment. No DNS record, nameserver, proxy or Cloudflare setting was changed.

---

## 1. Current DNS facts (measured, not assumed)

| Host | Result |
|---|---|
| `rexora.io` A record | `68.66.216.14` |
| `rexora.io` nameservers | `ns1.a2hosting.com`, `ns2`, `ns3`, `ns4` |
| `rexora.io` HTTPS | `302` to `https://rexora.io/en/` — an existing site, not the Rexora application |
| `app.rexora.io` | does not resolve |
| `rexora-app.netlify.app` | resolves to Netlify edge (`52.74.6.109`, `13.215.239.219`, IPv6) |

**Conclusion:** Cloudflare is **not** in the path of any Rexora host. The domain is registered and served through A2 Hosting nameservers, and the application runs directly on Netlify. Every Cloudflare control below is therefore a recommendation, not a current state.

## 2. Why this matters

- Netlify already provides TLS, a CDN and basic DDoS absorption. Cloudflare would add WAF rules, bot management and API abuse controls.
- Application-level controls remain the primary defence: Supabase RLS, Express RBAC, JWT verification and rate limiting. A WAF does not replace them.

## 3. Recommended configuration if Cloudflare is added later

### 3.1 DNS and origin protection

| Item | Recommendation | Notes |
|---|---|---|
| Move nameservers | Only if you accept a registrar change | Requires owner approval and a planned cutover |
| Proxy app hostname | Proxied (orange cloud) | Hides the Netlify origin IP |
| TLS mode | Full (strict) | Never Flexible |
| Always Use HTTPS | On | Netlify already sends HSTS |
| Minimum TLS | 1.2 | |
| Opportunistic Encryption, TLS 1.3 | On | Free |
| Origin CA / certificate | Let Netlify keep its own certificate | Do not break Netlify renewal |

### 3.2 WAF

| Item | Recommendation | Plan |
|---|---|---|
| Managed Ruleset (Cloudflare OWASP Core Ruleset) | On, start in log mode | Free |
| Security rules | Block known bad user agents and request paths | Free |
| Bot Fight Mode | On | Free |
| DDoS protection (L3/L4/L7) | Automatic | Free |
| False positives | Review in log mode for 7 days before blocking | — |

### 3.3 Rate limiting

Cloudflare's free plan includes one rate-limiting rule. With one rule, protect the highest-value endpoint.

| Priority | Path | Suggested rule |
|---|---|---|
| 1 | `/api/v1/auth/*` | 10 requests per minute per IP |
| 2 | `/api/v1/ai/*` | 20 requests per minute per IP |
| 3 | `/api/v1/media/*` | 30 requests per minute per IP |

Application rate limiting already exists in `server/src/middlewares/rateLimiter.ts` (100 requests per minute general, 15 for auth). Cloudflare rules must not be tighter than the application, or legitimate users are blocked first.

### 3.4 API protection

| Feature | Free plan | Recommendation |
|---|---|---|
| API schema validation | Paid (API Shield) | Skip. Validate with Zod on the server, which Rexora already does. |
| JWT validation at the edge | Paid | Skip. JWT is verified in Express. |
| mTLS | Paid | Skip. |
| Origin restrictions | Free via WAF rules | Optional |

Do not enable any paid feature without owner approval.

## 4. What not to do

- Do not move the domain to Cloudflare without a cutover plan and a rollback step.
- Do not proxy to an origin that does not resolve (`app.rexora.io` currently does not).
- Do not treat Cloudflare as a substitute for Supabase RLS or Express authorization.
- Do not enable rate limits that are stricter than the app's own limits.

## 5. Pre-existing risk without Cloudflare

| Risk | Mitigation available today |
|---|---|
| Credential stuffing on `/auth` | Express limiter (15/min), Supabase Auth leaked-password protection (enable it) |
| API scraping | Express limiter, JWT requirement |
| Large upload abuse | 10 MB JSON body cap, direct-to-storage signed uploads |
| Bot traffic | None at the edge |

## 6. Verification steps after any future change

1. `dig +short NS rexora.io` shows Cloudflare nameservers.
2. `curl -I https://<host>` shows `cf-ray`.
3. TLS mode is Full (strict) — no certificate errors.
4. The login flow still works end to end.
5. `robots.txt` and `/api/health` still respond.
