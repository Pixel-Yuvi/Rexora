# REXORA — Git History Rewrite Procedure

**Status: NOT EXECUTED.** This is a written procedure. Running it changes every commit SHA and requires a force-push. Do not start it without an explicit yes from the owner.

## Why you may want this

The current tree no longer contains the 19 personal screenshots or the pre-sanitised documents. They are still reachable in commits up to `ee5f87d`. Anyone who clones the repository can find them.

## What this procedure does

1. Removes `Images se download kro/` from every commit.
2. Removes `design/references/`, `research/`, `design/screenshots/` from every commit.
3. Rewrites author and committer emails that contain a personal address.
4. Optionally replaces personal strings inside old document revisions.

## Preconditions

- [ ] Owner approval in writing.
- [ ] Nobody else has work in progress on this repository.
- [ ] A full mirror backup exists outside the working folder.
- [ ] You accept that every commit SHA changes and every clone must be re-fetched.

## Preparation

```bash
# 1. Mirror backup (outside the project folder)
git clone --mirror https://github.com/Pixel-Yuvi/Rexora.git rexora-backup.git

# 2. Install git-filter-repo (Python tool)
python -m pip install --user git-filter-repo

# 3. Work on a fresh clone, never the live folder
git clone https://github.com/Pixel-Yuvi/Rexora.git rexora-rewrite
cd rexora-rewrite
```

## Rewrite

```bash
# Remove the personal image folder and the reference/research folders from all history
git filter-repo \
  --path "Images se download kro" \
  --path design/references \
  --path research \
  --path design/screenshots \
  --invert-paths

# Remove a personal identity from commit metadata
git filter-repo --mailmap <(printf '%s\n' \
  "Rexora Maintainer <noreply@users.noreply.github.com> <personal-address@example.com>")
```

## Verify before pushing

```bash
git log --all --oneline | wc -l          # commit count is unchanged
git log --all --name-only --diff-filter=A -- "Images se download kro" | wc -l   # expect 0
git rev-list --objects --all | grep -i "instagram" | wc -l                      # expect 0
```

## Push (destructive, needs approval)

```bash
git push --force --all
git push --force --tags
```

## After a rewrite

1. Every collaborator must delete and re-clone.
2. Open pull requests must be re-based or re-opened.
3. GitHub keeps unreachable objects for a while. To remove them sooner, ask GitHub Support to run garbage collection on the repository.
4. Any URL pinned to an old commit SHA breaks.

## Safer alternative

If the goal is only to stop the images being *found*, you can leave history alone and accept that the images stay in old commits. That is what the current state does. A rewrite is stronger, but it is destructive and irreversible.
