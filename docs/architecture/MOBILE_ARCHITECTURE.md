# REXORA — Mobile (Android & iOS) & Multi-Platform Architecture

Rexora targets Web (Next.js 15 App Router on Netlify) and upcoming native **Android & iOS** releases sharing the same Express/PostgreSQL/Supabase REST API (`/api/v1`) and Obsidian Slate & Muted Sage design tokens.

## 1. Recommended Stack (Grounded on Downloaded MIT Skills)
- **App Shell & EAS Delivery:** `expo/skills` (`expo-app-design`, `expo-dev-client`, `expo-deployment`, `upgrading-expo`) with Expo Router typed file-based navigation and deep linking (`rexora://auth/callback`) matching the web Supabase OAuth callback flow.
- **Starter Architecture:** `obytes/react-native-template-obytes` (MIT) layered folder structure (`src/api`, `src/app`, `src/components`, `src/lib`, `src/translations`), Zod-validated `env`, MMKV fast key-value storage, and React Query hydration.
- **Cross-Platform Primitives:** `founded-labs/react-native-reusables` (MIT) — accessible Radix-style NativeWind components sharing semantic token names (`--color-background`, `--color-surface`, `--color-primary`, `--color-foreground`, `--color-muted`) with `src/styles/globals.css`.
- **Auth & Realtime Backend Parity:** `@supabase/supabase-js` + Nhost/Supabase PKCE OAuth (`rexora://auth/callback`) backed by existing Express JWT verification (`/api/v1/auth/me`, `SUPABASE_JWT_SECRET`).

## 2. Web Integration Already Shipped
- **`src/features/settings/SettingsPage.tsx` (`Mobile & Block Builder` tab):**
  - Exposes live deep-link URI (`rexora://auth/callback`), REST API base (`/api/v1`), and token storage contract for Expo / Obytes builds.
  - Provides a **Puck-inspired typed JSON Campaign Block composer** so workspace admins can author & reorder hero/KPI/media/schedule blocks persisted as structured JSON for both Web previews and native mobile surfaces.
- **`src/features/settings/SettingsPage.tsx` (`Usage & Metering` tab):**
  - Mirrors idempotent billable event streams (`post.dispatched`, `clip.ffmpeg_v2.rendered`, `assistant.draft.generated`) keyed by `transaction_id` (clean-room Lago-inspired schema, zero AGPL code).
- **`src/components/composer/StudioAssistantPanel.tsx`:**
  - `assistant-ui`-inspired interactive drafting Thread + keyboard Composer wired directly into Content Studio's post editor and channel toggles.

## 3. System-Wide Agent Skills Installed
All downloaded official and clean-room skills are installed across `.agents/skills`, `~/.agents/skills`, `~/.gemini/config/skills`, `~/.claude/skills`, `~/.codex/skills`, and `~/.cursor/skills` for unified Web, Android, and iOS development across every agent on this machine.
