#!/usr/bin/env bash
set -euo pipefail

# Give every compatible agent the same skills from one user-wide store.
#
# Older versions of this script created one junction per skill inside every
# agent home. That produced hundreds of links and several copies of each
# skill. The store is now consolidated once, and each agent home is one
# junction to it. The work is done by scripts/skills-consolidate.mjs so that
# Windows, macOS and Linux behave the same way.
#
# Usage:
#   scripts/setup-agents.sh            # show the plan
#   scripts/setup-agents.sh --apply    # consolidate and link

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "node is required to consolidate skills." >&2
  exit 1
fi

node "$REPO_ROOT/scripts/skills-consolidate.mjs" "$@"
