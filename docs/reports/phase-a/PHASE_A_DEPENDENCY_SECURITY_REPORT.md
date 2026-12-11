# REXORA — Phase A Dependency Vulnerability Security Report

**Audit & Remediation Date:** 2026-12-06  
**Policy Applied:** Smallest semver-compatible `npm audit fix` (without `--force`), lockfiles preserved, zero forced major upgrades (`next@15.5.29`, `react@19.3.1`, `@supabase/supabase-js@2.119.0`, `zod@3.25.76` preserved cleanly).

---

## 1. Pre- vs. Post-Remediation Vulnerability Summary

| Package Scope | Before Phase A4 (`npm audit --json`) | Remediation Action Taken | After Phase A4 (`npm audit --json`) |
| :--- | :--- | :--- | :--- |
| **Root (`package.json`)** | `11` total (`1 critical, 3 high, 7 moderate`) | `npm audit fix` (updated `cross-spawn@7.1.2`, `@img/sharp-win32-x64@0.35.6`, `ws`, `@typescript-eslint/*@8.74.0`, pruned extraneous legacy Vite/Radix artifacts) | **`2` total (`0 critical, 1 high, 1 moderate`)** |
| **Server (`server/package.json`)** | `21` total (`1 critical, 1 high, 19 moderate`) | `npm --prefix server audit fix` (updated `cross-spawn@7.0.6 => 7.1.2`) | **`20` total (`0 critical, 1 high, 19 moderate`)** |

---

## 2. Detailed Critical & High Findings Ledger

| Scope | Package | Installed (Pre → Post) | Vulnerable Range | Fixed Version | Dependency Path & Prod/Dev Scope | Action & Compatibility Risk | Verification |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Root | **`cross-spawn`** | `7.0.6` → **`7.1.2`** | `7.0.0 - 7.1.0` | `7.1.2` | `eslint@9.39.5 > cross-spawn` (**Dev / Build only**) | **VERIFIED FIXED** via `npm audit fix`; zero risk | Absent from post-fix `npm audit` |
| Root | **`sharp`** | `0.34.5` → **`0.35.6+`** | `<=0.35.5-rc.1` | `0.35.6` | `next@15.5.29 > sharp` (Production `images.unoptimized: true` configured) | **VERIFIED FIXED** via `npm audit fix`; image build verified | Absent from post-fix `npm audit` |
| Root | **`ws`** | `8.22.2` → patched | `8.0.0 - 8.22.2` | Semver patch | `puppeteer-core@25.16.0 > ws` (**Dev / Tooling only**) | **VERIFIED FIXED** via `npm audit fix` | Absent from post-fix `npm audit` |
| Root | **`postcss`** | `8.4.31` (nested under `next`) | `<=8.5.22` | `next@16.5.0` (**Major breaking**) | `next@15.5.29 > postcss@8.4.31` (**Build-time CSS compiler**) | **DOCUMENTED EXCEPTION:** Requires `next@16.5.0` major upgrade; no runtime untrusted CSS parsing performed by server | `next build` & CSS bundles pass |
| Server | **`cross-spawn`** | `7.0.6` → **`7.1.2`** | `7.0.0 - 7.1.0` | `7.1.2` | `jest@29.7.0 > @jest/core > execa > cross-spawn` (**Dev / Test only**) | **VERIFIED FIXED** via `npm --prefix server audit fix` | `74/74` Jest tests pass |
| Server | **`zod`** | `3.25.76` | `<4.6.6` | `zod@4.6.7` (**Major breaking**) | Direct production `dependencies` in `server/package.json` | **DOCUMENTED EXCEPTION & MITIGATION:** Upgrading `zod@3 → 4` breaks existing schemas; mitigated via strict `.max()` bounds across route arrays/strings (`prompt <= 1000`, `targetPlatforms.max(3)`, `express.json({ limit: '10mb' })`) | `security.hardening.test.ts` bounds pass |

*(Note: The 19 remaining `moderate` advisories in `server/` trace exclusively through dev-only `jest@29.7.0 > ... > glob <=14.0.5`, with zero production runtime exposure.)*
