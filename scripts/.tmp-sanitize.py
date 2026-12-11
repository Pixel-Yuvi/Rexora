"""One-off sanitizer: remove personal + internal identifiers from tracked text files.
Run once, then delete. Prints counts only, never file contents."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REPLACEMENTS: list[tuple[str, str, str]] = [
    # (needle, replacement, label)
    ("file:///C:/Users/Yuvraj/Desktop/Project/Rexora/", "", "file-uri-prefix"),
    ("file:///C:/Users/Yuvraj/Desktop/Project/Rexora", "", "file-uri-prefix"),
    ("C:\\\\Users\\\\Yuvraj\\\\", "C:\\\\Users\\\\<user>\\\\", "win-path-backslash"),
    ("C:\\Users\\Yuvraj\\", "C:\\Users\\<user>\\", "win-path-backslash"),
    ("C:/Users/Yuvraj/", "C:/Users/<user>/", "win-path-slash"),
    ("C:\\\\Users\\\\Yuvraj", "C:\\\\Users\\\\<user>", "win-path-backslash"),
    ("C:\\Users\\Yuvraj", "C:\\Users\\<user>", "win-path-backslash"),
    ("C:/Users/Yuvraj", "C:/Users/<user>", "win-path-slash"),
    ("Yuvraj Verma (Sandbox)", "Demo Owner (Sandbox)", "name-variant"),
    ("Yuvraj Verma", "Demo Owner", "full-name"),
    ("yuvraj@rexora.io", "owner@example.com", "personal-email"),
    ("uvrajgaming237@gmail.com", "owner@example.com", "personal-gmail"),
    ("uvrajgaming", "owner", "gmail-localpart"),
    ("kndyzyvzsflqywygqgep", "your-project-ref", "supabase-project-ref"),
    ("8cc8c297-711a-410d-b752-12116d664c81", "<netlify-site-id>", "netlify-site-id"),
    ("6b150e10dbfb615d29fe6702", "<deploy-id>", "netlify-deploy-id"),
    ("6af3078cd88e67582773bba7", "<deploy-id>", "netlify-deploy-id"),
    ("Yuvraj", "the owner", "first-name"),
    ("yuvraj", "owner", "first-name-lower"),
]

SKIP_DIRS = {".git", "node_modules", "dist", ".next", "test-results", ".tmp"}
SKIP_SUFFIX = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf", ".zip",
    ".woff", ".woff2", ".ttf", ".otf", ".mp4", ".webm", ".mp3", ".wav",
    ".tsbuildinfo",
}


def tracked_files() -> list[Path]:
    out = subprocess.run(
        ["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True
    ).stdout.decode("utf-8", "replace")
    files = []
    for rel in out.split("\0"):
        if not rel:
            continue
        p = ROOT / rel
        if not p.is_file():
            continue
        if any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            continue
        if p.suffix.lower() in SKIP_SUFFIX:
            continue
        files.append(p)
    return files


def main() -> int:
    counts: dict[str, int] = {}
    touched = 0
    for path in tracked_files():
        try:
            original = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        updated = original
        for needle, repl, label in REPLACEMENTS:
            if needle in updated:
                counts[label] = counts.get(label, 0) + updated.count(needle)
                updated = updated.replace(needle, repl)
        if updated != original:
            path.write_text(updated, encoding="utf-8", newline="")
            touched += 1
    print(f"files changed: {touched}")
    for label, n in sorted(counts.items()):
        print(f"  {label}: {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
