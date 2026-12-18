# Verification and Release Readiness

Status: local domain/storage/browser/PWA checks pass; full release acceptance is partial.
Updated: 2026-12-18.

Hosted CI is not used any more (billing, 2026-12-18); `npm run verify` is the local gate. Current local status (2026-12-18, Node 23.10, Chrome): `npm run check:app` 123 unit tests, `npm run test:browser` 66 cases (development and production preview), `npm run test:pwa` 8 scenarios, all PASS. The sections below are dated baselines and keep their original counts. NOT RUN: any further GitHub-hosted CI, physical devices, screen readers, independent ms/ta review.

## Calendar-first refinement (local, 2026-12-17)

The subsequent refinement uses the current workspace, not the original two-panel
layout, as its baseline. See `design/calendar-first/README.md` for the AC-01 to
AC-14 evidence, measurement protocol and limitations. Run `npm run wasm:build`
before the UI checks. The added `calendar-first.spec.ts` exercises the eight
requested viewport pairs from 360×800 to 1920×1080, both themes, four languages,
combined date states, drawer and sheet return focus, sources, layers and boundaries.
Use `npm run test:browser` with its default ports free. The local run used the
same tests against ports 5192/5193 to leave an existing server undisturbed.
The workspace remains a local preview; physical installations, screen readers
and independent language review are not covered by this verification.

## Calendar workspace verification (earlier local baseline, 2026-12-17)

Chrome 159, Node 24.21.0, working tree based on `b2c4e86`. Local artifacts are in
`design/workspace/` (before/after, light/dark, planner, sheet, regression log and
PWA evidence). These are engineering checks, not release or device approval.

- `npm run wasm:build` and `cargo test --workspace`: built the worker module; 19 Rust tests passed.
- `npm run check:app`: TypeScript, ESLint and 109 tests passed, including the weekend/leave logic.
- `npm run test:browser`: 32 Chrome cases passed across development and production preview. The workspace suite checks 320/375/390/430/768/1024/1280/1440/1920px screenshots, seven-column alignment, 44px date targets, reflow, theme contrast, comparison, layers, week/year navigation, collapse controls, touch swipes and sheet interaction. Existing fixtures cover keyboard, languages, sources, stale data, time zones and calculation boundaries.
- `npm run test:pwa`: eight local scenarios passed, including a rapid theme/date change followed by an immediate offline reload, cached astronomy and leave planning, unavailable packs, user-controlled upgrades, recovery and multi-tab behavior.
- NOT RUN: installed phones/tablets, physical low-power Android performance, screen readers or independent language review. Automated axe checks are not certification.

## Windows checkout and built-pack integrity

On Windows (Node 25.2.1, Chrome 159.0.8154.13, working tree based on `11a4918`),
`core.autocrlf=true` previously changed the shipped JSON bytes without changing
their parsed data. The new build check rejected that checkout. With the scoped
LF rules, isolated checkouts using both `core.autocrlf=true` and `false` produced
the committed manifest and pack hashes before and after `npm run data:build`.
A valid production build passed; changing or deleting only a built holiday pack
failed the check with the source pack intact.

Regression: 90 unit/integration tests and 20 Chrome browser cases passed. The
`test-1795513386055-N`/`-N1` PWA run passed warm offline data access, region
switching and explicit updates at `/calendar/`. No installed-device or live
Pages test was run for this fix.

## Local implementation verification

Environment: Windows, Node 25.2.1, npm 11.6.2, Chrome 157.0.8103.51 via
Playwright 1.65.0; working tree based on `2666491`. Four locales: en, zh-Hans,
ms, ta. This evidence supersedes the foundation-only scope below, not its history.

GitHub Actions run 43170966759 failed `npm ci` on Linux with Node 24.22.2 and
npm 11.19.1 because the lockfile omitted two optional `@emnapi` entries. The same
failure was reproduced on WSL Ubuntu with those exact versions. Regenerating the
lockfile in a clean Linux directory added the missing entries; a clean `npm ci`,
documentation build and documentation check then passed in that environment.

