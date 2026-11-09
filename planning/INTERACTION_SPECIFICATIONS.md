# REXORA — APPLICATION INTERACTION SPECIFICATIONS
## Master Interaction Contracts, Micro-Interactions, Feedback Rules, and Keyboard Navigation Architecture

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Application-Wide Interaction Philosophy

Rexora's interaction model adheres to three core design laws:
1. **Zero Layout Shift (CLS < 0.05):** All state updates (open drawers, expand accordions, filter rows) animate with fixed spatial reservations. Components never push layout elements unexpectedly.
2. **Deterministic Feedback Loop:** Every user trigger receives feedback within 50ms: visual hover state $\rightarrow$ active depression $\rightarrow$ loading ring/skeleton $\rightarrow$ success confirmation.
3. **Keyboard Parity:** Every operation accessible via mouse or touch is 100% executable using standard keyboard combinations.

---

## 2. Navigation & View Transitions

### 2.1 Sidebar Collapse & Expand
- **Trigger:** Click toggle button at bottom of sidebar or press `⌘B` (`Ctrl+B`).
- **Transition Duration:** 200ms ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Behavior:**
  - Expanded (240px) $\rightarrow$ Collapsed (68px): Labels fade out (`opacity: 0` in 80ms), sidebar container smoothly reduces width, navigation icons re-center.
  - Hovering over a collapsed icon displays an elevated floating tooltip (dark surface `#101E1F`, 1px teal border `#23C7AD/30`, font-size 12px, 8px padding) positioned 12px to the right of the rail.

### 2.2 Client-Side Route Transitions
- **Speed:** Instantaneous DOM hydration (<100ms) with zero full-page white flashes.
- **Visual Cue:** Thin 2px emerald progress bar along the very top edge of the browser viewport (`#14B88A`, indeterminate animation) while asynchronous data chunks load.

---

## 3. Global Search & Command Palette (`⌘K`)

### 3.1 Invocation & Ergonomics
- **Activation:** Pressing `⌘K` (Mac) or `Ctrl+K` (Windows) anywhere in the application, or clicking the search bar in the top header.
- **Overlay:** Elevated floating card (width: 640px, centered horizontally, `top: 15%`), background `#0A1415`, border 1px solid `#23C7AD/40`, box shadow `0 20px 40px rgba(0,0,0,0.6)`. Backdrop blurred with `#05090B/80`.
- **Focus:** Immediate autofocus on the search input field with text cursor active.

### 3.2 Search Entity Grouping & Permission Filtering
Results are queried asynchronously with a 150ms debounce and grouped into categorized sections:
1. **Pages & Routes:** Overview, Calendar, Content Studio, Analytics, Media Vault, Settings.
2. **Social Channels:** YouTube @SummitHQ, Instagram @summitgear, Facebook Page.
3. **Posts & Drafts:** Matches against caption text, hashtags, or post IDs.
4. **Media Assets:** Matches against file names, tags, and folder names.
5. **Team Members:** Matches against member full names and email addresses.

*RBAC Security Rule:* Search queries execute against PostgreSQL Row Level Security (RLS). A `Viewer` will never see internal Team Members or Drafts in their search results.

### 3.3 Keyboard Navigation in Palette
- `Down Arrow` (`↓`) / `Up Arrow` (`↑`): Moves active highlight cursor between items.
- `Enter`: Selects highlighted item, dismisses palette, and navigates immediately.
- `Escape`: Closes palette without action and returns focus to previous element.

---

## 4. Multi-Facet Filter Bars & Platform Selectors

### 4.1 Platform Toggle Pills
- **Visual Appearance:** Pill buttons with official platform brand icons (YouTube red, Instagram gradient/purple, Facebook blue).
- **Interaction:** Multi-select toggle. Clicking a pill toggles its active state (`bg-[#101E1F] border-[#23C7AD] text-white`). 
- **Filter Query Sync:** Toggling updates URL query parameter: `?platforms=youtube,instagram`. Clearing all selections automatically reverts to "All Platforms".

### 4.2 Date Range Picker
- **Preset Options:** `Today`, `Last 7 Days`, `Last 30 Days`, `Last 90 Days`, `This Month`, `Custom Range`.
- **Custom Calendar Popover:** Dual-month interactive calendar. Clicking start date highlights day; hovering over subsequent days creates a teal trail highlight (`rgba(35, 199, 173, 0.15)`); clicking end date locks range.

---

## 5. Sortable Data Tables & Dense Grids

### 5.1 Sticky Headers & Multi-Column Sorting
- **Header Geometry:** Sticky at `top: 0` relative to the table container with background `#0A1415/95` and 1px border-b `rgba(255,255,255,0.08)`.
- **Sort Indicators:** Column headers display subtle dual-caret icons. Clicking toggles between:
  1. Descending (`↓` highlighted in `#23C7AD`)
  2. Ascending (`↑` highlighted in `#23C7AD`)
  3. Default Natural Sort (both carets dimmed)

