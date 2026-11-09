# REXORA — ICONOGRAPHY & VISUAL ASSETS SPECIFICATION
## Lucide Icon Standards, Sizing Scales, Stroke Weights, and Social Platform Brand Guidelines

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Icon Engine:** Lucide React (`lucide-react`)  

---

## 1. Icon Library Standard: Lucide React

Rexora selects **Lucide Icons** as its exclusive UI icon library. Lucide provides over 1,400 consistent, optically balanced vector glyphs designed specifically for high-density SaaS interfaces.

### 1.1 Non-Negotiable Icon Rules
1. **No Mixed Icon Sets:** Do not mix FontAwesome, Feather, Heroicons, or Material Icons with Lucide.
2. **No Emojis as Functional UI Icons:** Emojis are strictly prohibited as interface icons (e.g. navigation or buttons); emojis may only appear inside user-authored post copy or comments.
3. **Consistent Stroke Weight:** Standard UI icons enforce a stroke width of **1.75px** (or **1.5px** in dense tables). Active navigation icons may increase to **2.0px**.

---

## 2. Icon Sizing & Sizing Tokens

| Token | Dimension | Stroke Width | Primary Application |
| :--- | :---: | :---: | :--- |
| **`icon-xs`** | `14px × 14px` | `1.5px` | Table sort indicators, inline badge icons, micro helper chips |
| **`icon-sm`** | `16px × 16px` | `1.75px` | Form field icons, button secondary icons, dropdown item icons |
| **`icon-md`** | `20px × 20px` | `1.75px` | Standard navigation menu icons, top header action buttons |
| **`icon-lg`** | `24px × 24px` | `2.0px` | Bento KPI card category icons, modal header icons |
| **`icon-xl`** | `32px × 32px` | `2.0px` | Empty state illustrations, major status callouts |

---

## 3. Social Platform Brand Assets & Official Marks

Rexora interfaces directly with YouTube, Instagram, and Facebook. To protect brand compliance and prevent account suspension, platform icons must follow official brand guidelines:

### 3.1 YouTube Brand Icon
- **Vector Source:** Official YouTube Play Triangle glyph.
- **Brand Red:** `#FF0000` (Pantone 186 C).
- **Dark Mode Treatment:** Red play button container with white triangle (`#FFFFFF`). Never recolor the YouTube icon to teal or green.

### 3.2 Instagram Brand Icon
- **Vector Source:** Official Instagram Camera Glyph.
- **Brand Gradient:** `radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)`.
- **Solid Fallback:** `#E1306C` (Instagram Magenta).
- **Dark Mode Treatment:** White camera outline inside gradient square tile (`rounded-xl`).

### 3.3 Facebook Brand Icon
- **Vector Source:** Official Facebook "f" circle glyph.
- **Brand Blue:** `#1877F2`.
- **Dark Mode Treatment:** Circular blue container with pure white "f".

### 3.4 Platform Status Dot Indicators
When displaying connected channel status in dense tables or chips, a mini color dot (6px) precedes the channel handle:
- YouTube: Red dot `#FF0000`
- Instagram: Magenta dot `#E1306C`
- Facebook: Blue dot `#1877F2`
- General Health: Emerald pulse dot `#20C878`