| Check | Result and evidence | Limit |
| --- | --- | --- |
| Types/lint/unit/integration | PASS, `npm run check:app`: 90 tests in 8 files | Includes arithmetic Hijri, MY source/scope/correction fixtures and cultural/official separation |
| HKO fidelity | PASS, all 730 dates plus 10 separately rendered PDF fixtures, leap representation and invalid-source rejection | Table fidelity, not independent astronomical proof |
| HKO 2028 extension (2026-12-17) | PASS, `npm run check:app` (90 + new tests), 20 Chrome journeys, `npm run test:pwa` (7 scenarios); 1096-day pack; a saved 2026-2027 pack still validates. NOT RUN: PDF cross-check of 2028, upgrade from a real stored 2026-2027 pack in a browser, installed devices | 2028 lunar dates only; no 2028 holiday or observance coverage |
| Stored-pack upgrade (2026-12-17) | PASS in desktop Chrome, development and production preview: a 2026-2027 pack from the previous release (fixture `tests/fixtures/chinese-pack-2026-2027.json`, taken from git history) is seeded into IndexedDB, still answers 2027, reports 2028 unavailable, then `Download / refresh data` upgrades it to 2026-2028, keeps the old pack as the validated recovery copy and survives reload. NOT RUN: a real older installed build with its own service worker, or an installed device | Automated browser evidence only |
| Experimental WASM engine (2026-12-17) | PASS: cargo tests, Rust vs TypeScript on all 73,414 Saka/Hijri days, real-module vitest, Chrome worker round trip P95 1.0 ms, Android001 Node CPU proxy (spot checks PASS, WASM 42-day batch P95 0.064 ms), Android001 Chrome 159 worker round trip P95 3.3 ms with correct lunar/Saka/leap checks (online, temporary tunnel). NOT RUN: installed PWA or offline worker on the phone, Safari/iPhone, offline worker flow | Not used by the UI; TypeScript is the shipped implementation |
| Saka | PASS, 20 reference dates and every day of six selected common/leap/century years compared with ICU | Named national calendar only |
| Arithmetic Hijri | PASS, six independent USNO references and every day of 2000-2030 against ICU; estimated date and SG holiday remain independent | Calculated civil estimate, not a local religious determination |
| Holiday integrity | PASS, 17 jurisdictions; 26 SG official, four SG cultural and 108 MY records; 12 BKPP date/state-column fixtures, real Kedah withdrawal, explicit extra/observed dates, six total observed links, incomplete/unknown/verified-empty and provisional/disputed states | MY annual snapshots and selected amendments only; remaining source gaps are not complete coverage |
| Storage | PASS, fake IndexedDB transaction abort/recovery/newer-schema rejection; MY import promotion and rollback preserve prior coverage, Chinese data and preferences; real browser persistence, storage denial and eviction | Storage is browser-managed and can be evicted |
| Browser journeys | PASS, 20 dev/production Chrome cases: four locales, three widths, keyboard, 320px reflow, reduced motion, dialog focus, failed validation, stale verification, rapid region switches, reload, three device timezones, Hijri/holiday disagreement, MY correction and region/year source filtering | Desktop automation, not real mobile installation |
| Automated accessibility | PASS, axe WCAG A/AA rule tags on main/settings; keyboard focus and selection | No screen-reader or complete WCAG conformance claim |
| Actual N-to-N+1 lifecycle | PASS, `npm run test:pwa`, builds `test-1794465784763-N` / `-N1`; `/calendar/` base | Local host only |
| Offline/recovery | PASS, warm shell+Chinese+SG+MY packs, corrected Kedah birthday and incomplete notice after offline restart, missing pack after eviction, cold visit fails honestly, explicit defer/update, per-tab reload, worker fetch failure/retry, foreign cache preserved | Actual devices NOT RUN |
| Production dependencies | PASS, `npm audit --omit=dev`: zero findings | Full audit: zero findings on 2026-12-18; see DEVELOPMENT |
| Clean install and reproducibility | PASS, `npm ci --engine-strict`; fixed-build-ID app builds have identical SHA-256 for all 14 output files; data rebuild preserves manifest identity | Same verified local toolchain, not cross-OS reproducibility |
| Human language review, screen reader, installed Android/iPhone/iPad, live application | NOT RUN | Required remaining gates |

