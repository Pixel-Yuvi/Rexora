# REXORA — ANIMATION & MOTION SPECIFICATIONS
## Physics-Based Transitions, Spring Ergonomics, Staggered Entrances, and Reduced-Motion Standards

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `review-animations` (Emil Kowalski Physics Guidelines)  

---

## 1. Core Motion Philosophy

Motion in Rexora is functional, purposeful, and rapid. It communicates spatial orientation, reinforces cause-and-effect relationships, and confirms user intent without slowing down high-velocity operators.

### 1.1 Non-Negotiable Motion Tenets
1. **No Gratuitous Loops:** Never run continuous JavaScript animation loops or oscillating background effects that consume GPU cycles.
2. **Sub-300ms Transitions:** Every interactive transition completes in under `300ms` (standard micro-interactions in `150ms`).
3. **Physics Over Fixed Durations:** Physical layout elements (drawers, modals, calendar chips) utilize spring damping rather than linear or ease-in-out curves.
4. **Universal Reduced-Motion Honor:** Strictly bypass all animations when `prefers-reduced-motion: reduce` is detected.

---

## 2. Spring Physics & Easing Constants

```typescript
// Framer Motion Spring Configuration Tokens
export const RexMotion = {
  // Snappy interaction for small UI controls (buttons, tooltips, tags)
  snappy: {
    type: 'spring',
    stiffness: 400,
    damping: 30,
    mass: 0.8
  },
  
  // Standard layout movement (Detail Drawer slide-over, modal zoom)
  layout: {
    type: 'spring',
    stiffness: 300,
    damping: 28,
    mass: 1.0
  },
  
  // Drag and drop calendar post chip settling
  dragDrop: {
    type: 'spring',
    stiffness: 350,
    damping: 25,
    mass: 1.0
  },
  
  // Smooth CSS easing for colors and opacity
  easeHover: 'cubic-bezier(0.16, 1, 0.3, 1)',
  durationFast: '150ms',
  durationNormal: '250ms'
};
```

---

## 3. Specific Component Motion Contracts

### 3.1 Contextual Detail Drawer Slide-Over
- **Entrance:** Slides in along the X-axis from `translateX(100%)` to `translateX(0)` with Framer Motion `layout` spring.
- **Exit:** Slides out to `translateX(100%)` in `200ms ease-in`.
- **Underlying Content:** Content area remains stationary; table does not flicker or unmount.

### 3.2 Modal Dialog Entrance
- **Backdrop:** Fades in from `opacity: 0` to `opacity: 1` in `150ms ease-out`.
- **Container:** Scales up from `scale(0.96), translateY(8px)` to `scale(1), translateY(0)` with `snappy` spring.

### 3.3 Bento Card Entrance (Staggered Load)
- When a page mounts, Bento cards animate in with a subtle upward fade (`opacity: 0, translateY(12px)` to `opacity: 1, translateY(0)`).
- **Stagger Timing:** `0.04s` stagger delay per card, completing the entire dashboard entrance within `250ms`.

### 3.4 Shimmering Skeleton Loading
- When data is fetching, cards render a subtle SVG shimmer wave traversing left-to-right (`rgba(27, 50, 49, 0.2)` to `rgba(35, 199, 173, 0.1)` to `rgba(27, 50, 49, 0.2)`) across a 1.5s duration.

---

## 4. Reduced-Motion Accessibility Implementation

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```
In React components using Framer Motion, transitions automatically bind to `useReducedMotion()`:
```tsx
import { useReducedMotion } from 'framer-motion';

export function DetailDrawer({ isOpen, children }) {
  const shouldReduceMotion = useReducedMotion();
  const transition = shouldReduceMotion ? { duration: 0 } : RexMotion.layout;
  // ...
}
```
