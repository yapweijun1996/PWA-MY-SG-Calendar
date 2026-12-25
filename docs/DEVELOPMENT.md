# Development Guide

Status: implemented local application and maintenance workflow. Updated: 2026-11-12.

## Actual setup

The calendar foundation and documentation site share the root package and one npm
lockfile. Use Node.js 24 LTS (or the compatible range in `package.json`) and npm.
The local verification environment is recorded in TESTING. Install with `npm ci`;
on Windows use `npm.cmd` if PowerShell blocks the npm script shim.

| Command | Purpose |
| --- | --- |
| `npm run dev:app` | Local calendar at `http://127.0.0.1:5173` |
| `npm run typecheck:app` | Strict TypeScript checks without emitting files |
| `npm run lint:app` | ESLint checks of app source and Vite configuration |
| `npm run test:app` | Domain, pack, IndexedDB integration and entry tests |
| `npm run format` / `npm run format:check` | Prettier (single quotes, width 110; `.prettierrc.json`) over `app`, `scripts` and the configs |
| `npm run verify` | Everything a release needs, locally: site check, `check:app`, `test:browser`, `test:pwa`. This replaces CI, which is not in use |
| `npm run check:app` | Typecheck, lint, format check and test in sequence |
| `cargo test --release` | Experimental Rust `calendar-core` tests, including lunar, Saka/Hijri parity and solar term/moon phase checks against USNO and HKO samples in `tests/fixtures/` (needs Rust; not part of the app build or CI) |
| `npm run wasm:build` | Builds `calendar-wasm`, smoke-tests ABI 5, D60, A2–A4 research and A5 daily-deity records, then copies it to the git-ignored `app/public/wasm/` (needs Rust and the wasm32 target). Run it before `scripts/publish-gh-pages.sh`, which refuses to publish without the engine; without it the app still builds but the astronomy section shows "unavailable" |
| `node crates/calendar-wasm/bench.mjs` | Experimental Node measurement and correctness check of the built WASM |
| `npm run build:app` | Typecheck, build into `dist-app/`, then verify the shipped data packs against the built manifest |
| `npm run preview:app` | Serve the built app at `http://127.0.0.1:4175` |
| `npm run test:browser` | Build, start isolated dev/preview servers and test both in installed Chrome |
| `npm run test:pwa` | Offline, update and persistence scenarios |
| `npm run test:pwa` | Run `npm run wasm:build` first. Build N/N+1 in temporary directories; verify immediate offline touch reload, astronomy, D60 worker startup before and after update, planning, subpath updates, failure and multi-tab behavior |
| `npm run data:build` | Reproduce Chinese and combined MY/SG holiday packs from pinned HKO bytes, committed computed 2029–2036 lunar rows and curated facts; no network |
| `npm run icons:build` | Render the original SVG to PNG icons using local Chrome |
| `npm run licenses:build` | Regenerate dependency inventory and distributed license notices |
| `npm run build` | Existing documentation build into `dist/` |
| `npm run check` | Validate the built documentation website |

Run a build before its preview/check command. Ports are strict: an occupied port
produces an error rather than silently serving another URL. Stop a local server
with Ctrl+C. `preview:app` is a local inspection server, not a production host.
Browser tests require locally installed Google Chrome; they use a fresh automated
profile and leave user profiles alone. Stop manual app servers before running the
suite so its strict ports are free, or set `CALENDAR_E2E_DEV_PORT` and/or
`CALENDAR_E2E_PREVIEW_PORT` to unused local ports for `npm run test:browser` or
`npm run verify`. This does not change the normal manual server defaults.
Screenshots are generated in ignored `test-results/`; they are runtime evidence.
Approved design anchors remain in `design/`.

