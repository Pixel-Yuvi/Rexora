# REXORA — T3 Code Setup & Verification Report

**Last Verified:** 2026-12-08  
**Execution Policy:** Zero duplicate installs; reuse existing local `T3Tools.T3Code` installation.

---

## 1. Verification Summary

| Check | Result | Observed Evidence |
| :--- | :--- | :--- |
| Existing T3 Code binary | **Verified Present** | `C:\Users\Yuvraj\AppData\Local\Programs\t3code` (`0.1.14-nightly.20261202.5611`, confirmed by user) |
| Local Control Plane HTTP probe | **HTTP 200 OK** | `http://127.0.0.1:3773/` responded with `23,591` bytes |
| Winget upstream catalog check | **MIT Licensed** | `T3Tools.T3Code` (`0.1.15` upgrade available; left untouched to preserve active running state) |
| OpenCode integration inside T3 Code | **`status: "ready"`** | `OpenCode v2.4.2` detected in `C:\Users\Yuvraj\.t3\caches\opencode.json` with `540` models |
| Antigravity provider inside T3 Code | **`status: "warning"`** | Reports *Sign in with Google to use Antigravity* (`antigravity` `1.5.25`) |

---

## 2. How T3 Code Connects to Our Free Model + OpenCode + Rexora

1. **OpenCode (`2.4.2`)** inside T3 Code reads `C:\Users\Yuvraj\.config\opencode\opencode.json` (`ofm` provider -> `http://127.0.0.1:18900/v1`) authenticated via Windows User env `OFM_API_KEY`.
2. Opening `C:\Users\Yuvraj\Desktop\Project\Rexora` as a T3 Code project immediately exposes `ofm/*` free models cleanly without adding paid OpenAI/Anthropic keys.
3. Both **OpenCode** and **AI Council MCP** share the same OFM gateway without duplicating agent runtimes.
