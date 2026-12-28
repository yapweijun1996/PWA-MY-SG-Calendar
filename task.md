# Project Completion Tasks

Status: active execution backlog, 2026-11-12. T01-T06, T08-T11 and revised T18 are locally
verified. Full product delivery remains PARTIAL due to source, review, device and
publication gates. This file records actual evidence; it does not authorize release.

Update 2026-12-18: seven layouts and Malaysia Heritage shipped; behaviour, data-discovery and
performance fixes, error boundary and Prettier landed (see `docs/ACCEPTANCE-LEDGER.md`, `docs/TESTING.md`).
GitHub Actions is no longer used (billing); the gate is `npm run verify` and the live preview is published
from `gh-pages` (`docs/DEPLOYMENT.md`). Still open: screen reader, installed devices and independent Malay
and Tamil review (`docs/MANUAL-VERIFICATION.md`), and an unexplained one-off `test:pwa` timeout on a hosted runner.

Update 2026-12-19: commit `6529da1` hardened observed-holiday and coverage source validation, added a
build-time MY coverage guard, updated the R07 astronomy comment and added bounded astronomy-worker
initialization retry. Local `npm run check:app` (164 tests), `npm run test:pwa` and two deterministic
`npm run data:build` runs passed; the browser run matched 94/96 with two runner-level preview errors
whose isolated rerun passed. Worker initialization recovery and its test remain uncommitted because
they depend on pre-existing worker/ABI 5 edits in the same file. Open refresh, multi-tab and update races
are tracked in T25 and [TESTING](docs/TESTING.md#holiday-validation-and-astronomy-recovery--2026-12-19).

Update 2026-12-20: T25 multi-tab, refresh and PWA update races fixed with deterministic tests; C2
local two-hour intervals and split 子 added as a native foundation with no hour stems or verdicts.
Local Rust tests, app tests, Chrome cases and PWA checks passed; human/device/source gates remain
open. A T16/T17 search found candidate official JTKSM and Sarawak links, but direct retrieval timed
out and nothing was ingested. T22 legacy HKO conversion tables for 2029-2036 matched the computed
Rust table on all 2,922 days with 0 differences and 0 uncertain flags; owner selected computed
dates and the 4,018-day `lunar-2026-2036` pack replaced the 2026-2028 pack.

Update 2026-12-23: the red tear-off sheet is live with every Tong Sheng field, both Tamil calendar
methods, tithi and nakshatra, sky times and nine Chinese festivals, by the owner's decision and marked
as not reviewed. The live build is commit `627f3ad`; later commits on `main` only change documents; [checks](docs/TESTING.md#tear-off-sheet-release-2026-12-23).
School holiday dates have no open licence, so they stay out of this public repository; the app links
to the official pages. Three files that Git ignores hold them on the owner's computer and have no other
backup ([contract](docs/DATA-CONTRACT.md#school-holidays)).
Next, in the owner's hands: a check on a real Android phone, opening the tear-off sheet for new users,
and review of the almanac, Malay and Tamil texts by people who know them.

## Objective and baseline

Deliver R01-R06 in the [PRD](docs/PRD.md), beginning with its Chinese-first
milestone: Gregorian navigation and Chinese lunar month/day information for
2026-01-01 through 2027-12-31 using `hko-table`.

The current implementation includes pinned HKO lookup data, Saka and estimated
arithmetic Hijri, Singapore public holidays, Malaysian annual holidays and selected
amendments, four locales, region filtering, transactional storage,
offline shell and explicit worker updates. Tests are recorded in TESTING. The tree
also includes a documentation-site package/lockfile, build/check
scripts, `site/` and a Pages workflow, described in [deployment](docs/DEPLOYMENT.md).
These are documentation-site artifacts, not a calendar implementation or PWA
acceptance evidence. Local documentation build/check regressions passed for T01;
its publication status is separate from the application.

Preserve existing uncommitted work, including the Chinese-first documents and
documentation website. The verified setup is in DEVELOPMENT; future paths and
commands remain proposed until created and checked.

## Document and execution ownership

| Owner | Authoritative document |
| --- | --- |
| Requirements, milestone scope and product choices | [PRD](docs/PRD.md) |
| Selected methods, sources and normalization criteria | [Data sources and methods](docs/DATA-SOURCES.md) |
| Date, holiday, provenance and coverage semantics | [Data contract](docs/DATA-CONTRACT.md) |
| Boundaries, state ownership and recovery | [Architecture](docs/ARCHITECTURE.md) |
| Interactions and visual direction | [UI standard](docs/UI-STANDARD.md) |
| Acceptance evidence and release gates | [Testing](docs/TESTING.md) |
| Actual setup commands and staged roadmap | [Development](docs/DEVELOPMENT.md) |
| Existing documentation-site build/publication | [Deployment](docs/DEPLOYMENT.md) |
| Reusable procedure selection | [Skills and evidence](docs/SKILLS-AND-EVIDENCE.md) |
| Task order, dependencies and progress | This file |

Use `agent:auto-manager` for bounded delivery and evidence review; version 1.4.0
was read for this plan. Load the PWA/UI/coding procedures identified in the evidence
guide when their work starts. Follow [AGENTS.md](AGENTS.md) and host permissions.
Reading this plan does not start workers, trigger hosted CI or authorize a release.

The primary agent owns authorized implementation and final verification.
The product owner resolves material scope choices; domain/language reviewers
verify content; device testers supply installed-device evidence. These are roles,
not claims that workers or people have already been assigned.

Record actual owner, status, evidence and blocker under each task when work starts.
Use TODO, IN PROGRESS, BLOCKED, IMPLEMENTED / NOT VERIFIED or DONE. Check a box
only when its acceptance evidence exists. Evidence uses PASS/FAIL/NOT RUN/N/A
with build, dataset, environment, steps, result and artifact reference per TESTING.
Continue independent ready tasks when another task has a concrete dependency.

## Decision gates

Record decisions in the owning document and reference them here. Do not reopen
the selected Chinese-first baseline because later methods remain deferred.

| Gate | Current state | Remaining decision and affected work |
| --- | --- | --- |
| D01: first scope/range | SELECTED in PRD | Chinese-first, 2026-2027; expansion needs new source/fixture review |
| D02: calendar methods | SELECTED | Chinese `hko-table`, Indian national Saka and owner-approved arithmetic Hijri estimate; official holidays independently verified |
| D03: data authority/maintenance | PARTIAL | HKO and MOM sources pinned; project owner accepted maintenance; MY coverage/amendments unresolved |
| D04: interaction/design | APPROVED | Owner accepted v1; light neutral/green, desktop right detail/mobile below, Monday configurable; visible SG default |
| D05: licensing/languages | PARTIAL | Owner selected MIT; data notices and dependency inventory implemented; competent language review pending; no MUIS redistribution permission |
| D06: calendar publication | AUTHORIZED PREVIEW | Owner authorized the existing GitHub Pages workflow to publish a calendar preview at `/calendar/`; live verification and full release gates remain separate |

Deferred methods and full MY/SG holiday research do not block the Chinese
milestone. Do not display nonfunctional region/holiday selectors. Four-language
architecture and PWA/platform requirements remain in scope.

## Milestone 1: Chinese calendar foundation

- [x] **T01 - Scaffold a reproducible local application.**
  Status: DONE. Owner: primary Codex agent. Verified: 2026-11-12.
  Evidence: [T01 foundation verification](docs/TESTING.md#t01-foundation-verification).
  Dependencies: none.
  Select compatible React/TypeScript/Vite and runtime/package-manager versions,
  one lockfile, strict types and local lint/unit-test/build tooling.
  Inspect and preserve the existing documentation-site package/build contract;
  integrate the calendar deliberately without replacing unrelated site work.
  Acceptance: a minimal screen runs; actual install/dev/check/build commands work
  and are documented in DEVELOPMENT. Existing documentation-site checks remain
  valid; no additional hosted workflow or deployment is enabled as a side effect.

- [x] **T02 - Pin and normalize HKO source data.**
  Status: DONE. Owner: primary Codex agent. Pinned two sources, reproducible 730-day pack,
  hash checks, rejection tests and 10 separately rendered PDF fixtures verified.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T01; selected baseline in DATA-SOURCES.
  Pin 2026/2027 inputs with retrieval dates, SHA-256, version and attribution;
  generate the lookup pack reproducibly. Parse dates explicitly, normalize lunar
  numeric month/day and leap-month flag, reject unknown labels and preserve source
  metadata without inferring lunar year from Gregorian year.
  Acceptance: all DATA-SOURCES normalization criteria are exercised; both years
  have complete unique consecutive coverage. Separately reviewed table fixtures
  verify import fidelity; CSV/PDF agreement is not independent astronomy proof.
  Review notices before packaging; runtime does not fetch CSVs on every page view.

- [x] **T03 - Implement date-only domain and Chinese lookup.**
  Status: DONE. Owner: primary Codex agent. Pure civil-date and HKO adapter tests pass;
  browser date identity verified in Honolulu, UTC and Singapore timezones.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T01, T02.
  Implement civil arithmetic, injected clock/regional today policy and the pure
  adapter contract with method/version/range and typed unavailable results.
  Acceptance: every covered date resolves; leap-day arithmetic, month/year and
  Lunar New Year boundaries, timezone invariance and adjacent-date navigation
  pass. Exercise leap-month representation with a labelled synthetic/out-of-range
  fixture without expanding advertised support. Leading/trailing grid days outside
  2026-2027 never receive invented lunar labels.

- [x] **T04 - Establish the Chinese-calendar UI direction.**
  Status: DONE. Owner: project owner (approval), Codex (design). Owner accepted v1 on
  2026-11-12; anchors and feedback recorded in UI-STANDARD.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: PRD/UI standard; D04 for final direction.
  Prepare desktop/mobile month, day-detail and settings samples with source/range
  visibility. Define keyboard navigation, focus, week start, theme and long labels.
  Acceptance: samples and feedback have explicit draft/approved anchor status;
  later holiday/region flows are not presented as working controls.

- [x] **T05 - Build the month and selected-day experience.**
  Status: DONE. Owner: primary Codex agent. Chrome keyboard, month/day, date jump,
  unavailable-range and responsive journeys pass.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T03, T04.
  Implement Today, previous/next month, date selection and Gregorian/Chinese
  details, including method, source and unsupported-range presentation.
  Acceptance: mouse/touch/keyboard journeys work; today, selection and focus have
  distinct non-color cues; boundary months and source details are usable.
  No unreviewed festivals or astrology features are implied.

- [x] **T06 - Add four-language UI and preference contracts.**
  Status: DONE. Owner: primary Codex agent. Four typed catalogs and locale/context
  persistence tested, including Tamil rendering. Independent review remains T07.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T05.
  Implement `en`, `zh-Hans`, `ms` and `ta` catalogs, locale switching and one
  preference-storage interface. Keep stable IDs/date logic independent of labels.
  Acceptance: switching locale preserves date/month; controls, errors, statuses and
  accessibility text have key coverage; Tamil glyphs and long labels render.
  Track fallback/review state and session-only behavior. Durable reload behavior
  belongs to T08; competent content review belongs to T07.

- [ ] **T07 - Complete licensing, attribution and language review.**
  Status: BLOCKED. Owner: project owner / independent language reviewers.
  MIT selected; original icons, HKO/MOM attribution and dependency inventory exist.
  Project owner accepted data maintenance. Competent four-language review is NOT RUN.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T02, T06; D05.
  Inventory application/dependency/font/icon/data licenses; arrange competent
  four-language review, including proper names and normalized Chinese labels.
  Assign a data-refresh/review owner before release.
  Acceptance: rights/attribution records, reviewed samples and limitations are
  explicit. Separate publication artwork does not inherit open-data rights by
  assumption; fallback text is not automatically a reviewed translation.

## Milestone 2: offline Chinese-calendar PWA

- [x] **T08 - Implement transactional storage and recovery.**
  Status: DONE. Owner: primary Codex agent. Atomic per-pack promotion, prior-pack
  recovery, invalid/aborted refresh, unavailable storage, eviction, newer-schema
  rejection and preference retention tested. No destructive migration.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T02, T06.
  Persist validated packs/preferences in IndexedDB; stage replacements before
  atomic promotion and retain the last compatible validated pack.
  Acceptance: interrupted/invalid refresh, duplicate/invalid data, storage rejection,
  eviction and migration failure are exercised. Preserve preferences; distinguish
  app-build, dataset and schema identities. Session-only browsing does not claim
  durable offline readiness.

- [x] **T09 - Implement manifest and offline application shell.**
  Status: DONE for automated Chrome acceptance. Owner: primary Codex agent.
  Scoped manifest/Workbox shell and local icons verified at /calendar/;
  warm offline launch and cold/evicted-data limits tested. Devices remain T13.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T05, T08.
  Add scoped Workbox caching, manifest/icons/start URL and configurable base path.
  Keep essential fonts/scripts offline and caches app-namespaced.
  Acceptance: the built app relaunches offline after a warm visit; cached versus
  uncached/out-of-range data is explicit. Test a representative hosting subpath.
  Do not promise offline access on a cold first visit.

- [x] **T10 - Implement explicit coordinated updates.**
  Status: DONE for automated Chrome acceptance. Owner: primary Codex agent.
  Real N/N+1 test covers defer, explicit activation, per-tab reload control,
  retained preferences, worker-fetch failure/retry and foreign-cache preservation.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T08, T09.
  Provide waiting-worker discovery, defer and deliberate update with immediate
  progress, duplicate-action prevention, controlled reload and multi-tab handling.
  Acceptance: a real browser runs build N then N+1 through defer, update and failure;
  date/preferences survive. Cleanup preserves another same-origin app's entries.
  Mocked worker tests alone do not complete T10.

- [x] **T11 - Integrate availability and failure states.**
  Status: DONE. Owner: primary Codex agent. UI tests cover invalid data, unavailable
  range, session-only storage, stale verification and refresh recovery; PWA test
  covers cached and uncached offline launch.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T08-T10.
  Expose loading, unavailable range/pack, offline-cached, offline-uncached, stale,
  invalid data, storage-unavailable and update-failure states through the real UI.
  Acceptance: verification age differs from download time; failed refresh retains
  the last valid pack; recovery actions work. Later holiday empty/conflict/coverage
  states remain tracked under T17/T19.

## Milestone 3: Chinese-calendar acceptance and release

- [ ] **T12 - Verify responsive UI and accessibility.**
  Status: IMPLEMENTED / NOT VERIFIED. Owner: primary Codex agent / accessibility reviewer.
  Automated axe, keyboard, 320/390/768/1440 reflow and visual checks pass.
  Real screen-reader and installed safe-area/zoom journeys remain NOT RUN.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T06, T11.
  Inspect real 390/768/1440 CSS-pixel screenshots plus narrower reflow, long content,
  keyboard/focus, zoom, contrast, reduced motion and screen-reader journeys.
  Acceptance: safe areas and opaque app chrome work; implemented themes are coherent.
  Record automated, visual and screen-reader evidence separately against the
  WCAG 2.2 AA target; automation alone does not establish conformance.

- [ ] **T13 - Verify installed-device and browser journeys.**
  Status: BLOCKED. Owner: device tester. Desktop Chrome is tested; no actual installed
  Android, iPhone or iPad evidence is available. Emulation is not a substitute.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T09-T12; access to representative real devices.
  Exercise launch, navigation, locale changes, offline relaunch and updates on
  claimed desktop browsers and installed Android, iPhone and iPad surfaces.
  Acceptance: device/OS/browser/build/dataset and results are recorded. Emulation
  does not prove installed support; unavailable devices remain NOT RUN and prevent
  an unqualified platform-completion claim.

- [ ] **T14 - Produce the Chinese-first release candidate.**
  Status: IMPLEMENTED / NOT VERIFIED. Owner: primary Codex agent.
  Reproducible local preview `preview-20261112-01` and recovery harness exist;
  the packaged artifact passed offline smoke checks. Release readiness is blocked by
  independent language/accessibility/device evidence. No qualified release claim.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T01-T13; applicable D03-D05 decisions.
  Close applicable TESTING cases, review the diff/imported-text safety, build a
  reproducible artifact and document compatible shell/dataset recovery.
  Update README/owning docs with actual commands, capabilities and limitations.
  Acceptance: Chinese R01 and applicable R04-R06 have evidence; full R01-R03 remain
  explicitly partial. Retain a tested local recovery baseline for the first release
  and a known previous artifact thereafter. No destructive schema downgrade.

- [ ] **T15 - Publish and verify the authorized milestone release.**
  Status: IN PROGRESS. Owner: project owner / deployment owner. The preview was published
  from `gh-pages` on 2026-12-18 and 2026-12-23 and [checked live](docs/TESTING.md#tear-off-sheet-release-2026-12-23).
  T14's release gates remain incomplete, so the preview is not a qualified release.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T14, D06 and applicable release gates.
  Use one deployment owner and the selected process. Verify published identity,
  actual URL/subpath, assets, packs, manifest/worker scope, reload and user journeys.
  Acceptance: live evidence and recovery references are separate from local checks;
  upload success alone is not functional acceptance. Local development and T16-T20
  do not depend on publication authorization.

## Milestone 4: complete the multicultural product

- [ ] **T16 - Complete jurisdiction and official-source coverage.**
  Status: IN PROGRESS. Owner: project owner (data), Codex (register).
  All 17 codes are verified. SG 2026/2027 and both MY BKPP annual schedules are
  ingested. MY includes 99 annual records, selected additions and the Kedah date
  correction: 108 records including one withdrawn original. All 32 MY public
  region/year rows explicitly say incomplete. The remaining amendment/replacement
  sources and access gaps are recorded in [DATA-SOURCES](docs/DATA-SOURCES.md#my-remaining-evidence-gaps).
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: DATA-SOURCES research; full-product year scope and D03 review.
  Verify Singapore, all 13 Malaysian states and 3 federal territories, stable codes,
  annual national/local sources, amendments and data rights.
  Acceptance: source register and explicit gaps exist by jurisdiction/year/category
  with publisher, retrieval/verification dates and reviewer. Resolve missing
  coverage before claiming full R03; source discovery is not verified ingestion.

- [ ] **T17 - Add holiday/observance packs and applicability queries.**
  Status: IN PROGRESS. Owner: primary Codex agent. Runtime validation, stable IDs,
  observed links, national/local merge and status/coverage queries are tested;
  The combined pack has 26 SG official, four SG cultural and 108 MY records.
  Broader cultural coverage and complete MY special/replacement coverage remain
  incomplete; missing dates are not presented as verified working days.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T08, T16.
  Implement runtime-validated records, stable IDs, provenance/status, observedFor
  linkage and national/local merge without duplicates. Curate Chinese and other
  cultural observances separately from official holidays; never infer substitute
  dates or statutory leave from calendar calculations.
  Acceptance: verified-empty versus unknown coverage, conflicting/provisional/
  withdrawn records, invalid IDs/dates and all supported subdivisions are tested.
  Version corrections and validate replacements before promotion.

- [x] **T18 - Add named Hijri and Indian-calendar support.**
  Status: DONE for revised owner-approved method scope. Owner: primary Codex agent.
  Saka and independently written arithmetic Hijri support 1900-2100. The owner
  approved explicit estimate labels and independent official-holiday verification.
  USNO/IMD fixtures, ICU comparisons and disagreement behavior are tested.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T03; D02 decisions and source/license evidence.
  Scope revision by owner, 2026-11-12: implement arithmetic `islamic-civil`
  rather than a licensed regional mapping; label it as an estimate and preserve
  official holiday authority separately. Indian method: national Saka.
  Acceptance: independent reference fixtures cover ranges, boundaries, full leap
  cycle, disagreements and unavailable results; algorithm dates never generate
  or move an official holiday. Do not claim MUIS/JAKIM confirmation.

- [x] **T22 - Extend Chinese lunar coverage beyond 2027.**
  Status: DONE (2026-12-20). 2028 was pinned and published (pack `hko-2026-2028-9ca4e404fa31`, 1096
  days). Published 2026-12-17: live `build.json` showed commit `1940289`, the data pack and
  service worker returned 200, and phone Chrome showed `2026-2028` and the new data version.
  Evidence: `check:app` 101 tests, 22 Chrome tests (including upgrade of a stored 2026-2027
  pack) and `test:pwa` PASS. NOT RUN: installed phone PWA, offline reload of the live site,
  Safari/iPhone. 2029+ is open.
  Owner: primary agent; data-maintenance owner supplies the source decision.
  Chosen direction, 2026-12-17: pin each new HKO annual CSV when published (same
  importer and fixtures as T02/T03). Do not use browser Intl as data authority: a
  2026-12-17 local comparison against the 2026-2027 pack disagreed on 30 of 730
  days (2027-02-06 to 2027-03-07; Intl placed lunar 1/1 on 2027-02-07).
  Dependencies: T02, T03; HKO publication of the new year. Third-party library or
  custom/WASM engine only after a real wider-range need and independent fixtures.
  Experiment, 2026-12-17: `crates/calendar-core` (Rust, unwired) reproduces all 730
  pinned HKO days and 1462 further published HKO days (2023-2025, 2028; three leap
  months) under `cargo test`, with a per-day `uncertain` flag.
  Source finding, 2026-12-17: HKO already publishes `nongli_calendar_YYYY.csv` for
  2023-2028; 2018-2022 and 2029-2036 returned HTTP 404. So 2028 can be pinned now with
  the T02 importer; 2029+ must wait for HKO or use computed dates.
  Verification finding, 2026-12-20: the CSV endpoint still returns 404 for 2029, but
  HKO's official legacy conversion text tables `T2029e.txt` through `T2036e.txt` are
  reachable. A temporary Rust comparison of `LunarTable::build` (Meeus) matched all
  2,922 days of 2029-2036 against those eight HKO tables with 0 differences and 0
  uncertain flags; leap-month starts matched 2031-04-22 (3rd), 2033-12-22 (11th) and
  2036-07-23 (6th). HKO's conversion page notes near-midnight ambiguity only for
  specific dates from 2021 onward, none in 2029-2036. Raw legacy files were not
  packaged because their reuse terms are not established.
  Owner decision, 2026-12-20: selected computed dates for 2029-2036. Generated
  `data/raw/computed/meeus-2029.csv`–`meeus-2036.csv` with
  `cargo run -p calendar-core --example export_lunar -- 2029 2036 data/raw/computed`
  (SHA-256 in `data/raw/computed/sources.json`, explicit `meeus-computed` source kind;
  MIT; uncertain rows rejected). `npm run data:build` deterministically produced
  `lunar-2026-2036-769610192c75`, 4,018 records, file `chinese-2026-2036.json`
  (SHA-256 `3302de54...60bda`); legacy saved HKO packs remain valid; holiday coverage
  stays 2026-2027.
  Evidence: [T22 computed pack](docs/TESTING.md#t22-computed-20292036-lunar-pack--2026-12-20);
  `chinese_golden` 7 tests, `check:app` 171 tests, 96 Chrome tests, 11 PWA scenarios PASS.
  NOT RUN: hosted CI and installed devices.
  Acceptance met: new pack pinned with SHA-256, boundary fixtures checked (2028/2031/
  2033/2036 leap months and 2037 unavailable), dates outside coverage still show unavailable.

- [ ] **T23 - Solar terms and moon phases (PRD R07, proposed).**
  Status: WIRED 2026-12-17 (ABI 2 `astro_day`, worker adapter, day detail, 4 languages). Not pushed.
  Owner decisions: range 1900-2100, HKO as reference, four moon phases, dates only.
  Evidence: `crates/calendar-core/src/astro.rs`; `cargo test` compares all 9,945 phases of
  1900-2100 within 1.97 minutes and all 804 equinoxes and solstices within 13.32 minutes
  with USNO, and 119 of 120 solar term dates with HKO yearly PDFs for five sample years.
  All 4,824 terms also match NASA JPL within 14.65 min (differences flagged). HKO website
  non-commercial conditions were read 2026-12-20 (`applink.htm`): reuse requires attribution,
  IP notice/disclaimer and no sale; commercial use needs prior written authorisation. No bulk
  HKO website download or redistribution was made; 2026–2028 CSVs remain under DATA.GOV.HK
  terms. Results near midnight must show the uncertainty flag. The Rust build ran on hosted
  runners (2026-12-18, before Actions was dropped); installed-device offline check is still open.
  Acceptance: PRD R07 and TESTING row.

- [ ] **T24 - Develop the optional Tong Sheng engine (PRD R01, Option D).**
  Status: A1–A5 INTERNAL THROUGH WORKER; C2 INTERVALS AND B1–B3/C1 PILOTS NATIVE ONLY; C2 VERDICTS AND C3–D4 PLANNED. The [existing D60 day name](docs/TONG-SHENG.md) is not evidence
  of advice or personal-chart support. The [22 work packages](docs/TONG-SHENG-ENGINE-PLAN.md#delivery-sequence)
  cover A–C general fields and D1–D4 optional personal modules. P0 is preparation,
  not a completed package. No supplier contact, purchase or release is authorized.
  - [x] P0 inventory: [test and performance baseline](docs/TONG-SHENG-P0.md), [source rights and unresolved conventions](docs/TONG-SHENG-RULE-RESEARCH.md) and [interface proposal](docs/TONG-SHENG-INTERFACES.md). Recording a failure or unknown is not clearance.
  - [ ] Investigate the earlier intermittent entry-test timeout if it recurs. The A1 local verification rerun passed without changing timeouts; root cause unknown. Independent rule, rights and locality reviews remain open.
  - [x] A1 native: [Rust day facts](crates/calendar-core/src/tong_sheng.rs) and [73,414 date checks](crates/calendar-core/tests/tong_sheng.rs), including the 1,096 research dates (2026–2028). See [cross-language evidence](docs/TESTING.md).
  - [x] A1 transport: [ABI 3 and worker protocol 1](docs/TONG-SHENG-INTERFACES.md#abi-migration-and-worker-transport), ABI 2 compatibility, offline update and [tear-off without WASM](app/e2e/heritage.spec.ts). See [local evidence](docs/TESTING.md).
  - [x] A2 native solar pilot: [Li Chun year and jie month](docs/TONG-SHENG-INTERFACES.md#a2-native-solar-contract), separate date and instant methods, uncertainty windows and [2026–2028 tests](crates/calendar-core/tests/solar_pillars.rs). No A2 UI.
  - [x] A3 native pilot: [twelve officers](docs/TONG-SHENG-INTERFACES.md#a3-native-officer-contract) from A1 and A2 with [date and instant tests](crates/calendar-core/tests/officers.rs). No activity classification or UI.
  - [x] A4 native pilot: [branch opposition, animal and daily sha hypothesis](docs/TONG-SHENG-INTERFACES.md#a4-native-clash-contract) with [2026–2028 tests](crates/calendar-core/tests/clash.rs). No opposing stem, personal judgment or UI. Direct daily source and local review remain open.
  - [x] A2–A4 transport: [ABI 4 research record](docs/TONG-SHENG-INTERFACES.md#abi-4-research-record), date and UT queries through the worker, explicit field errors and ABI 2/3 compatibility. Internal research only.
  - [x] A5 native pilot: [daily deity rotation and path](docs/TONG-SHENG-INTERFACES.md#a5-native-deity-contract) with [cycle and boundary tests](crates/calendar-core/tests/deities.rs). No hourly verdict, advice or UI. Local review and rights clearance remain open.
  - [x] A5 transport: [ABI 5 daily deity record](docs/TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record) through the worker, preserving ABI 4's 26-field record and older-module compatibility. [Local evidence](docs/TESTING.md#t24-a5-daily-deity-transport--2026-12-19). No UI, advice or hourly verdict.
  - [x] B1 native pilot: [versioned marriage marker graph](docs/TONG-SHENG-INTERFACES.md#b1-native-marker-contract), [30 candidate conditions](docs/TONG-SHENG-RULE-RESEARCH.md#b1-candidate-register) and [trace tests](crates/calendar-core/tests/markers.rs). No B2 grade, advice, UI or WASM exposure. Independent review and distribution rights remain open.
  - [x] B2 native monthly pilot: [six grades and wedding resolution](docs/TONG-SHENG-INTERFACES.md#b2-native-marriage-contract), [source interpretations](docs/TONG-SHENG-RULE-RESEARCH.md#b2-monthly-marriage-hypothesis) and [reversal tests](crates/calendar-core/tests/marriage.rs). Annual adjustments, independent validation, distribution approval and public advice remain open.
  - [x] B3 native subset: [activity resolver](docs/TONG-SHENG-INTERFACES.md#b3-native-activity-subset), [ten candidate IDs and four-language drafts](docs/TONG-SHENG-RULE-RESEARCH.md#b3-activity-dictionary-and-evidence), [regression cases](crates/calendar-core/tests/activities.rs). Nine monthly mappings; 入宅 unavailable, not a synonym for 移徙. Independent review, annual overlays and publication remain open.
  - [x] C1 native pilot: [daily mansion cycle and classification](docs/TONG-SHENG-INTERFACES.md#c1-native-mansion-contract), [seven-block phase hypothesis](docs/TONG-SHENG-RULE-RESEARCH.md#c1-daily-mansion-hypothesis) and [cycle and boundary tests](crates/calendar-core/tests/mansions.rs). No sky position, auspice or UI. Local review and release rights remain open.
  - [ ] C2: [local +08:00 two-hour intervals and split 子](docs/TONG-SHENG-INTERFACES.md#c2-local-hour-interval-contract) implemented in [hours.rs](crates/calendar-core/src/tong_sheng/hours.rs); every minute, 23:00/midnight and ±1 minute boundaries tested. Hour stems, 吉时 verdicts, transport and source review remain open; see [local evidence](docs/TESTING.md#t24-c2-local-hour-intervals--2026-12-20).
  - [ ] A2–C5: review general fields independently, beginning daily advice with one
    fully explained activity. T23 daily astronomy markers are not exact term instants.
  - [ ] D1–D4: validate personal calculations separately, including explicit consent,
    time uncertainty, local storage and deletion. General views must not read profiles.

  Acceptance: record [per-capability evidence](docs/TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover)
  including independent local review, rights, scope, four locales, offline updates and
  applicable privacy checks. Keep unapproved results unavailable.

- [x] **T25 - Harden refresh, multi-tab preferences and PWA update races.**
  Status: DONE. Owner: primary agent. Verified: 2026-12-20.
  Evidence: [Refresh, multi-tab and update hardening](docs/TESTING.md#t25-refresh-multi-tab-preferences-and-pwa-update-races--2026-12-20).
  - **P1 multi-tab preferences:** fixed: per-field override entries merge only changed fields in one
    IndexedDB transaction; BroadcastChannel refreshes peer tabs. Concurrent-tab repository and
    two-hook tests cover date/region/locale preservation.
  - **P2 refresh race:** fixed: startup background checks and manual refresh share a serialized queue;
    manual refresh increments generation and aborts stale background fetches. Test covers an aborted
    in-flight startup download without regression.
  - **P2 update timer/flush race:** fixed: update attempts use generation tokens, all terminal paths
    clear timers, and timeout/failure invalidates pending flush callbacks.
  - **P3 background rAF stall:** fixed: the paint wait is bounded by a 100 ms timer fallback.
  Acceptance met: deterministic tests cover concurrent tabs, refresh overlap and update retry; user
  control, preferences and the last validated pack are preserved.

- [ ] **T19 - Integrate full regional and multicultural flows.**
  Status: IMPLEMENTED / NOT VERIFIED. Owner: primary Codex agent.
  Working 17-region selector, region/year-scoped provenance, Saka/Hijri, incomplete/unknown coverage and rapid
  switches are tested. Full source coverage and competent language review pending.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T06, T17, T18; region-default decision under D04.
  Add working region selection, calendar details, event provenance and clear
  holiday/observance distinctions. Extend all four reviewed language catalogs.
  Acceptance: Johor-to-Singapore and rapid region switches cannot leak stale results;
  locale switches preserve region/date/identity. Covered-empty, incomplete,
  conflicting, cached and uncached region/year states work in the UI.

- [ ] **T20 - Close the full requirement and regression matrix.**
  Status: IN PROGRESS. Owner: primary Codex agent. Domain/storage/browser/PWA evidence
  recorded in TESTING; full R01-R06 remain partial where sources or human/device
  acceptance are unavailable.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T19; extend T10, T12 and T13 evidence for changed surfaces.
  Verify every R01-R06 row and applicable TESTING boundary with domain, data,
  storage, browser, accessibility and installed-device checks.
  Acceptance: required results identify build/dataset/environment and artifacts.
  Investigate failures; unavailable checks stay NOT RUN. An exception or partial
  milestone does not become unqualified full-product completion.

- [ ] **T21 - Complete full-product delivery and maintenance handoff.**
  Status: BLOCKED. Owner: project owner / deployment owner. Maintenance owner and steps
  are recorded. Full data, review/device gates and authorized live acceptance
  remain incomplete; no completed live release is claimed.
  Evidence: [Local implementation verification](docs/TESTING.md#local-implementation-verification).
  Dependencies: T20, applicable D03-D06 decisions.
  Refresh T14's artifact/recovery preparation and repeat T15's authorized live
  acceptance for the expanded product. Document review cadence, correction owner,
  compatible rollback and actual supported ranges/platforms.
  Acceptance: full R01-R06 evidence, current docs, verified published identity/user
  flow and maintenance handoff. If publication is pending, report a local release
  candidate rather than a completed live release.

## Milestone 5: tear-off almanac and design system

Direction from the owner, 2026-12-23. It merges four owner lists: a 30-point UI review, the
traditional almanac fields, the required tear-off content and the practical features. Every item is
open unless a task records evidence. Almanac work was to stay local until reviewed; on 2026-12-23 the
owner chose to publish it as not reviewed (T30).

- [ ] **T26 - Fix the nine code-review findings.**
  Status: IN PROGRESS. Settings lost during first load, failed saves returning later, stale values
  between tabs, missing zodiac names for 2029-2036, CSV line endings, scroll to top, row-height
  jumps, uneven Comparison rows and clipped print.
  Evidence, 2026-12-23, Windows with Chrome: 176 unit tests, typecheck, lint, format, documentation
  check and 80 of 80 foundation, workspace, heritage, layout and visibility browser cases PASS.
  `test:pwa` PASS after a tenth fix: the footer button changed from "Check app update" to "Update now"
  when the browser found a new version by itself, so a check could install it without consent. The two
  actions are now separate buttons.
  Four cases that also failed on unchanged commit `a6c885f` are fixed: Tamil lunar labels were 2px
  wider than a 360px-screen cell, and Hijri and Saka labels broke over two lines at 1024px.
  With the T28 sheet in place, 176 unit tests, all 104 browser cases, the documentation check and
  `test:pwa` PASS. They ran in groups because the computer was short of memory; one
  `npm run verify` command, hosted CI and real devices NOT RUN.
  Acceptance: `npm run verify` passes as one command.

- [ ] **T27 - Agree the design system and tear-off sample.**
  Status: IN PROGRESS. The owner approved the [tear-off v2 sheet](design/tear-off-v2/README.md) on
  2026-12-23, with Chinese plus the chosen language. The rest of the
  design system has no approved sample yet.
  Dependencies: owner approval before app UI changes ([UI standard](docs/UI-STANDARD.md)).
  Scope: typography tokens, one select and button style, one navigation model, weekend versus
  holiday shown by more than colour.

- [ ] **T28 - Apply the approved layout.**
  Status: IN PROGRESS. Done and live: the tear-off sheet in four languages and both themes, month
  arrows, date picker from the month name, and calendar size moved into the Layout panel. At
  1440x900 the English sheet and its footer links fit; since the 五行, 财神, 胎神 and 彭祖百忌 rows were
  added, the paper edge runs about 25px below the screen. Tamil needs more. Viewed at 1440,
  768, 390 and 320. On phones a long 宜 or 忌 list opens with six to nine everyday names.
  Done locally on 2026-12-25 at the owner's request ("improve ui ux layout"), not yet published or
  approved by the owner on screen: Fit screen moved into the Layout panel for every layout; phone
  toolbar in two rows with captioned Layout and Layers; one toolbar row at 768, 1024 and 1440 in
  all four languages; larger dates in wide desktop cells; holiday, term and moon names in cells
  where the measured cell has room; legend and Kuda key kept on the first screen; one month title
  in the Heritage wall calendars; upcoming holidays at the foot of the day panel; no view switcher
  for one-view layouts; Planner rows capped so its list starts on the first screen; year picker
  marks today and the selected day as the month grid does; Settings grouped under headings with
  inline checkboxes; dialogs close from the backdrop; the desktop page no longer scrolls by a few
  pixels behind the central pane.
  Still open: compact legend, larger sidebar toggle, reset for layers, and the whole Text list.
  Dependencies: T27.
  Phone: compact top bar and toolbar, Fit screen inside view settings, labelled Layout and Layers,
  compact legend, smaller tear-off number, date picker opened from the date.
  Desktop: tear-off without page scroll, fewer nested scroll areas, larger dates, holiday, term and
  moon names in cells, one month title in Heritage Red, clearer detail panel with upcoming holidays,
  larger sidebar toggle, reset for layers.
  Text: lunar labels per language, less repeated SG/Singapore, clickable terms and moon phases,
  source notes moved to Source & Coverage with a short incomplete notice kept beside results.
  Already present, needing a check only: distinct Today and Selected styles, bottom safe area.
  Acceptance: 1440, 768 and 390 screenshots viewed, four languages including Tamil, browser tests.

- [ ] **T29 - Complete the day content.**
  Status: PARTIAL. Owner list of 72 fields received on 2026-12-23. Its seven directly computed gaps
  are on the tear-off sheet: day of year, ISO week, lunar month length, year and month 纳音, 阴阳 and
  sixty-day position.
  Also done: solar-term time, sunrise, sunset, moonrise, moonset and lunar illumination for the
  capital of the selected region, and nine Chinese festivals for SG and MY. Need a rule or source
  first: both 贵神 directions, tides and daily quotes. Not planned
  without a checkable rule: daily zodiac rating.
  Required: Gregorian date, weekday, lunar date, zodiac, stems and branches, public holidays,
  cultural festivals, solar terms. Recommended: moon phase, Hijri with month names, Tamil calendar.
  Optional: Saka.
  The [Tamil calendar](docs/TAMIL-CALENDAR.md) shows both methods, published by the
  owner's decision of 2026-12-23: Vakya matches 24 of 24 published Malaysian dates, modern 19. [Tithi and
  nakshatra](docs/TITHI-NAKSHATRA.md) also show by both methods: Vakya follows the printed
  Sringeri almanac to a median of about 2 minutes. Thaipusam has no confirmed rule, so holidays keep
  official records.

- [ ] **T30 - Calculate the almanac fields.**
  Status: PUBLISHED AS NOT REVIEWED, by the owner's decision of 2026-12-23. [Rule fields](docs/TONG-SHENG-RULE-FIELDS.md) and
  [table fields](docs/TONG-SHENG-TABLE-FIELDS.md) record methods, sources, variants and owner
  decisions. Owner choices on 2026-12-23: both year names between 立春 and 正月初一, midnight day
  change, 吉时 with marks, modern 福神 scheme, all three 五行 named, 财神 by 玉匣记, 胎神 with place and
  direction, 彭祖百忌 as short lines with a plain description. The sheet shows 年柱, 月柱, 冲煞,
  建除, 值神 and 二十八星宿 for 2026-2028, and 吉时, 五行, 纳音, 财神, 喜神, 福神, 胎神 and 彭祖百忌 for
  1900-2100. 宜, 忌, 吉神 and 凶神 come from the 720 printed rows of 協紀 volumes 20-31, 2026-2028,
  with 四离, 四绝, 上朔 and 晦 marked
  ([sheet fields](docs/TONG-SHENG.md#sheet-fields)). Open: review by someone who knows the almanac.
  Dependencies: T24 and its source, rights and review gates.
  First: 年柱, 月柱, 日柱, 冲煞, 建除, 值神, 二十八宿. Then the lookup tables: 五行, 纳音.
  Then fields that need a chosen tradition: 财神, 喜神, 福神, 胎神, 彭祖百忌.
  宜, 忌 and 吉时 were planned for after expert review; the owner published them before it.
  The 年柱 changes at 立春 while the lunar year name changes at 正月初一; show both without
  presenting either as wrong. A date outside a rule shows 暂无资料, never a guess.

- [ ] **T31 - Extend holiday data.**
  Status: PARTIAL. The nine confirmed 2026 Malaysian additions are imported. Owner decisions on
  2026-12-23: archived copies of official files are acceptable when labelled; holidays that not
  everyone gets are shown with their audience and left out of long-weekend plans. School holidays
  have their own [pack](docs/DATA-CONTRACT.md#school-holidays), with official links in the app and the dates
  only in a file that Git ignores, because reuse rights are open. The owner suggested that an agent checks the official pages periodically;
  nothing is scheduled. [Research and remaining leads](docs/HOLIDAY-RESEARCH-2026-2027.md).
  Dependencies: T16, T17 and permitted sources.
  Malaysian state holidays and replacement days first, then school holidays for both
  countries. Long weekends and SG/MY comparison exist and must use the corrected data.

- [ ] **T32 - Close the 2026-12-25 code review findings.**
  Status: OPEN. A review of the app code on 2026-12-25 fixed one fault: the end time of a tithi or
  nakshatra part before 1970 had a negative minute (`moon-day.ts`, with a test). It left the items
  below. The first and the fourth were confirmed by reading the code; the others are as reported by
  the review and not yet reproduced. None changes a date shown for 2026-2036.
  - P2 fixed locally on 2026-12-27. After a hard reload, the update flow now uses the active
    registration even when this tab has no controller. The two-build Chrome regression covers
    discovery, explicit acceptance, one reload and a second tab staying on the original build.
  - P3 `use-pwa.ts`: any watched worker that becomes redundant sets the failed state.
  - P3 `sky-times.ts` and the astronomy engine disagree on 13 solar-term days in 1900-2100. This
    needs an owner decision on the single source.
  - P3 `app/src/wasm/use-astro.ts`: `Promise.withResolvers` in the retry path needs Safari 17.4.
  - P3 `app/src/data/use-calendar.ts`: the manual refresh request has no time limit.
  - P3 `CalendarGrid.tsx`, `bounded()`: compares dates as text, so a five-digit year passes. Only
    the tear-off date input reaches it.
  - P3 `TearOff.tsx`: works out sky, Tamil and moon values again on every render (about 19 ms).
  Dependencies: none. The P2 regression is in `scripts/test-pwa.mjs`.
  Acceptance: each item fixed with a test, or closed with a recorded reason.

The existing calendar, holiday, astronomy and almanac boundaries already match the requested layers;
no restructuring is planned.

- [ ] **T33 - Personal chart design and validation (R08).**
  Design request dated 2026-12-26. See the [requirements](docs/PRD.md#r08-personal-charts),
  [architecture](docs/PERSONAL-CHARTS-ARCHITECTURE.md), [parallel work packages](docs/PERSONAL-CHARTS-PLAN.md)
  and [visual anchors](design/personal-charts/README.md). The opt-in Rust core now runs synthetic
  BaZi and Zi Wei Dou Shu examples. [Native checks](docs/TESTING.md#native-personal-chart-research-2026-12-26)
  cover the clock, historical calendar, pillars and placements. The [local preview](docs/DEVELOPMENT.md#local-chart-preview)
  uses isolated WASM with six examples. The loopback and [mobile forms](docs/MOBILE-CHARTS.md) add
  [1900–2100 date selection and lunar conversion](docs/CHART-RANGE.md),
  [local encrypted profiles](docs/CHART-VAULT.md) and optional
  [solar time](docs/PRIVATE-CLOCK.md). Their [couple comparison](docs/PAIR-CHARTS.md)
  reuses [pillar links](docs/BAZI-RELATIONS.md). The private builds add
  [guided reading](docs/PAIR-READING.md), [two Zi Wei charts](docs/PAIR-ZIWEI.md),
  [year and day comparison](docs/PAIR-TIMING.md), a [five-element radar](docs/PAIR-RADAR.md),
  [linked lunar year](docs/PAIR-CHARTS.md#shared-date-and-dashboard),
  [opening exercise](docs/PAIR-ADVICE.md),
  [shared strengths and friction](docs/PAIR-CHARTS.md#strengths-and-friction),
  [four topics](docs/PAIR-TOPICS.md),
  [ten lunar years](docs/PAIR-DECADE.md),
  [emotional needs](docs/PAIR-NEEDS.md), [married life](docs/PAIR-LIFE.md),
  [wedding date comparison](docs/PAIR-WEDDINGS.md) and
  [paired PDF and EPUB](docs/CHART-REPORT.md#offline-book) with an
  [illustrated cover](design/personal-charts/couple-cover.md).
  [Chart home](docs/MOBILE-CHARTS.md#chart-home) leads to the methods, including
  [the couple summary](docs/PAIR-OVERVIEW.md) and [Spouse comparison](docs/PAIR-SPOUSE.md).
  R08.18 adds [three relationship scenarios](docs/PAIR-RELATIONSHIP.md),
  [ten-year work and relationship comparisons](docs/PAIR-TRENDS.md),
  [favorites, partners and encrypted report text](docs/CHART-VAULT.md),
  a portrait shelf cover and linked PDF contents.
  R08.19 adds [household plans](docs/PAIR-FINANCE.md), the [personal month grid](docs/CHART-TIMELINE.md),
  [wedding search](docs/PAIR-WEDDINGS.md), [encrypted transfer](docs/CHART-VAULT.md#encrypted-transfer)
  and the [fixed chart preview](docs/DEPLOYMENT.md#fixed-chart-preview).
  R08.20 adds [joint reading](docs/CHART-REPORT.md#bazi-and-zi-wei-together-in-everyday-life),
  [three-theme decade charts](docs/PAIR-TRENDS.md), [ceremony time and family comparisons](docs/PAIR-WEDDINGS.md),
  [phone shortcuts](docs/MOBILE-CHARTS.md#reading-on-a-phone) and [offline chapter navigation](docs/CHART-REPORT.md#offline-book).
  R08.21 adds [pillar explanations](docs/CHART-REPORT.md#reading-the-four-pillars) and
  [almanac checks](crates/calendar-core/tests/bazi_almanac.rs).
  R08.22 adds [couple examples with links to the source pillars](docs/PAIR-OVERVIEW.md#finding-the-original-pillars).
  R08.23 adds [deeper scenarios and a two-turn questionnaire](docs/PAIR-CHARTS.md#closer-look-and-questionnaire),
  the [relationship timeline](docs/PAIR-TRENDS.md#relationship-timeline) and matching illustrated jackets.
  R08.24 adds [personal letters, family situations and the monthly calendar](docs/PAIR-CHARTS.md#letters-family-and-monthly-calendar)
  and the [interactive paired chart](docs/PAIR-CHARTS.md#shared-date-and-dashboard).
  R08.25 adds [technical comparisons](docs/CHART-CROSS-CHECKS.md), [interpretation review](docs/PAIR-INTERPRETATION-REVIEW.md),
  privacy controls and a separate [local workbook rehearsal](docs/ORDER-REHEARSAL.md).
  R08.29 adds optional [reading context](docs/PAIR-CHARTS.md#shared-date-and-dashboard),
  [scoped palettes](design/personal-charts/reader/README.md) and
  [idle mobile updates](docs/MOBILE-CHARTS.md#offline-files-and-updates).
  R08.30 combines the [reader and board](docs/PAIR-CHARTS.md#reader-and-pair-board)
  with local step-by-step highlighting. The [voice experiment](docs/DEVELOPMENT.md#guided-comparison-checks)
  runs in a separate loopback build. Provider verification remains open.
  Real payment processing, rights review and commercial release remain open.
  All previews include [personal life stages](docs/PERSONAL-PATH.md), [Da Yun](docs/DAYUN.md),
  [BaZi depth](docs/BAZI-DEPTH.md), [seasonal relationships and Da Yun comparisons](docs/BAZI-STRENGTH.md),
  [Zi Wei layers](docs/ZIWEI-LAYERS.md),
  [palace details and flight paths](docs/ZIWEI-DEPTH.md), [timeline](docs/CHART-TIMELINE.md) and a [print report](docs/CHART-REPORT.md). Independent review and release approval remain open.

## Requirement traceability

| Requirement | Chinese-first evidence | Remaining full-product work |
| --- | --- | --- |
| R01: calendar methods | T02-T05 and revised T18 methods verified locally; [D60 checks](docs/TESTING.md); T24 A1–A5 internal worker, C2 interval foundation and [B1–B3/C1 native pilots](docs/TESTING.md#t24-native-checkpoint) | T20 final cross-platform regression; T24 C2 verdicts, C3–D4, local validation, rights and release approval pending |
| R02: cultural festivals | T17: nine Chinese festivals for SG and MY; incomplete coverage explicit | T16-T17 broader curation; T19-T20 |
| R03: MY/SG coverage | T16-T19: 17-region selection, SG pack, MY annual schedules and selected corrections with incomplete coverage | T16-T17 remaining MY amendments/replacements; T20 |
| R04: four languages | T06-T07, T12-T14 | T19 expanded catalogs/review; T20 |
| R05: platforms | T12 accessibility; T13 real devices; T14 | Repeat affected journeys in T20 |
| R06: offline | T08-T11, T13-T14 | T19 regional packs; T20 regression |
| R08: personal charts | T33 example and private previews | PC-01 to PC-07, PC-09 to PC-11 partial, PC-08 open |

## Completion and next executable work

Local Chinese/Saka/estimated Hijri/SG holiday functionality and Chrome offline/update journeys
are verified. Continue with permitted MY annual/amendment
sources, broader cultural curation and human/device acceptance. No unavailable source,
review or device is marked as completed. Publication remains a separate gate.

T14 is a local Chinese-first release candidate, T15 its authorized published
release, and T21 full multicultural delivery. Preserve this distinction in reports.
Do not invent a completion percentage or launch date.

Accounts, personal scheduling, cloud sync, notifications, generative AI,
and PostgreSQL remain outside this backlog unless the PRD changes through
a separately scoped decision. T33 covers chart design, opt-in native research and isolated example and private previews.
