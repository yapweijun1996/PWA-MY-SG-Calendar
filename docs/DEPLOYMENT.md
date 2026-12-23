# GitHub Pages Deployment

## Scope

The owner authorized publication of the calendar preview alongside the existing
documentation website. The preview has incomplete holiday coverage and has not
passed all installed-device, accessibility or language acceptance gates.

Repository: [PWA-MY-SG-Calendar](https://github.com/yapweijun1996/PWA-MY-SG-Calendar).
Intended site: [project website](https://yapweijun1996.github.io/PWA-MY-SG-Calendar/).
Calendar preview: [open calendar](https://yapweijun1996.github.io/PWA-MY-SG-Calendar/calendar/).
The repository Pages API was read back with `build_type: workflow`.

## Build and publication

Use Node.js 24 in GitHub Actions; the package supports Node.js 22 or newer.
The project uses a pinned npm lockfile. Run `npm ci`, `npm run build`,
`npm run check`, `npm run check:app` and `npm run build:app`.

Source: `site/` plus the explicit public document allowlist in
`scripts/build-site.mjs`. Output: ignored `dist/`. Do not hand-edit output.
The site uses relative links for the repository subpath. It requires no API keys,
runtime JavaScript, external fonts, analytics, database or service worker.

Only selected project documents become HTML. Agent governance, KB preference
records, local task history and unrelated files are not copied into the website.
The documentation build emits `build.json` with the full source commit. After the
documentation allowlist check, the workflow copies only the built `dist-app/`
output into `dist/calendar/`. The application build embeds `GITHUB_SHA` as its
build ID. The relative Vite base keeps app assets and worker scope under the
repository subpath. No repository source, unpublished research or local artifacts
are copied to the published directory.

## Workflow

**GitHub Actions is not in use** (owner decision, 2026-12-18, billing issues). `.github/workflows/pages.yml`
only has a manual `workflow_dispatch` trigger, so pushes and pull requests start no run. Do not dispatch it or
re-enable its push and pull_request triggers unless the owner says Actions can be used again.

**Publishing now** (owner-approved 2026-12-18): Pages serves the `gh-pages` branch (root), not a workflow
(Settings, Pages, Source: Deploy from a branch). `scripts/publish-gh-pages.sh` builds the documentation site
and the app with `CALENDAR_BUILD_ID` set to the commit, assembles `dist/` with the app at `/calendar/`, and
force-pushes it as one commit to `gh-pages`, which starts a Pages build. With the GitHub CLI installed it also requests one. `gh-pages` holds only build
output and is replaced on every publish; never edit it by hand. Run `npm run verify` first, publish only from a
clean `main`, and publish only when the owner asks. Afterwards delete `dist/calendar`, or `npm run check` fails
on the extra folder. GitHub itself still runs its built-in
`pages-build-deployment` job for a branch source; that is not a workflow in this repository.

First publish: commit `b67f952`, 2026-12-18; `build.json` and the app bundle on the live site carry that
commit, and the data manifest, service worker and WASM files answered HTTP 200. Later
publish: `627f3ad`, 2026-12-23, the tear-off sheet ([checks](TESTING.md)).
`build.json` on the live site always names the current one.

This repository is public. Before a push, check what the new commits reveal, earlier versions included: files
without a licence, keys and private data. School holiday dates stay in files that Git ignores. To go back to workflow
deployment, set the Pages source to "GitHub Actions" and re-enable the workflow triggers.

Local gate: `npm run verify` runs the documentation checks, `check:app`, the browser suites in installed Chrome
and the PWA tests. When Actions was used, its browser and PWA steps passed on hosted runners in 4 of 5 runs of
one commit; the failure was an unexplained 5 s timeout in the update check.

The workflow follows [GitHub's custom Pages workflow contract](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
Do not run the `gh-pages` publish and a Pages workflow deployment at the same time for the same site.

## Verification and recovery

Local checks validate the nine generated documentation pages, links, build identity
and publication allowlist before app assembly. Live verification must compare
`build.json` and the app's build ID with the pushed SHA, open the calendar at the
actual subpath, load its data and verify the worker and warm offline reload.
Workflow success alone is not proof of the correct live artifact.

For recovery, revert the specific bad site change through an authorized focused
commit, rebuild and redeploy. Do not force-push or erase unrelated work. For the
first release there is no previous published artifact to roll back to; preserve
the first accepted commit as the subsequent recovery baseline.

Do not present desktop browser checks as installed-device or screen-reader acceptance.