Runtime captures are in ignored `test-results/foundation-*/calendar-*.png`.
`test-results/pwa/evidence.json` records exact two-build identities and Chrome
version; `offline-subpath.png` records the warm offline UI. Re-running Playwright
replaces these local artifacts; keep required release evidence separately.

An initial region-switch test used an exact HTML-label locator that included
option text. The accessible combobox name was verified in the browser snapshot;
switching to its role/name locator resolved both failures. The complete 16-case
suite then passed. The later 18-case suite found a narrow-screen source-link target
too close to its adjacent disclosure control. Targets were enlarged to 44px and
all 18 cases, including axe, then passed. An initial Workbox glob combination missed shell entries;
the fixed dependency combination generates populated precaches and passes real
offline relaunch. These failures were investigated, not waived as pre-existing.

The MY extension initially found two test-fixture mistakes: Israk/Mikraj was
mistyped as January 16 instead of January 17 (confirmed against the rendered
BKPP 2026 table), and an assertion assumed an irrelevant order for two coincident
holidays. The data was already correct. A parallel run under concurrent browser
build load exceeded the unchanged five-second limit in two existing tests.
Limiting Vitest to two workers resolved contention; the complete 90-test command
then passed in 4.14 seconds without relaxing assertions or timeouts. All 20 browser
cases passed. The production Kedah correction screenshot was visually inspected;
its source links and incomplete coverage are readable at 390px.

## Local preview artifact

Build `preview-20261112-02` is the current local engineering preview, not a
qualified public release. It contains the uncommitted working-tree implementation
based on `266649144e63`. The ignored archive is
`.site-preview/releases/calendar-preview-20261112-02.zip`; its SHA-256 is
`b76b84e72210c822116bf139425193f0c83a1c2c57b97b68fd72ea5c07613165`.
`artifact.json` records 14 relative file hashes, schema 1 identities and versions:

- Chinese: `hko-2026-2027-862287abf7fa`.
- Holidays: `holidays-2026-2027-2933dc6f80cd`.

The packaged directory passed all file-hash checks, fresh Chrome startup, exact
build identity, corrected Kedah holiday, incomplete coverage notice and warm
offline reload with selected date and region preserved. Evidence:
`test-results/preview-20261112-02.json`. Serve its `app/` directory using local HTTP
or an authorized HTTPS preview; opening `index.html` as a file does not provide
the PWA runtime. `npm run preview:app` serves the matching current `dist-app/` build.
These ignored artifacts are local delivery evidence; rebuild from pinned sources
and curation with a fixed `CALENDAR_BUILD_ID` after a fresh checkout.

The earlier `preview-20261112-01` archive remains untouched as a compatible local
baseline. It predates MY ingestion and is not the current preview.

## Remaining acceptance gates

- Independent four-language content review, including event proper names.
- Screen-reader journeys, actual text zoom and installed safe-area behavior.
- Installed Android, iPhone and iPad launch/offline/update evidence.
- Complete MY special/replacement/amendment reconciliation and broader cultural observances;
  both MY annual schedule snapshots are now ingested.
  Owner-approved arithmetic Hijri estimates replace the regional mapping requirement;
  no MUIS data is distributed.
- Live read-back of the owner-authorized GitHub Pages calendar preview and a
  qualified release artifact after the remaining gates.

The project owner accepted data-maintenance responsibility. These unrun gates
keep T07, T12-T17 and T19-T21 partial or blocked as specified in task.md. T18 is
complete for the revised owner-selected methods. Remaining gates are not converted
to passes by desktop emulation, a successful build or an exception.

## Notes for writing browser tests (learned on GitHub-hosted runners, 2026-12-18)

- **Scripted touch swipes need a pause.** A CDP swipe that ends at speed makes Chrome start a fling; the next
  touch only stops it, so pointer and touch events fire but no `click` does. Reproduced in Linux Chrome (not
  on macOS). Hold about 120 ms before `touchEnd` (see `workspace.spec.ts`, the touch test).
- **Locator.click and tap scroll first, by a layout-dependent amount.** Reset with `window.scrollTo(0, 0)`
  before measuring a bounding box for a manual touch, and tap the coordinates directly when the target is
  already on screen.
- **Reproduce runner-only failures in a Linux container** (`mcr.microsoft.com/playwright:v<version>-noble`)
  before adding waits or retries. It runs Chromium, not the installed Chrome the CI uses, so it can miss
  differences between them.
