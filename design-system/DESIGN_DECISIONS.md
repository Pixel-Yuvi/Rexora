# REXORA — ARCHITECTURAL DESIGN SYSTEM DECISIONS
## Non-Negotiable System Contracts, Technology Bindings, Color Tokens, and Interaction Standards

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  

---

## 1. Summary of Architectural Design Decisions

```
===================================================================================================
DECISION ID   TITLE                                      GOVERNING PRINCIPLE             STATUS
===================================================================================================
DSD-01        Dark Obsidian Sovereign Default            Reference A (01-primary)        APPROVED
DSD-02        Dual-Theme Independent Engineering         Reference B (02-aniq)           APPROVED
DSD-03        12-Column Bento Grid Structure             Aniq-UI Layout Standards       APPROVED
DSD-04        Contextual 32% Inspection Drawer           Reference A (ORD-AA908233)      APPROVED
DSD-05        Universal Bull Horns Logo Preservation     Prompt 00 Brand Identity        APPROVED
DSD-06        Inter & JetBrains Mono Typographic Engine  WCAG 2.2 Legibility Standards   APPROVED
DSD-07        Lucide React Vector Icon Standard          Zero Emojis for Functional UI   APPROVED
DSD-08        Framer Motion Physics-Based Spring Engine  Review Animations Skill         APPROVED
===================================================================================================
```

---

## 2. Granular Decision Records

### Decision DSD-01: Dark Obsidian Sovereign Default & Rejection of Aniq Orange
- **Context:** Reference A features a rich obsidian black surface (`#05090B`) with subtle teal ambient lighting, while Reference B (Aniq-UI) features vibrant orange accents (`#F97316`).
- **Decision:** Establish `#05090B`, `#0A1415`, and `#101E1F` as Rexora's core dark surfaces. Sovereign brand accents are strictly Teal (`#23C7AD`) and Emerald (`#14B88A` / `#20C878`). Aniq's orange accent is explicitly rejected except for high-visibility warning states (`#EBAF54`).

### Decision DSD-02: Dual-Theme Independent Engineering
- **Context:** Many platforms invert dark colors naively into blinding pure white backgrounds with unreadable low-contrast pastel text.
- **Decision:** Independently design the Light Theme (`#F4F8F7` canvas, `#FFFFFF` cards, `#081314` text, `#0D9488` teal) so that every pairing exceeds 4.5:1 contrast without simple mathematical color inversion.

### Decision DSD-03: Contextual 32% Inspection Drawer Over Modal Traps
- **Context:** Incumbent social schedulers (Hootsuite, Sprout Social) lock users inside full-screen modals to inspect post details, destroying table scroll context.
- **Decision:** Pinned 32% contextual slide-over drawer (`width: 340px`) inspired by Reference A. Tapping or using arrow keys to browse table rows updates the drawer dynamically while keeping the table in view.

### Decision DSD-04: Universal Bull Logo as Permanent Sovereign Mark
- **Context:** User provided `rexora-logo-universal.png` in Prompt 00 (handcrafted white geometric "R" with bull horns on crimson).
- **Decision:** Preserve this symbol permanently. Generate production SVG vectors (`rexora-icon.svg`, `rexora-mark.svg`, `rexora-logo-horizontal.svg`). The crimson accent (`#DC2626` / `#E65C69`) is formally integrated for the brand icon, live alerts, and emergency freeze states.