Month views and Red tear-off default to **Fit screen**; the Calendar size control in the
**Layout** panel switches to
**Scroll / larger calendar** and saves the choice with the other IndexedDB preferences.
The grid measures the space below its rendered weekday heading (including any masthead,
notices and wrapped toolbar) on resize, and leaves room for the legend and a poster's key so
they stay on the first screen. Rows have a 44px floor and can grow for text;
on short or zoomed screens the page or central desktop pane scrolls instead of clipping.
Fit prints event names in a cell only when the same measurement finds room for them (the grid
then carries `data-names`); narrower or shorter cells, Compact, Dense and Comparison keep dot markers.
Desktop navigation and day details have their own scroll areas. Red tear-off sizes its
numeral and columns from the sheet width and uses a wider, more generously spaced page in
scroll mode. Week and year do not use this control.

The app entry is `app/index.html` -> `app/src/main.tsx` -> `App.tsx`.
Pure domain modules own dates, Chinese lookup, Saka and Hijri arithmetic, jurisdiction
validation and holiday applicability. `data/repository.ts` validates downloaded
packs and owns IndexedDB. `use-calendar.ts` coordinates loading/preferences;
`pwa/use-pwa.ts` owns explicit updates. Four catalogs keep labels outside date logic.

`vite.app.config.ts` owns the app root/output and test configuration;
Vitest uses at most two workers to avoid resource contention in local browser/DOM tests.
`tsconfig.app.json` enables strict checking. App build output is isolated from the
documentation publication allowlist. The publish script builds the documentation
site (its allowlist check runs in `npm run check`), then copies `dist-app/` into `dist/calendar/` for deployment. See
[deployment](DEPLOYMENT.md) for the documentation-site release contract.

Direct dependencies are pinned in the package and transitive dependencies in the
lockfile. TypeScript 6 fits the selected typescript-eslint peer range; Vitest 4 and
jsdom 27 accommodate the local Node runtime. Workbox 7.4.1 and vite-plugin-pwa
2.0.0 provide the compiled worker; no third-party conversion library is needed.

The `minimatch` override pins 11.0.17 for the ESLint dependency tree to address
[GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249).
It crosses the upstream major range. `glob` is pinned to 14.0.9 for
[GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4);
the older glob dependency combined with minimatch 11 failed to discover shell
files. The current build reports populated precache entries and the offline test
verifies them. Retain lint and actual precache/offline checks when updating either
override; remove overrides when upstream dependencies adopt compatible fixed ranges.

`npm audit` (full tree) reported zero findings on 2026-12-18 after the override bump above; rerun it before relying on this.
Production dependency audit has zero findings. This is a recorded limitation, not
a claim that the complete dependency tree is vulnerability-free.