- **`test:pwa` once failed on a hosted runner** at "A new app version is available." (5 s timeout) and passed on the next
  run of the same code. The cause is unknown. The script now prints the service worker state when it fails;
  read that line before changing the timeout.

## Manual acceptance still required

Scripts and result tables: `docs/MANUAL-VERIFICATION.md`.

| Surface | Environment/build/dataset | Status |
| --- | --- | --- |
| Chrome browser | Windows, Chrome 157.0.8103.51; local build; current manifest | PASS for automated journeys above |
| Installed desktop app | Record OS/browser/build and manifest versions | NOT RUN |
| Installed Android | Record physical device, Android/browser versions and build | NOT RUN |
| Installed iPhone | Record physical device, iOS/Safari versions and build | NOT RUN |
| Installed iPad | Record physical device, iPadOS/Safari versions and build | NOT RUN |
| Screen reader | Record NVDA/VoiceOver version, browser and input method | NOT RUN |

Use an authorized HTTPS preview for physical-device installation. Select
2026-02-17, switch SG/Johor and all four locales, change week start, restart the
installed app offline, then repeat a controlled N/N+1 update. Check safe-area
controls, portrait/landscape, text zoom, keyboard/focus and readable Tamil labels.
With a screen reader, traverse the grid, select a date, open/close settings and
read source/unknown/estimated states. Record expected versus observed results;
do not mark a device PASS from a desktop screenshot or installability metadata.

## T01 foundation verification

Scope: local working-tree application foundation on base commit `2666491`,
2026-11-12. Environment: Windows, Node 25.2.1, npm 11.6.2, installed Chrome
through Playwright 1.65.0. Dataset: none. Production JS artifact SHA-256:
`DDF25420B66D4B422ED8D6B656315874A5D2F4C6F91ADE6D8F1535CBB0BD53F2`.

| Check and observed result | Status | Evidence and limit |
| --- | --- | --- |
| Clean locked install with engine checks | PASS | `npm ci --engine-strict`; installation audit reports zero known vulnerabilities |
| Strict types and lint | PASS | `npm run check:app`; lint also rejects an unused TypeScript declaration supplied on stdin |
| React browser-entry wiring | PASS | One Vitest/jsdom smoke test in `app/src/main.test.tsx`; not calendar correctness |
| Production bundle | PASS | `npm run build:app`; separate `dist-app/` output |
| Dev and production preview | PASS | `npm run test:browser`; six Chrome cases at 390/768/1440 pixels, reload, no horizontal overflow, keyboard skip-link focus, no failed requests or console/page errors |
| Visual inspection | PASS for foundation only | Three production-preview screenshots reviewed in `test-results/foundation-foundation-loads-and-remains-usable-at-{width}px-production-preview/`; the outline shows keyboard focus, not a design frame |
| Existing documentation site | PASS | `npm run build` then `npm run check`; nine pages, local-link/build-identity/allowlist checks |
| Installed devices, screen reader, calendar conversions, region/locale switching, offline and N-to-N+1 updates | NOT RUN | Not established by T01; keep the requirement matrix below open |

The first browser-suite attempt could not bind preview port 4173 because another
process owned it. No browser case ran in that attempt. The app now uses port 4175;
all six cases passed after this configuration correction. Other processes were
not terminated. The test runner owns and stops its isolated servers/profiles.

T01 adds no manifest or service worker. Safe-area CSS and an opaque surface exist,
but installed iOS behavior is NOT RUN. Scroll helpers and dark-theme acceptance are
N/A for this static, light-only foundation screen. These exclusions are task scope,
not exemptions from the later PWA release gate.

## Requirement traceability

