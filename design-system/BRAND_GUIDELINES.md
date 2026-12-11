# REXORA — BRAND IDENTITY & DESIGN GUIDELINES
## The Definitive Brand Identity, Logo System, Visual Personality, and Brand Standards

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Canonical Brand Specification  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `ui-ux-pro-max`, `web-design-guidelines`  

---

## 1. Brand Essence & Positioning

### 1.1 Brand Name & Category
- **Brand Name:** REXORA
- **Pronunciation:** /rɛkˈsɔːrə/
- **Product Category:** Social Operations Command Center (Social Media Management & Analytics SaaS)
- **Primary Channels:** YouTube, Instagram, Facebook

### 1.2 Brand Personality
Rexora is engineered for high-cadence digital creator studios, fast-moving growth agencies, and corporate brand teams. The brand personality is expressed across seven foundational pillars:
1. **Premium:** Crafted with the precision of high-end developer and financial instruments (Linear, Supabase, Bloomberg).
2. **Professional:** Uncompromising reliability, enterprise RBAC security, and deterministic workflows.
3. **Modern:** React 19 SPA architecture, zero full-screen modal traps, sub-800ms navigation transitions.
4. **Technological:** Grounded in real-time WebSocket pub/sub telemetry, cryptographic audit logs, and AI creative acceleration.
5. **Confident:** Bold typography, deep contrast, and the authoritative **Universal Bull Horns** brand mark.
6. **Minimal:** Elimination of cognitive noise, clutter, and superficial decorations. Every element serves an operational purpose.
7. **Intelligent:** Prescient AI hook generation, automated pre-flight constraint validation, and peak engagement scheduling algorithms.

---

## 2. Logo System & Visual Assets

Rexora's logo system preserves and builds directly upon the user-supplied assets established during Prompt 00:
- Historical Reference: `assets/branding/rexora-logo-legacy-reference.png`
- Master Brand Asset: `assets/branding/rexora-logo-universal.png` (Handcrafted geometric "R" with dynamic upward-curving bull horns on crimson background).

```
+---------------------------------------------------------------------------------------------------+
| REXORA LOGO ARCHITECTURE                                                                          |
+---------------------------------------------------------------------------------------------------+
|  [SYMBOL / ICON]               [HORIZONTAL LOCKUP]                  [WORDMARK]                    |
|  rexora-icon.svg               rexora-logo-horizontal.svg           REXORA                        |
|  Geometric Bull Horns 'R'      Symbol + Geometric Typographic Lockup Bold Monospace/Sans          |
+---------------------------------------------------------------------------------------------------+
```

### 2.1 Logo Formats & Hierarchy

| Logo Variant | File Path | Usage & Application | Aspect Ratio |
| :--- | :--- | :--- | :---: |
| **Primary Horizontal Lockup** | [`assets/branding/rexora-logo-horizontal.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-logo-horizontal.svg) | Top application navigation header, marketing website nav, PDF report covers, login screens. | 5 : 1 (600 $\times$ 120) |
| **Brand Icon / Symbol** | [`assets/branding/rexora-icon.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-icon.svg) | Application favicon (32px, 192px, 512px), collapsed sidebar rail (68px), mobile app icon, social avatar. | 1 : 1 (1000 $\times$ 1000) |
| **Standalone Vector Mark** | [`assets/branding/rexora-mark.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-mark.svg) | Vector glyph without container background for embossed seals, watermarks, and custom colored fills. | 1 : 1 (800 $\times$ 800) |
| **Monochrome White Variant** | [`assets/branding/rexora-mark-monochrome.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-mark-monochrome.svg) | Dark-mode subtle footer branding, monochrome watermarks on video export overlays, high-contrast printing. | 1 : 1 (800 $\times$ 800) |
| **Universal Reference PNG** | [`assets/branding/rexora-logo-universal.png`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-logo-universal.png) | Canonical master pixel source of truth (1000 $\times$ 1000 px). | 1 : 1 (1000 $\times$ 1000) |

### 2.2 Clear Space & Minimum Dimensions
- **Clear Space:** Minimum exclusion zone equal to $0.5 \times X$ on all four sides, where $X$ is the height of the Bull Horns "R" symbol. No typography, borders, or graphics may enter this perimeter.
- **Minimum Digital Sizes:**
  - Horizontal Lockup: Minimum height `28px` (desktop), `24px` (mobile).
  - Standalone Icon: Minimum size `16px × 16px` (favicon), `32px × 32px` (UI buttons).
  - Physical Print: Minimum height `12mm` for horizontal lockup.

### 2.3 Logo Misuse Rules (Anti-Patterns)
1. **DO NOT** alter the upward curvature or angle of the bull horns.
2. **DO NOT** replace the crimson brand field (`#DC2626` / `#E65C69`) with Aniq's orange accent.
3. **DO NOT** stretch, condense, skew, or rotate the symbol.
4. **DO NOT** add drop shadows or artificial bevels to the vector paths.
5. **DO NOT** place the crimson mark on competing vibrant backgrounds (e.g. green or yellow); only place on Obsidian Dark (`#05090B`) or Studio Light (`#F4F8F7`).

---

## 3. Brand Tone of Voice

| Dimension | Tone Specification | Example Good | Example Bad |
| :--- | :--- | :--- | :--- |
| **Clarity** | Direct, operational, and unambiguous | *"YouTube Short scheduled for 18:30 GMT."* | *"Yay! Your awesome video has been saved in the queue!"* |
| **Confidence** | Authoritative and calm during crises | *"Emergency publishing freeze activated across all 3 channels."* | *"Oopsie! Something went wrong, pausing posts now..."* |
| **Technical Precision** | Concrete numbers, exact limits, and ISO dates | *"Instagram Reel duration: 48s (Limit: 90s). Audio bitrate: 128 kbps."* | *"Your video looks great and ready to post!"* |
| **Error Handling** | RFC 7807 structured explanation with actionable next step | *"Instagram token expired. Re-authenticate in Channel Settings."* | *"Error 500: Unexpected server error."* |