Configuration references: [Vite](https://vite.dev/guide/),
[Vitest](https://vitest.dev/guide/),
[typescript-eslint](https://typescript-eslint.io/getting-started/) and
[React createRoot](https://react.dev/reference/react-dom/client/createRoot).

## Licensing and distribution

Code and original SVG/PNG icons use the owner-selected MIT license. System fonts
are used; no font files are bundled. `npm run licenses:build` creates an inventory
of all 552 locked dependency entries and copies the full MIT notices for React,
React DOM, Scheduler and Workbox into the distributable application. The root
license is copied as `app/public/LICENSE.txt`. All inventory entries have explicit
license metadata; this inventory does not replace each package's actual terms.

HKO and MOM data retain their own terms and visible attribution. Curated MY holiday
facts and festival rules contain only factual names/date relationships and references; publisher
prose, PDF artwork and logos are not distributed. Saka and arithmetic Hijri are
independently written algorithms with reference fixtures. No MUIS mapping is used.
Human translation review is still pending; original strings are not advertised as
independently reviewed merely because the catalogs are complete.

## Calendar pack byte integrity

The browser hashes downloaded bytes, not parsed JSON. Git must check out
`app/public/data/*.json` with LF even on Windows. The same applies to
`data/curated/chinese-observances.json`: its byte fingerprint contributes to the
holiday pack version. The solar-term fixture also contributes, hashed with LF line ends. After editing the monthly table in
`data/curated/xieji-month-*`, run `node scripts/build-day-advice.mjs`. Raw publisher snapshots keep their existing byte rules.

`npm run build:app` fails if a shipped pack is missing or its checksum/version
does not match `dist-app/data/manifest.json`. To recheck an existing build, run
`node scripts/check-built-packs.mjs`. If an older checkout still reports a
checksum mismatch, inspect `git ls-files --eol -- app/public/data data/curated/chinese-observances.json`.
Preserve local edits and use a fresh checkout with the LF rules if any listed
file shows `w/crlf`. Do not change the manifest to bless the wrong bytes.

## Maintenance and correction ownership

The project owner accepted ongoing source review, data updates and corrections
on 2026-11-12. Review upcoming annual publications monthly and before each release;
check official amendments when notified. Verification age is shown separately from
download time; the UI flags Chinese data after 90 days without verification.

1. Obtain the authoritative annual source and its amendments, confirm applicable
   redistribution terms, and retain permitted raw bytes plus retrieval timestamp,
   SHA-256, coverage, publisher and reviewer. Do not overwrite a published source
   snapshot in place. The one-shot `pin-*.mjs` scripts refuse existing files.
2. Review every changed date, jurisdiction, provisional marker and observed link.
   Never derive a substitute holiday from weekday arithmetic. Update the source
   register and independent fixtures; keep missing coverage explicitly unknown and
   partial coverage incomplete. MY facts and source fingerprints belong in
   `data/curated/my-holidays.json`; add explicit `confirm`, `replace-date` or `add`
   changes with evidence instead of silently overwriting annual entries. Preserve
   the distinction between original source byte hashes and curated-reference hashes.
3. Update the owning importer/configuration, then run `npm run data:build` twice
   and compare generated hashes. Run `npm run check:app`, affected browser tests,
   and `npm run test:pwa` when stored data or update surfaces change.
4. Regenerate notices after dependency changes. Obtain independent language review
   for changed labels. Record actual devices and screen-reader results in TESTING.
5. Build with an explicit `CALENDAR_BUILD_ID`, preserve the prior compatible
   artifact and its dataset manifest, then use the separately authorized deployment
   process. Verify the live identity, path, offline launch and update behavior.

Schema 1 recovery retains the last valid pack. For a correction, publish a new
validated pack/version; do not delete user storage. For a shell rollback, rebuild
the known compatible source with a fresh build ID so the worker offers it as an
explicit update. Do not roll the IndexedDB schema backwards. The local two-build
test is a recovery exercise; no live rollback or previous qualified release exists.

## Implementation conventions

Apply SCMC: Simple, Clear, Modular, Consistent. Prefer the smallest complete change
with explicit responsibility and testable behavior. Keep domain rules outside UI
components, distinguish business data from presentation, and avoid premature
frameworks or general-purpose engines.

Keep source, comments, identifiers and technical docs in English. User-facing
messages belong in localized catalogs. Prefer strict typed contracts at external
data/storage boundaries; validate runtime inputs rather than trusting TypeScript
types to validate downloaded JSON. Select lint/format tools when the toolchain exists.

Use configuration for legitimate region/method variation, but do not abstract every
literal. Versioned, reviewed holiday data is legitimate data; unexplained holiday
dates embedded in rendering code are not an authoritative catalog.

Inspect callers and ownership before existing-code edits, use bounded source slices,
define must-change/must-preserve behavior, then run focused checks. Keep generated
output tied to its source. Do not refactor unrelated code to satisfy a style preference.

## Delivery roadmap

| Stage | Deliverable | Exit evidence |
| --- | --- | --- |
| 0: Chinese-first data baseline | 2026-2027 HKO mapping, normalization and source attribution | Complete coverage plus independently reviewed boundary fixtures |
| 1: UI direction | Month/day/region flows and responsive samples | Recorded design feedback and explicit anchor status |
| 2: application foundation | React/TypeScript toolchain and domain/repository contracts | Verified commands, focused domain checks and visible first screen |
| 3: first calendar | Gregorian + Chinese lunar month/day view, localization structure | Chinese subset of R01 and explicit partial-product status |
| 4: offline/PWA | Versioned packs, persistence, manifest and update lifecycle | Offline/storage and two-build worker tests |
| 5: release candidate | Accessible cross-device calendar and reproducible artifact | Relevant matrix complete; device gaps/exceptions explicit |
| 6: multicultural coverage | Complete MY/SG holiday packs and cultural curation; selected Saka and estimated Hijri methods | Remaining R01-R04 evidence and source review before claiming full coverage |

Stages describe dependencies rather than fixed dates. The roadmap itself starts no
worker or background scheduler. The documentation website's separate Actions/Pages
authorization does not mark calendar implementation or PWA acceptance complete.

### R01 extension: developing Tong Sheng (A1–A5 internal, B1–B3/C1 native pilots)

Follow [T24](../task.md) and the [Option D work packages](TONG-SHENG-ENGINE-PLAN.md#delivery-sequence)
separately from the core calendar milestones. Run `npm run wasm:build` before `npm run test:app -- src/wasm`
so the real-module tests run. Use `node crates/calendar-wasm/bench.mjs` to check the
full D60 range and lunar fixtures. These checks require no advice data. No annual supplier feed is needed
for this work. The first slice adds no personal inputs or user-facing advice.

For the [A2 solar pilot](TONG-SHENG-INTERFACES.md#a2-native-solar-contract), run
`cargo test -p calendar-core --test solar_pillars` for the pinned reference and
`cargo test -p calendar-core --lib tong_sheng::pillars` for missing context and
synthetic midnight crossings. For the [A3 rotation](TONG-SHENG-INTERFACES.md#a3-native-officer-contract),
run `cargo test -p calendar-core --lib tong_sheng` for branch combinations and error
propagation, then `cargo test -p calendar-core --test officers` for dates and instants.
For the [A4 clash pilot](TONG-SHENG-INTERFACES.md#a4-native-clash-contract), run
`cargo test -p calendar-core --test clash` for all six opposing pairs, four direction
groups and the complete pilot interval. For the [A5 daily deity pilot](TONG-SHENG-INTERFACES.md#a5-native-deity-contract),
run `cargo test -p calendar-core --test deities` for the full rotation, both paths,
all month/day branch pairs and jie transitions. For the [B1 marker engine](TONG-SHENG-INTERFACES.md#b1-native-marker-contract),
run `cargo test -p calendar-core --lib tong_sheng::markers` for graph errors and
`cargo test -p calendar-core --test markers` for all candidates, withdrawals and
uncertain boundaries. For the [B2 monthly resolver](TONG-SHENG-INTERFACES.md#b2-native-marriage-contract),
run `cargo test -p calendar-core --lib tong_sheng::marriage` and
`cargo test -p calendar-core --test marriage`. For [B3](TONG-SHENG-INTERFACES.md#b3-native-activity-subset),
run `cargo test -p calendar-core --test activities --test marriage --test markers`.
For [C1 daily mansions](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract), run
`cargo test -p calendar-core --test mansions --test tong_sheng --test solar_pillars`.
All run offline. B1–B3 and C1 have no WASM entry points; A5 is available through ABI 5.

For [ABI 5](TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record), run `cargo test -p calendar-wasm`,
`npm run wasm:build`, `npm run test:app -- src/wasm` and `npm run test:pwa`. The latter
starts the built worker offline before and after an accepted update. ABI 2/3/4 modules
retain their existing capabilities, and the ABI 4 26-field record is unchanged. No
production view requests research or deity results.

After implementation, follow the [release checks](TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover).
Native/WASM agreement tests the integration; it cannot validate a tradition, grant
redistribution rights or establish Malaysian or Singaporean coverage.

## Documentation ownership

Update the existing owning document instead of adding parallel PRD/SPEC/DESIGN files
with the same responsibilities. README is the entry point, not the detailed spec.
AGENTS contains constraints, not task history. Skills remain canonical reusable
procedures. New verified implementation decisions can be recorded in focused ADRs
when the ownership/contract trade-off warrants one.

For KB writeback, check duplicates and identity; store only verified durable facts
through the approved workflow. Do not automatically copy these proposals into KB as
confirmed implementation or publish changed Skills as a side effect of coding.
