# REXORA — DEMO MODE & SIMULATION LAYER SPECIFICATION
## Ground State Prompt 06 Architecture Guide

---

### 1. Purpose of the Simulation Layer

Rexora's frontend is architected as an offline-first, highly reactive application that can be completely evaluated, tested, and demonstrated before connecting Supabase and Node/Express backends in Ground State Prompts 07–10.

To deliver authentic fidelity:
1. Every state mutation (creating a post, approving, scheduling, uploading media, sending chat messages) updates a centralized reactive store.
2. Changes persist directly into browser `localStorage` (`rexora_demo_store_v1`).
3. External integrations (OAuth token refresh, publish dispatches, AI hook generation, teammate chat responses) run through high-fidelity local simulators with realistic latency.
4. Prominent **SIMULATION / DEMO** badges are placed on all simulated OAuth and dispatch actions to preserve engineering integrity.

---

### 2. State Topography & Reactive Dispatch

The demo state is managed by `DemoStoreProvider` (`src/store/demo-store.tsx`) and accessed via the hook `useDemoStore()`.

```mermaid
flowchart TD
    LS[(LocalStorage: rexora_demo_store_v1)] <--> DSP[DemoStoreProvider]
    DSP --> OV[Overview Cockpit]
    DSP --> CS[Content Studio]
    DSP --> CAL[Content Calendar]
    DSP --> PT[Posts Repository Table]
    DSP --> AG[Approvals Gateway]
    DSP --> MV[Media Vault]
    DSP --> ACC[Connected Accounts]
    DSP --> TM[Team Directory]
    DSP --> CH[Team Chat]
    DSP --> NT[Notification Center]
    DSP --> RP[Executive Reports]
    DSP --> CD[Contextual Drawer]
```

#### State Synchronization Examples:
- **Creating a Post in Studio**: Dispatches `createPost({ status: 'pending_approval' })`.
  - The post appears immediately in the Posts Table and Calendar.
  - The Approvals Gateway badge increments on the sidebar.
  - An audit entry is appended to the Activity Trail.
  - A notification is sent to reviewers.
- **Approving a Post in Gateway**: Clicking "1-Click Approve & Schedule" calls `approvePost(id)`.
  - The post status flips to `scheduled`.
  - The Approvals badge decrements.
  - An approval confirmation notification is pushed.
  - The post pill on the Calendar turns cyan/teal.
- **Sending a Message in Chat**:
  - The user's message is immediately added to the stream.
  - A simulated teammate bot (e.g. Sarah Jenkins) responds after a 1.4-second delay.
- **Resetting State in Settings**:
  - Clicking "Reset Demo Data" purges `localStorage` and reloads the 50+ posts, 4 workspaces, 6 team members, and 90-day telemetry baseline.

---

### 3. Verification Instructions

To experience the interactive demo workflows:

1. **Start the Application Server**:
   ```bash
   npm run dev
   # Or preview production bundle:
   npm run build && npm run preview -- --port 4173
   ```
2. **Open in Browser**:
   Navigate to `http://localhost:5173/app/summit-agency/overview` (or `http://localhost:4173/...`).

3. **Verify Interactive Scenarios**:
   - **Scenario A (Content Creation)**: Go to `/app/summit-agency/studio`. Click "AI Hook Suggestions", select an asset via "Select from Vault", toggle Instagram & YouTube, and click "Submit for Review". Notice the success toast.
   - **Scenario B (Approval Gateway)**: Go to `/app/summit-agency/approvals`. Observe your newly submitted post at the top of the queue. Click "1-Click Approve & Schedule". Notice the badge count update.
   - **Scenario C (Calendar Inspection)**: Go to `/app/summit-agency/calendar`. See the newly scheduled post on November 15. Click the post pill to inspect it in the Contextual Drawer.
   - **Scenario D (Chat Simulation)**: Go to `/app/summit-agency/chat`. Type a message in `#campaign-winter-26` and hit Enter. Watch Sarah Jenkins auto-reply after 1.4 seconds.
   - **Scenario E (CSV Export)**: Go to `/app/summit-agency/reports` or `/app/summit-agency/analytics` and click "Download CSV". Verify that your browser downloads a real, formatted `.csv` document.
   - **Scenario F (Danger Zone Reset)**: Go to `/app/summit-agency/settings`, select "Danger Zone & Reset", and click "Reset Demo Data".