| Requirement | Required evidence before claiming completion |
| --- | --- |
| R01: calendar methods | Independent reference fixtures; leap/month/year boundaries; supported-range and unsupported-method behavior |
| R02: cultural festivals | Distinct observance/official labels; stable identities; source and uncertainty presentation |
| R03: MY/SG coverage | Validated jurisdiction list; national/local merge; Johor-to-Singapore switch; all supported subdivisions; verified coverage versus unknown; observed-date linkage |
| R04: four languages | Key completeness, reviewed sample translations, long labels/Tamil glyphs, locale switch without lost context |
| R05: platforms | Primary journeys at desktop/tablet/phone sizes; keyboard and screen reader; actual installed iPhone/iPad/Android checks for claimed support |
| R07 (proposed): solar terms and moon phases | Shown in the day detail via the WASM engine. PASS in `cargo test`, vitest and Playwright (dev and production preview, 4 languages, axe, engine-unavailable case): all 4,824 solar terms within 14.65 min of NASA JPL DE440s with every differing date flagged uncertain; all 9,945 moon phases of 1900-2100 within 1.97 min of USNO; all 804 equinoxes and solstices within 13.32 min of USNO; 119 of 120 solar term dates equal HKO yearly PDF samples for five years (the other is flagged uncertain); phase order and ranges. NOT RUN: full-range comparison with HKO, reading the HKO use conditions, installed-device and offline-reload checks of the new section, screen reader. Planned evidence: computed dates against an independent published table for every year in the range, a midnight-boundary case, no holiday/observance labelling, unavailable outside the range, and the same results from the TypeScript and Rust paths if both exist |
| R06: offline | Warm offline relaunch, cached and uncached year/region, interrupted refresh, storage rejection/eviction and honest recovery |

## Boundary checks

For the owner-selected Chinese-first milestone, use the HKO source/normalization
checks in [data sources and methods](DATA-SOURCES.md). Its Gregorian source coverage
check passed for 365 unique consecutive dates in each of 2026 and 2027; this does
not by itself establish conversion correctness, UI behavior or offline readiness.
Current implementation evidence is recorded above. Remaining source, human and
device checks are still required for full-product completion.

| Area | Cases |
| --- | --- |
| Date model | Regional midnight, device timezone changes, leap day, month/year navigation |
| Data integrity | Invalid dates/IDs, duplicate records, conflicting sources, missing attribution, incomplete coverage, withdrawn record |
| Storage | Atomic pack promotion, failed download, invalid replacement, version migration failure, preference retention |
| Worker update | N -> N+1 discovery, defer, explicit update, visible loader, duplicate click, failure, multiple tabs, reload and preference retention |
| Cache isolation | Delete only app-owned old caches; preserve another same-origin app's entries |
| UI | 390/768/1440 CSS-pixel reference screenshots plus narrower reflow, long content, focus and non-color status cues |
| PWA lifecycle | Manifest scope, start URL, installed launch, safe areas, opaque chrome, no overflow and reduced motion |
| Hosting | Actual deployment subpath, assets, worker scope, navigation/reload and data-pack URLs |

Use unit checks for pure date/applicability functions, integration checks for storage
and pack validation, browser E2E for user journeys, and installed-device checks for
platform-specific behavior. A mocked worker test does not replace a two-build browser
update test. Desktop emulation does not establish installed iOS behavior.

## Evidence format

For each meaningful check record requirement/case, commit/build, dataset version,
environment/device, setup, action, expected/observed result, PASS/FAIL/NOT RUN/N/A,
artifact reference and limitation. N/A needs a reason. A planned test is NOT RUN.
Do not give completion percentages or visual scores without a defined denominator.

## Documentation-only acceptance

Verify referenced local files and headings, code/status claims against the actual
tree, requirement-to-test coverage, source/proposal labels, and diff scope. Existing
`.gitattributes` must remain unchanged. Documentation checks establish only their
scope and cannot substitute for the implemented application's runtime evidence.

## Release gate and recovery

Before an authorized release, resolve relevant PRD decisions, verify data provenance
and licenses, run the affected checks, inspect screenshots and record any explicit
exceptions. Produce a reproducible artifact with app/data/schema identities and a
known previous artifact. Verify the deployed artifact and real user flow separately.

Plan rollback for shell and dataset together. A shell rollback must remain compatible
with stored data; destructive schema downgrade is not an acceptable default. Keep
the last validated compatible pack available and test that recovery path.

The owner separately authorized GitHub Actions/Pages for the introduction and
documentation site. Its workflow and checks are described in [deployment](DEPLOYMENT.md).
This does not establish calendar/PWA release readiness. The T01 evidence covers only the historical foundation. Current domain/PWA results
are recorded above; human/device/live gates remain NOT RUN.
