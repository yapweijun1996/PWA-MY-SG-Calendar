#!/usr/bin/env bash
# Publishes the current commit to the live preview without GitHub Actions: builds the site and the app,
# assembles dist/ like the old workflow did, and force-pushes it as a single commit to the gh-pages branch.
# Pages serves that branch (Settings, Pages, Source: gh-pages, root). Run `npm run verify` first.
# Usage: scripts/publish-gh-pages.sh   (from a clean working tree on main)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || { echo "Working tree is not clean" >&2; exit 1; }
sha=$(git rev-parse HEAD)
[ -f app/public/wasm/calendar_wasm.wasm ] || { echo "Run npm run wasm:build first (the astronomy engine is missing)" >&2; exit 1; }
npm run build
CALENDAR_BUILD_ID=$sha npm run build:app
mkdir -p dist/calendar
cp -a dist-app/. dist/calendar/
test -f dist/calendar/index.html && test -f dist/calendar/sw.js && test -f dist/calendar/data/manifest.json
work=$(mktemp -d)
# The next publish starts a new gh-pages branch, so the local one must not stay behind.
trap 'git worktree remove --force "$work" 2>/dev/null || true; git branch -qD gh-pages 2>/dev/null || true' EXIT
git worktree add -q --detach "$work" HEAD
(
  cd "$work"
  git checkout -q --orphan gh-pages
  git rm -rfq .
  cp -a "$OLDPWD/dist/." .
  touch .nojekyll
  git add -A
  git commit -q -m "Publish build ${sha:0:7} (calendar and documentation preview)"
  git push --force origin gh-pages
)
# The push already starts a Pages build; the GitHub CLI, where installed, only asks for it again.
if command -v gh >/dev/null; then
  gh api -X POST "repos/$(gh repo view --json nameWithOwner -q .nameWithOwner)/pages/builds" >/dev/null
fi
echo "Published ${sha:0:7}. Check build.json and the bundle for the build ID once Pages has built it."