### 5.2 Row Hover & Selection
- **Hover State:** Row background smoothly transitions to `#101E1F` with cursor `pointer`.
- **Selection:** Checkbox column allows selecting single rows or "Select All on Page". Selecting ≥1 row reveals a floating bulk action bar at the bottom center of the viewport (Actions: "Bulk Schedule", "Move to Folder", "Delete Selected").

---

## 6. Contextual Slide-Over Drawer (32% Desktop Viewport)

### 6.1 Mechanical Contract
- **Width:** Exactly 32% of desktop viewport (`min-width: 440px`, `max-width: 580px`).
- **Position:** Fixed to the right edge (`right: 0`, `top: 64px`, `height: calc(100vh - 64px)`), `z-index: 30`.
- **Animation:** Slides smoothly from right using CSS transform `translateX(0)` (duration 240ms, easing `cubic-bezier(0.16, 1, 0.3, 1)`).
- **URL Synchronization:** Opening drawer sets `?drawer=<entityType>-<id>` in URL search params without a page reload. Closing drawer cleans query param.
- **Non-Blocking Operation:** Backdrop is subtle (`rgba(0,0,0,0.2)`) on large screens (≥1440px), allowing the user to interact with or scroll the underlying table while viewing details. On screens <1440px, a full click-to-dismiss backdrop is applied.

---

## 7. Confirmation Dialogs & Destructive Action Modals

### 7.1 Hierarchy & Focus Trap
- **Usage:** Reserved strictly for high-consequence, irreversible operations (e.g. deleting a workspace, revoking account credentials, permanently removing media).
- **Focus Management:** Focus is trapped inside the dialog using `FocusTrap`. Background scrolling is disabled (`overflow: hidden` on body).
- **Destructive Confirmation Rule:** To prevent accidental deletion of critical entities, the user must explicitly type the entity name or the word `"DELETE"` into a verification input before the red "Confirm Deletion" button unlocks.

---

## 8. Toast Notifications & System Alerts

### 8.1 Behavior & Positioning
- **Placement:** Top-right corner of viewport (`top: 24px`, `right: 24px`), stacked vertically with 8px spacing.
- **Dismissal:** Automatically dismisses after 4,000ms. Hovering over a toast pauses the auto-dismiss timer.
- **Undo Capability:** Destructive actions (e.g. "Draft moved to Trash") provide an inline **"Undo"** button within the 4-second window.
- **Accessibility:** Container possesses `role="region" aria-label="Notifications"`, each toast rendered with `aria-live="polite"`.

---

## 9. Global Keyboard Shortcuts Contract

| Shortcut | Context | Target Operation |
| :--- | :--- | :--- |
| `⌘K` / `Ctrl+K` | Global | Open / Close Command Palette Search |
| `⌘W` / `Ctrl+W` | Global | Open Workspace Switcher Dropdown |
| `⌘B` / `Ctrl+B` | Global | Toggle Sidebar Navigation Collapse |
| `⌘N` / `Ctrl+N` | Global | Open Content Studio Composer (+ New Post) |
| `⌘Enter` / `Ctrl+Enter`| Form / Studio / Chat | Submit Post / Send Message / Save Changes |
| `Esc` | Modal / Drawer / Palette| Dismiss active overlay and restore focus |
| `J` / `K` | Data Tables / Feeds | Move active row focus Down / Up |
| `X` | Data Tables | Toggle selection checkbox of highlighted row |
| `?` | Global | Display Keyboard Shortcuts Cheat Sheet Modal |

---

## 10. Drag-and-Drop Operations & Physics

### 10.1 File Upload Dropzone
- **Hover Over:** Dragging an image or video file over the browser window activates a full-screen dashed border overlay `#23C7AD` with text: *"Drop files anywhere to upload to Media Vault"*.
- **Validation:** Instant client-side inspection of MIME type and file size. Disallowed files (e.g. `.exe`, `.pdf` into post media) reject immediately with a red alert banner.

### 10.2 Calendar Drag-and-Drop Post Rescheduling
- **Pick Up:** Clicking and dragging a scheduled post pill elevates its z-index (`z-index: 50`), rotates the element by `2deg`, and renders an elevated shadow (`box-shadow: 0 10px 25px rgba(0,0,0,0.5)`).
- **Snap Target:** Valid date cells highlight with a teal outline `#23C7AD`.
- **Drop & Optimistic Update:** Dropping the pill snaps it instantly into the new date cell. An optimistic API request dispatches in the background. If the request fails (e.g. network disconnect), the pill springs back to its original slot with a red warning toast.
