#!/usr/bin/env bash
set -euo pipefail

# Registers Rexora and reference-downloads skills/plugins globally for Antigravity 2.0,
# Claude Code, Codex, Cursor, and generic .agents-compatible tools on macOS/Linux.

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOME_DIR="${HOME%/}"
SKILLS_MANIFEST="$REPO_ROOT/.agents/skills.json"
PLUGINS_MANIFEST="$REPO_ROOT/.agents/plugins.json"

to_agy_path() {
  local abs="$1"
  if [[ "$abs" == "$HOME_DIR/"* ]]; then
    printf '~/%s' "${abs#"$HOME_DIR/"}"
  else
    printf '%s' "$abs"
  fi
}

python3 - "$REPO_ROOT" "$HOME_DIR" "$SKILLS_MANIFEST" "$PLUGINS_MANIFEST" <<'PY'
import json
import os
import sys

repo_root, home_dir, skills_manifest, plugins_manifest = sys.argv[1:5]

def to_agy_path(abs_path: str) -> str:
    if abs_path.startswith(home_dir + "/"):
        return "~/" + abs_path[len(home_dir) + 1:]
    return abs_path

def merge_manifest(target_path: str, new_entries: list[dict]) -> None:
    data = {"entries": []}
    if os.path.exists(target_path):
        with open(target_path, "r", encoding="utf-8") as f:
            raw = f.read().strip()
            if raw:
                data = json.loads(raw)
                data.setdefault("entries", [])
    seen = {
        (e.get("path"), tuple(e.get("include_only", [])), tuple(e.get("exclude", [])))
        for e in data["entries"]
    }
    for e in new_entries:
        key = (e.get("path"), tuple(e.get("include_only", [])), tuple(e.get("exclude", [])))
        if key not in seen:
            data["entries"].append(e)
            seen.add(key)
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    with open(target_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")
    print(f"Updated {target_path}")

skill_dirs = []
agy_skills = []

ws_skills = os.path.join(repo_root, ".agents", "skills")
if os.path.isdir(ws_skills):
    skill_dirs.append(ws_skills)
    agy_skills.append({"path": to_agy_path(ws_skills)})

if os.path.exists(skills_manifest):
    with open(skills_manifest, "r", encoding="utf-8") as f:
        for e in json.load(f).get("entries", []):
            abs_p = os.path.join(repo_root, e["path"])
            if os.path.isdir(abs_p):
                skill_dirs.append(abs_p)
                obj = {"path": to_agy_path(abs_p)}
                for k in ("include_only", "exclude"):
                    if k in e:
                        obj[k] = e[k]
                agy_skills.append(obj)

agy_plugins = []
if os.path.exists(plugins_manifest):
    with open(plugins_manifest, "r", encoding="utf-8") as f:
        for e in json.load(f).get("entries", []):
            abs_p = os.path.join(repo_root, e["path"])
            if os.path.isdir(abs_p):
                obj = {"path": to_agy_path(abs_p)}
                for k in ("include_only", "exclude"):
                    if k in e:
                        obj[k] = e[k]
                agy_plugins.append(obj)

gemini_cfg = os.path.join(home_dir, ".gemini", "config")
merge_manifest(os.path.join(gemini_cfg, "skills.json"), agy_skills)
merge_manifest(os.path.join(gemini_cfg, "plugins.json"), agy_plugins)

agent_targets = [
    os.path.join(home_dir, ".claude", "skills"),
    os.path.join(home_dir, ".codex", "skills"),
    os.path.join(home_dir, ".cursor", "skills"),
    os.path.join(home_dir, ".agents", "skills"),
]

linked = 0
skipped = 0
for target_root in agent_targets:
    os.makedirs(target_root, exist_ok=True)
    for src_root in skill_dirs:
        for name in sorted(os.listdir(src_root)):
            src = os.path.join(src_root, name)
            if not os.path.isfile(os.path.join(src, "SKILL.md")):
                continue
            dst = os.path.join(target_root, name)
            if os.path.lexists(dst):
                skipped += 1
                continue
            os.symlink(src, dst)
            linked += 1

print(f"Done. Linked {linked} skill symlinks across agent homes (skipped {skipped} existing).")
PY
