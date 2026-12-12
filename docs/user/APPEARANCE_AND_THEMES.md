# Appearance and themes

Rexora has four surface themes and six gradient presets. Every screen reads semantic CSS variables, so a theme changes colors without changing component code. Luxury Noir is the default.

## Choose a theme

1. Open **Settings**.
2. Select the **Theme & Appearance** tab.
3. Pick a surface theme and, if you want, a gradient preset.

| Theme | Class on `<html>` | Background | Accent | Notes |
|---|---|---|---|---|
| Luxury Noir | `.luxury` | `#0B0B0F` | `#B08D57` champagne gold | Default. Warm ivory text, charcoal surfaces. |
| AMOLED Black | `.dark.amoled` | `#000000` | `#B08D57` | True black for OLED panels. |
| Obsidian Dark | `.dark` | `#090A0D` | `#6FA397` muted sage | The original dark palette. |
| Studio Light | none | `#F5F6F4` | `#48756C` deep sage | Daylight canvas. |
| System Sync | resolved at load | follows the OS | follows the OS | Chooses Obsidian Dark or Studio Light from `prefers-color-scheme`. |

## Gradient presets

| Preset | Attribute value | Primary | Secondary |
|---|---|---|---|
| Champagne Gold | `champagne` | `#B08D57` | `#7A7A7A` |
| Muted Sage | `sage` | theme value | theme value |
| Green and Red | `emerald-crimson` | `#22C55E` | `#EF4444` |
| Emerald Pulse | `emerald` | `#22C55E` | `#10B981` |
| Crimson Flare | `crimson` | `#EF4444` | `#F97316` |
| None | `none` | theme value | theme value |

The gradient preset changes the accent variables only. It does not replace the surface theme.

## Measured contrast

The luxury palette was checked with the WCAG 2.x relative luminance formula. Ratios are against the luxury background `#0B0B0F`.

| Pair | Ratio |
|---|---|
| Foreground `#EFEBE3` on background | 16.52:1 |
| Primary `#B08D57` on background | 6.36:1 |
| Muted `#9A9A9A` on background | 6.98:1 |
| Primary foreground `#0B0B0F` on primary | 6.36:1 |
| Danger `#C45A5A` on background | 4.64:1 |
| Success `#4A9B6A` on background | 5.79:1 |
| Warning `#C4A34A` on background | 8.12:1 |

All seven pairs pass the 4.5:1 threshold for normal text.

## How the choice is stored

| Storage key | Values | Attribute written to `<html>` |
|---|---|---|
| `rexora-theme-preference` | `luxury`, `amoled`, `dark`, `light`, `system` | `class` |
| `rexora-gradient-preset` | `champagne`, `sage`, `emerald-crimson`, `emerald`, `crimson`, `none` | `data-gradient` |
| `rexora-gradient-intensity` | `subtle`, `vivid` | `data-gradient-intensity` |
| `rexora-gradient-animated` | `1`, `0` | `data-gradient-animated` |

A small inline script in `src/app/layout.tsx` reads these keys and applies the class and attributes before the first paint. That is why a reload does not flash the wrong palette. The script whitelists every value and falls back to Luxury Noir, so a corrupted key cannot inject an arbitrary class. `ThemeProvider` reads the same keys after hydration and keeps them in sync when the user changes a setting.

## Motion

Luxury timings live in two files:

- `src/lib/motion-tokens.ts` for JavaScript animations (Anime.js v4).
- `design-system/tokens/motion.json` for the design reference.

The CSS custom properties are in `src/styles/globals.css` (`--ease-luxury-*`, `--duration-luxury-*`). The `AnimatedTabs` indicator measures the active tab before paint, so it is never wider than the control, and it snaps instead of gliding when the user prefers reduced motion. Entrance animations, the particle field and the sidebar stagger also stop under `prefers-reduced-motion: reduce`.

## Add or change a theme

1. Define the semantic variables in `src/styles/globals.css` under a class.
2. Add the id to `Theme` and `ResolvedTheme` in `src/types/theme.ts`.
3. Handle the class in `src/app/providers/ThemeProvider.tsx`.
4. Add the id to the whitelist in the bootstrap script in `src/app/layout.tsx`.
5. Add the option to the surface list in `src/features/settings/SettingsPage.tsx`.
6. Update `design-system/tokens/colors.json` and `design-system/tokens/motion.json` if the palette or motion scale changes.
7. Add an assertion to `e2e/theme-system.spec.ts`.

## Verify

```bash
npm run typecheck
npm run lint
npm run build
npx playwright test e2e/theme-system.spec.ts
```

## Files

- `src/app/layout.tsx` - bootstrap script and default class.
- `src/app/providers/ThemeProvider.tsx` - state, storage and DOM sync.
- `src/types/theme.ts` - theme unions.
- `src/styles/globals.css` - semantic variables and gradient presets.
- `src/lib/motion-tokens.ts` - luxury motion values.
- `src/components/ui/MotionPrimitives.tsx` - `AnimatedTabs` indicator.
- `src/features/settings/SettingsPage.tsx` - the picker.
- `e2e/theme-system.spec.ts` - persistence and reduced-motion checks.
