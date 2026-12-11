# REXORA — Blender Agent Setup & Verification Report

**Last Verified:** 2026-12-08  
**Project Root:** `C:\Users\<user>\Desktop\Project\Rexora`

---

## 1. Local Discovery (~1 MB Blender Repository Search)

An exhaustive recursive scan across `Downloads`, `Desktop`, `Documents`, `C:\Users\<user>`, `D:\`, `E:\`, `C:\Users\<user>\Desktop\Project`, and `Rexora` confirmed:

- **No standalone ~1 MB local Blender repository** exists on disk.
- Only `reference-downloads/CLI-Anything/blender` (`348.3 KB`) and `C:\Users\<user>\.agents\skills\cli-anything-blender` (`8.3 KB`) were previously present.
- Blender desktop application binary (`Program Files\Blender Foundation`) is **not installed** on this machine.

---

## 2. Evaluated Public Repositories & License Gate

| Repository | Size | License | Status | Decision |
| :--- | :--- | :--- | :--- | :--- |
| `oh-ashen-one/blender-agent-skills` | `52 KB` repo / `108.6 KB` non-git | **MIT** | `LICENSE` verified | **Installed** (`reference-downloads/blender-agent-skills`) |
| `zq940222/blender-mcp-skill` | `24 KB` repo / `55.7 KB` non-git | **Apache-2.0** (+ `NOTICE`) | `LICENSE` verified | **Installed** (`reference-downloads/blender-mcp-skill`) |
| `remiehneppo/blender-skills` | N/A | **No License** | Missing OSI license | **Rejected** |

---

## 3. Configuration & Skill Registration

1. Registered both verified skill roots in `C:\Users\<user>\Desktop\Project\Rexora\.agents\skills.json`:
   - `reference-downloads/blender-agent-skills`
   - `reference-downloads/blender-mcp-skill/skills`
2. Installed & synced 3 curated skills into global `C:\Users\<user>\.agents\skills\`:
   - `blender`
   - `blender-staged-scene-construction`
   - `blender-mcp-isolated-sessions`
   - *(Along with pre-existing `cli-anything-blender`)*

---

## 4. Verification Results

- **Harmless Python Syntax Verification:** `python -m py_compile` on bundled Blender skill Python helpers passed (`rc=0`).
- **Live Render Boundary:** Headless Blender scene rendering (`blender --background`) cannot execute yet on this host because Blender itself is not installed; install Blender 4.x+ (`winget install BlenderFoundation.Blender`) when 3D scene batch rendering is needed.
