# Verification and Release Readiness

## Mobile month fit (2026-12-27)

In Fit mode the mobile month grid reserves room for the selected date and, in stacked
views, the upcoming holiday heading when 62 px rows still fit. Smaller viewports scroll.
The minimum date target height remains 44 px. At 641–960 px wide and up to 500 px high,
the bottom bar uses horizontal icon/label pairs. Bottom inset space is part of the controls.
Check 360 × 740, 390 × 844, 768 × 1024 and 912 × 381 with the viewport-fit browser test.

Before this adjustment, the deployed build was installed as a WebAPK on a Sony SOG02
(Android 12, Chrome 159). With the app target offline and HTTP cache disabled, a reload
retained Christmas Day, lunar month 11 day 17 and the selected date. A second navigation
worked offline. The online probe returned 200 after restoration. The device remained
connected and a fully disconnected OS boot was not tested.

## Shared host, 2026-12-27

With an existing root worker, the first calendar visit showed an update despite identical page
and worker builds. The regression reproduced the banner before the fix. The hook now distinguishes
the calendar script from the broader host controller. All 13 PWA scenarios passed locally after
the fix. Settings also explains that clearing origin storage may affect other tools.

## Standalone calendar candidate 2026-12-27

Local build `v1-986f1f5-300eaae1` uses base `986f1f5` plus the calendar patch.
The last eight characters identify the first eight hex digits of SHA-256 over
`git diff HEAD -- app scripts` before committing. No personal chart code or local school dates
were used. Node 24.21.0, macOS 27.3.1, Chrome 159.0.8154.113.

- Reproduced T32 in Chrome with two tabs and a cache-bypassing reload. The tab had an
  active registration but no controller. Accepting the update left it on N instead of N+1.
  With the fix, `npm run test:pwa` passed all 12 scenarios, including exactly one navigation
  after acceptance while the other tab stayed on N. The first installation still requires no reload.
- Settings now explains browser storage and clearing offline copies in all four languages.
  Verified the notice at 390, 768 and 1440 CSS pixels with no horizontal dialog overflow.
  A warm offline restart at the root path retained Johor, Malay and the privacy notice.
  Chrome reported no manifest or installability errors on the local candidate.
- The manual checks in [Manual verification](MANUAL-VERIFICATION.md) remain open. Chrome
  emulation does not verify an installed phone, screen readers or language accuracy.
  Hosted CI and publication were not run.

## Layout and UX pass 2026-12-25

macOS, installed Chrome, `main` with the layout commits; not published to the live preview. Other work kept
the computer at a load average of 70 to 900, so the groups ran one at a time with `--timeout=300000`, on
ports 5193 and 4195 (`CALENDAR_E2E_DEV_PORT`, `CALENDAR_E2E_PREVIEW_PORT`), not as one `npm run verify`.

- PASS: typecheck, lint, format, documentation check, production build with the pack check, and 56 of 56
  browser cases in the development group.
- Unit tests: 268 of 271 passed in the full run. The other three hit the 5 s limit under load and passed,
  11 of 11 in their three files, with `--testTimeout=180000`.
- The Heritage audit steps (five styles, both themes, 390 and 1440 px) also ran from a script without a
  time limit: no sideways overflow and no axe finding.
- Before and after screenshots viewed at 1440, 1024, 768, 390 and 320 px in the four languages.
- NOT RUN: the production-preview browser group (stopped after 2 of 56 had passed, when the day ended),
  `test:pwa`, real phone, screen reader, hosted CI. Run these before the next publication.

## Tear-off sheet release 2026-12-23

Windows 11, Node 25.2.1, installed Chrome, commit `627f3ad` (`main`, `gh-pages` and live build ID agree).

- PASS: typecheck, lint, format, documentation check, 284 unit tests, 55 of 55 browser cases in each of the
  development and production-preview groups, and all `test:pwa` scenarios. The groups ran one at a time
  because the computer was short of memory, not as one `npm run verify` command.
- A fresh clone has no school dates: typecheck PASS, 261 unit tests PASS and 9 skipped.
- Live site at 390 and 1440 px: build ID, no console or network errors, Tong Sheng and tithi fields ready,
  忌 opens from 9 to 46 names on the phone width, the sheet reloads offline, and the holiday panel shows
  official school links without dates.
- Every file version in the 22 pushed commits was scanned for school dates, keys and private paths before
  the push: none found.
- Phone layouts viewed by eye at 390 and 320 px, wide layouts at 768 and 1440 px.
- NOT RUN: real phone, screen reader, independent almanac, Malay or Tamil review, hosted CI.

## T25 refresh, multi-tab preferences and PWA update races — 2026-12-20

- Preference writes now keep the validated base record plus per-field override entries. `updatePreferences` commits only changed fields in one IndexedDB transaction without a read-before-write; `BroadcastChannel` reloads the merged record in peer tabs. Concurrent-tab tests in `repository.test.ts` prove date, region and locale patches do not overwrite each other; `use-calendar.test.tsx` mounts two hooks and verifies both tabs converge on the merged state.
- Startup `newerPack`/`newerHolidays` checks and manual `refresh()` share a serialized queue. Manual refresh increments the request generation and aborts the background fetch controller; a stale startup download cannot save or regress a newer pack. `use-calendar.test.tsx` aborts an in-flight startup download and verifies the manual pack remains stored.
- `usePwa` uses attempt generations, clears the 15-second timer on every terminal path, invalidates pending `flush()` callbacks after timeout/failure, ignores stale controller events while updating, and bounds the paint wait with a 100 ms fallback. `use-pwa.test.tsx` covers timeout invalidation, timer cleanup before a later update, and the stalled-rAF fallback.
- `cargo fmt --all -- --check`, `cargo test --release` (79 passed, including the 3 C2 tests) and scoped Clippy with warnings denied passed. `npm run wasm:build`: ABI 5, 68,654 bytes, SHA-256 `d63080a4b5b3f760322aaf3d87013e77f690dba9cdc3113630ff73c2f1b5645f`; `node crates/calendar-wasm/bench.mjs` passed 1,096 research/deity records, 73,414 D60 positions and 3,848 fixture rows.
- `npm run check:app`: 21 test files, 170 tests, typecheck, lint and Prettier passed. `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run test:browser`: 96 Chrome tests passed. `npm run test:pwa`: all 11 scenarios passed, including the immediate touch reload, explicit N+1 activation, offline worker facts and failure recovery. `npm run check` passed after documentation updates. The default port 5173 was already occupied by an existing Vite process and was left untouched.
- Hosted CI is NOT RUN (Actions disabled), and the human/device gates below remain NOT RUN.

## T22 computed 2029–2036 lunar pack — 2026-12-20

Owner selected the computed 2029–2036 option after the legacy-table verification below. `cargo run -p calendar-core --example export_lunar -- 2029 2036 data/raw/computed` generated `meeus-2029.csv`–`meeus-2036.csv` (2,922 rows) from the Rust `LunarTable`; hashes are recorded in `data/raw/computed/sources.json` and source kind `meeus-computed` is explicit. The permanent Rust test `committed_computed_rows_2029_2036_match_the_lunar_table` passes all 2,922 rows against `LunarTable` and rejects uncertain rows; `chinese_golden` now has 7 passing tests.

`npm run data:build` ran deterministically twice and produced `lunar-2026-2036-769610192c75`: 4,018 records, 11 sources (HKO `hko-csv` 2026–2028 plus `meeus-computed` 2029–2036), file `chinese-2026-2036.json`, SHA-256 `3302de54b8e47e30be42b18432a1bd9ce0a0d893e0da34de1365202cce860bda`. The holiday pack rebuilt to `holidays-2026-2027-11baac8c11e0`; holiday/observance coverage stays 2026–2027. Legacy saved HKO packs (`hko-2026-2027-...`, `hko-2026-2028-...`) remain valid under the version-based validator. HKO legacy text files remain verification-only and are not packaged.

`npm run check:app` passed 21 files / 171 tests plus typecheck, ESLint and Prettier. Tests cover all 4,018 lookup days, `2037-01-01` unavailable, 2028 leap month 5, computed 2029–2036 boundaries and leap starts (2031-04-22 leap 3, 2033-12-22 leap 11, 2036-07-23 leap 6), old saved pack validation, corrupt computed sources and browser version labels. `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run verify` passed 96 Chrome tests and 11 PWA scenarios after the pack extension; hosted CI and installed-device checks remain NOT RUN.

## T22 HKO legacy verification for 2029–2036 — 2026-12-20

The HKO open-data CSV endpoint for 2029 still returned HTTP 404. Eight official HKO legacy conversion text files were retrieved from `https://www.hko.gov.hk/en/gts/time/calendar/text/files/T{year}e.txt` for 2029–2036 (SHA-256):
`7aaab28de4a750dea991f6308a69e9361e8219827f53dfce225ff5f7f6b77e0a` (2029),
`6235122d90c2934cb6aef2f5702988ec13c03d4fd4459e1b160dc15d49788423` (2030),
`20ae7b108634f677e6283c920fd5106964b8b5fba2aecd16bba07b0b3533f295` (2031),
`6ba28a15663ae9c7f460eaa823ebe134ba195fcb6b7337e619d511df1899b258` (2032),
`f7937894bf740a8b3fa1b348ba718b2cd7d017ae743018a01c138e1c765c4fee` (2033),
`a73bc77280d0dd6cc860cdc9e69cc199877e4b92d4a6f9ecd713a2e15ec43138` (2034),
`8653abef97319f541a403ce39583b4c3585256a250acdc9eb11a6412be0584db` (2035),
`db2d70ab2ef6747467c4df2c63ef3a93c582525dc7f64f99811135441168fa85` (2036).
A temporary Rust test (removed after passing) compared `LunarTable::build(2028, 2037)` (Meeus) with every day in those tables: 2,922 days checked (including 2032 and 2036 leap days), 0 differences, 0 `uncertain` days, leap-month starts 2031-04-22 (3rd), 2033-12-22 (11th) and 2036-07-23 (6th). The HKO conversion index note lists near-midnight moon/term dates from 2021 onward (mostly 2057–2097); none fall in 2029–2036. Raw legacy files were not added to `data/raw/hko/`; reuse terms for legacy HKO text files are not established. At that verification point the app pack/UI were still 2026–2028; the owner decision and computed pack followed in the section above.

## T24 C2 local hour intervals — 2026-12-20

[Source](../crates/calendar-core/src/tong_sheng/hours.rs) · [tests](../crates/calendar-core/tests/hours.rs). `local-hour-branch/v1` defines fixed +08:00 local civil minutes 0–1439 as half-open two-hour intervals: 子 Early `[00:00, 01:00)`, 丑 `[01:00, 03:00)` through 亥 `[21:00, 23:00)`, and 子 Late `[23:00, 24:00)`. Both halves of 子 carry a typed `ZiHalf` and belong to their respective civil date; day changes at civil midnight. Three tests cover all 1,440 minutes against an independent table, every boundary ±1 minute, 23:00/23:59/00:00/00:59 and invalid minutes. Hour stems, 吉时 verdicts, source review, transport and UI are NOT RUN/NOT IMPLEMENTED; hourly verdicts remain sourced separately.

## T24 A5 daily deity transport — 2026-12-19

- `cargo fmt --all -- --check`, `cargo test -p calendar-wasm` (3 passed), `cargo test -p calendar-core --test deities` (4 passed), clippy for `wasm32-unknown-unknown` with `-D warnings` and `cargo check -p calendar-wasm --target wasm32-unknown-unknown` passed. The WASM unit tests include ABI 5 record width, identity values, independent A1 day facts at an uncertain boundary, invalidation on failure and the unchanged 26-field ABI 4 call.
- `npm run wasm:build`: ABI 5, 68,654 bytes (+1,714 vs ABI 4), SHA-256 `d63080a4b5b3f760322aaf3d87013e77f690dba9cdc3113630ff73c2f1b5645f`. `node crates/calendar-wasm/bench.mjs`: 1,096 A2–A4 and daily-deity records, 73,414 D60 positions and 3,848 lunar fixture rows passed.
- `npm run test:app -- src/wasm`: 34 passed. Real-module tests cover the ABI 4 26-field record, worked A5 dates and instant contrast, the uncertain Li Chun window, corrupt A5 records, ABI 2/3/4/5 negotiation and worker request correlation. A temporary check against the saved ABI 4 module (`daeca9c9f49d92a2eb88bfc04fd23d7151651d6a16f288c9694e2759216598e4`) loaded it as ABI 4, preserved D60, astronomy and 26-field research, and rejected a deity query as `unsupported-capability`; the check was removed after passing.
- `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run verify` passed locally: site check (9 pages, 70 local links), 164 app tests, 96 Chrome cases and 11 PWA checks (`test-1797691354427-N` / `-N1`). Plain `npm run verify` first stopped on the occupied default port 5173 (an existing Vite process started earlier); it was left untouched and the suite reran on alternate ports. Both PWA builds used ABI 5; the built worker returned D60, A2–A4 and A5 results offline before and after an accepted N+1 update, and rejected invalid research or deity requests.
- Cross-ABI service-worker rollback, mixed old-tab assets, installed devices, screen readers and local cultural review remain NOT RUN. A5 is internal research only: no advice, hourly result, UI enablement, publication or hosted CI.

## T24 native checkpoint

**2026-12-19 · through C1.** The final targeted run passed **51 Rust tests**: 9 `calendar-core` unit tests filtered to `tong_sheng`, 40 integration tests across `mansions`, `tong_sheng`, `solar_pillars`, `officers`, `deities`, `markers`, `marriage` and `activities`, and 2 `calendar-wasm` unit tests. The C1 reference walk and B3 comparison each covered all 1,096 pilot dates. `cargo fmt --all -- --check`, scoped Clippy with warnings denied, `cargo check -p calendar-wasm --target wasm32-unknown-unknown` and `npm run check` passed.

This is not a workspace release run. The earlier ABI 4 transport results below predate B1–B3 and C1; do not add the counts or treat them as browser coverage of native-only fields. Full `npm run verify` after those changes, hosted CI, installed-device tests, screen readers and independent local review: **NOT RUN**. See the [handoff](TONG-SHENG-ENGINE-PLAN.md#engineering-handoff) for remaining gates.

## Holiday validation and astronomy recovery — 2026-12-19

- Commit `6529da1` hardened observed-holiday scope and coverage-source validation in
  [holidays.ts](../app/src/domain/holidays.ts), added the MY coverage build guard in
  [my-holidays.mjs](../scripts/my-holidays.mjs), updated the R07 comment in
  [astro.rs](../crates/calendar-core/src/astro.rs) and added bounded transient initialization retry in
  [use-astro.ts](../app/src/wasm/use-astro.ts). Targeted tests cover invalid observed widening, mismatched
  coverage country/year, sparse MY coverage and retry exhaustion/reconnect.
- Validation in the shared working tree: `npm run check:app` PASS (19 files, 164 tests; typecheck, lint
  and Prettier); `npm run data:build` run twice with identical hashes; `my-holidays.test.ts` PASS;
  `npm run test:pwa` PASS all 11 scenarios (`test-1797690973448-N` / `-N1`).
- Browser evidence: `CALENDAR_E2E_DEV_PORT=15173 CALENDAR_E2E_PREVIEW_PORT=14175 npm run test:browser`
  passed 94 of 96 cases. Two `production-preview` cases hit a Playwright runner protocol error
  (`Test not found in worker process`) rather than an assertion failure; isolated rerun of both passed
  (2/2). A full green browser pass was not obtained during concurrent ABI 5 workspace edits. Hosted CI,
  installed devices and screen readers remain NOT RUN.
- **Uncommitted follow-up:** [calendar.worker.ts](../app/src/workers/calendar.worker.ts) initialization
  recovery and [calendar.worker.test.ts](../app/src/workers/calendar.worker.test.ts) remain in the
  working tree because they depend on the pre-existing worker refactor and concurrent ABI 5 edits in the
  same files. ABI 5 deity stubs added to [use-astro.test.tsx](../app/src/wasm/use-astro.test.tsx) also
  remain for that concurrent work. Do not treat these as committed.
- **Recorded, not fixed:** [T25 in task.md](../task.md) tracks multi-tab preference overwrite, startup
  vs manual pack refresh overlap, PWA update timer/flush races and background-tab rAF stall. See also
  [calendar refresh](../app/src/data/use-calendar.ts) and [PWA update](../app/src/pwa/use-pwa.ts).

## T24 C1 daily mansion pilot

[Native checks](../crates/calendar-core/tests/mansions.rs) cover all 28 identities and classifications, seven 甲子 starts, 420-day recurrence, both year changes, leap day, the leap lunar month, a jie uncertainty window, late Zi, midnight and invalid/out-of-scope requests. A Gregorian count from a [separately derived Sunday anchor](TONG-SHENG-RULE-RESEARCH.md#c1-daily-mansion-hypothesis) checks all 1,096 dates without using the production weekday calculation. This tests the chosen convention, not the Moon's location or agreement with a local almanac.

## T24 B3 monthly activity subset

[Activity tests](../crates/calendar-core/tests/activities.rs) compare all seven linked B2 traces with the separate marriage query across 1,096 dates, distinguish nine mapped IDs from the unavailable home-entry slot and exercise the 24 new conditions. Targeted cases separate ceremonial offerings from prayers, construction from burial and market opening from contract signing. Also cover jie uncertainty, late Zi, date validity, scoped withdrawals and the corrected 地囊 pair. The [activity dictionary](TONG-SHENG-RULE-RESEARCH.md#b3-activity-dictionary-and-evidence) is provisional. Software regression is not a licensed or independently reviewed holdout.

## T24 B2 monthly marriage pilot

[Native tests](../crates/calendar-core/tests/marriage.rs) cover all six grades with and without virtue, the Feb 4/5/17 reversals, month-boundary ambiguity, linked omission versus persistent restriction, blanket and deletion cases, withdrawals, and the 1,096-date interval. [Unit tests](../crates/calendar-core/src/tong_sheng/marriage.rs) isolate one-sided, empty, balanced and unresolved inputs, competing severities and non-cascading links. The [monthly hypothesis](TONG-SHENG-RULE-RESEARCH.md#b2-monthly-marriage-hypothesis) is not an annual publication test or an independent cultural review.

## T24 B1 native marker pilot

[Graph tests](../crates/calendar-core/src/tong_sheng/markers.rs) cover duplicate IDs, cycles, dangling dependencies, reversed declaration order and missing month context. [Candidate tests](../crates/calendar-core/tests/markers.rs) exercise a hit and miss per ID, coincident polarities, a suppressed raw hit, withdrawn dependencies, 23:00 versus midnight, uncertain Li Chun, invalid inputs, both range edges and the 1,096-day pilot including the leap month. These test a [candidate interpretation](TONG-SHENG-RULE-RESEARCH.md#b1-candidate-register), not the grade table or an independently verified wedding decision.

## T24 A2–A4 research transport — 2026-12-19

- `cargo test --release`: 46 workspace tests passed, including the concurrently present native A5 tests. Rust format, Clippy with warnings denied and wasm32 check passed. The [ABI 4 tests](../crates/calendar-wasm/src/facts.rs) check record invalidation, index bounds, malformed inputs and independent A4 facts at an ambiguous Li Chun crossing. A5 was outside ABI 4; the later ABI 5 transport is recorded above.
- `npm run wasm:build`: ABI 4, 66,940 bytes (+5,550 vs ABI 3), SHA-256 `daeca9c9f49d92a2eb88bfc04fd23d7151651d6a16f288c9694e2759216598e4`. `node crates/calendar-wasm/bench.mjs`: 1,096 research records with all 26 slots read, 73,414 D60 positions and 3,848 lunar fixture rows passed. `npm run test:app -- src/wasm`: 27 passed including real-module dates, UT windows, invalid records, legacy negotiation and adapter request correlation.
- Temporary Chrome 159 probe: transpiled adapter plus built worker, service workers disabled. The new worker accepted saved ABI 2 → 3 → 4 → 3 modules with astronomy and lunar month queries, D60 on 3/4 only and research on 4 only. The saved v3 worker rejected v4 with `abi-mismatch`. In batches of 32, compare all 1,096 dates to native `calendar-core` (civil JDN, D60 position, year/month stems and branches, opening and closing month longitudes, officer, opposing branch, animal and sha). Zero differences. Also checked before/at/after Li Chun 2026 and rejection of 2029-01-01. Probe, older binaries and comparison output not committed. Software parity is not a local cultural review.
- Local `npm run verify` passed: 153 app tests, 96 Chrome cases and 11 PWA checks (`test-1797685787418-N` / `-N1`). The built worker returned date, instant and uncertain A2–A4 results offline before and after accepted activation. Both builds used ABI 4, not a cross-ABI service-worker rollback. Hosted CI, installed devices, screen readers and local cultural review were not run.

## T24 A5 native daily deity pilot

[Rotation tests](../crates/calendar-core/tests/deities.rs) cover twelve named positions, both paths, wraparound and the Li Chun disagreement with A3. Walk 1,096 dates from a worked starting point, changing the expected index at the 36 pinned JPL jie dates; check all 144 month/day branch pairs and probe the instant window on both sides and inside. The [A2 unit cases](../crates/calendar-core/src/tong_sheng/pillars.rs) also exercise missing context and a synthetic midnight ambiguity. [Source limits](TONG-SHENG-RULE-RESEARCH.md#candidate-a5-daily-deity-rotation) apply: the ephemeris checks timing, not tradition. No A5 browser or hourly behavior is exposed.

## T24 A4 native clash pilot — 2026-12-19

- `cargo test --release`: 41 workspace tests passed. Rust format, Clippy with warnings denied, Rust docs and wasm32 check passed. [Five integration tests](../crates/calendar-core/tests/clash.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Check six pairs in both directions, each animal and all four day trines, all 60 stem/branch combinations across 1,096 civil dates, year/term/leap boundaries and typed errors. No clock or zone conversion is required by A4.
- Temporary comparison against the locally available [lunar-javascript 1.7.9](YI-JI-SOURCES.md) package: enumerate the Rust pilot days, construct `Solar.fromYmd(year, month, day).getLunar()` for each, compare normalized opposite branch, animal and direction to `getDayChong()`, `getDayChongShengXiao()` and `getDaySha()` respectively. Each field had 0 differences over 1,096 dates. No supplier tables, output files, code or dependencies were added. Software agreement does not validate a historical interpretation or MY/SG practice. See [A4 evidence limits](TONG-SHENG-RULE-RESEARCH.md#candidate-a4-opposition-animal-and-daily-direction).
- `npm run wasm:build` and `node crates/calendar-wasm/bench.mjs` passed. ABI 3 was byte-identical to A3 (61,390 bytes). At this native checkpoint A4 had no exported, UI or advice path.
- Local `npm run verify` passed: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797684749506-N` / `-N1`). These are app regressions, not A4 user-facing tests. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A3 native officer rotation — 2026-12-19

- `cargo test --release`: 36 workspace tests passed. Rust format, Clippy with warnings denied, Rust docs and wasm32 check passed. [Unit checks](../crates/calendar-core/src/tong_sheng/officers.rs) walk all 144 branch pairs, month-only and simultaneous transitions. [A2 error cases](../crates/calendar-core/src/tong_sheng/pillars.rs) verify that missing prior context and an uncertain civil boundary yield no officer.
- [Five integration tests](../crates/calendar-core/tests/officers.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Start from 2026-01-01 (Yi Hai day in a Zi month, Bi) and advance daily except on the 36 [reference jie dates](../tests/fixtures/solar-terms-jpl-1900-2100.csv). All 1,096 dates matched. Check local midnight and 23:59:59, one hour before and after each reference crossing, unavailable results at each reference instant, all twelve names and wrap, Li Chun disagreement and the 2028 leap fifth month. These are derived arithmetic fixtures, not independent almanac or local cultural validation.
- `npm run wasm:build` and `node crates/calendar-wasm/bench.mjs` passed. ABI 3 remained byte-identical to A2 (61,390 bytes). At this native checkpoint A3 had no exported, UI or advice path.
- Local `npm run verify` passed: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797683839960-N` / `-N1`). This is app regression evidence only. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A2 native solar pilot — 2026-12-19

- `cargo test --release`: 30 workspace tests passed. Rust format, Clippy with warnings denied, wasm32 check and `cargo doc -p calendar-core --no-deps` passed. [Five integration tests](../crates/calendar-core/tests/solar_pillars.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. The computation itself always uses +08:00, not historical timezone rules.
- [DE440s fixture](../tests/fixtures/solar-terms-jpl-1900-2100.csv): enumerate 1,096 local dates from 2026-01-01 Yi Si year / Wu Zi month, advancing stem and branch independently at reference jie dates. All matched. All 36 reference crossings fell inside the model's ±20 minute windows. Test one hour before and after, reference and computed instants, earliest and latest edges, and the 36 non-changing principal terms. This checks consistency and timing, not the traditional anchors or MY/SG acceptance.
- Cases include 2026 Lunar New Year after Li Chun, 2028 before it, and the 2028 leap fifth month: June 23 and July 22 do not reset solar months; July 6 advances the month within the leap month. [Two unit tests](../crates/calendar-core/src/tong_sheng/pillars.rs) cover absent prior-year data and a synthetic 00:02 crossing. The initial test expected the wrong ambiguous date; with the date method only the preceding day is disputed, since both possible transitions are effective by the later midnight.
- `npm run wasm:build`: still ABI 3, 61,390 bytes, SHA-256 `8dcf4aa9ee33eaef7a0cc71cb956e2288e2493c305140efb60b077c846770e1e`. Bytes changed, but a temporary Node comparison with the saved A1 binary found identical exports and identical `astro_day`, `ts_day_position`, `lunar_get`, `saka_get` and `hijri_get` replies for all 73,414 dates after `lunar_build(2026, 2029)`. The Node benchmark also passed. A2 was not exported at this native checkpoint.
- `npm run verify` passed locally: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797681239021-N` / `-N1`). These cover existing app behavior, not an A2 UI. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A1 worker transport — 2026-12-19

- `cargo test --release`: 23 passed. Rust format, Clippy with warnings denied and wasm32 check passed. `npm run wasm:build` produced ABI 3, 61,390 bytes (+776 vs ABI 2), SHA-256 `5f4adf680ec7f8bebc6e5eda74826579e8bd0c9697dc934eb06603e5b2e311d0`. `node crates/calendar-wasm/bench.mjs`: 73,414 D60 positions before lunar initialization and 3,848 lunar rows, zero mismatches. [Real-module tests](../app/src/wasm/engine.test.ts) compare all positions to TypeScript and reject both range neighbours.
- Temporary local Chrome 159 probe (no service worker): new built worker and transpiled adapter with saved P0 v2 → v3 → v2 modules preserved the 2026-02-04 solar term and 2026-02-17 lunar day. Position returned unsupported → 59 → unsupported. Saved old worker rejected v3 with `abi-mismatch`. All 1,096 dates in 2026–2028 matched TypeScript through the new worker. Local startup p50/p95 20.3/43.5 ms (10 workers), warmed 42-day astronomy round trip 0.2/0.5 ms (100 calls). Not device measurements. Old binaries and probe not committed; the permanent v2 unit tests use doubles.
- Local `npm run verify` passed: 149 app tests, 94 Chrome cases and 11 PWA checks (`test-1797678668829-N` / `-N1`). Both builds used ABI 3. [Offline probes](../scripts/test-pwa.mjs) started fresh workers before and after user-approved activation. This is not a cross-ABI service-worker rollback test. Separately, `playwright test app/e2e/heritage.spec.ts -g 'D60 advances'` passed both development and preview with the WASM fetch blocked.
- No hosted CI, installed-device, screen-reader or cultural review. Arithmetic parity is not evidence for advice.

## T24 A1 native D60 — 2026-12-19

- `cargo test --release`: 22 passed across the workspace. [Three A1 tests](../crates/calendar-core/tests/tong_sheng.rs) cover the anchor, wraparound, named checkpoints, malformed date fields, unsupported years and all 73,414 civil dates in 1900–2100, including the 1,096 pilot dates. A separate Gregorian ordinal enumeration checks position, stem and branch. This checks arithmetic, not 73,414 independently sourced observations. Run `cargo test -p calendar-core --test tong_sheng` for A1 alone; parser cases are in the full suite.
- Temporary direct comparison: enumerate the same interval from `CivilDate` in native Rust, emit date and numeric indices, then call the current [TypeScript dayCycle](../app/src/domain/day-cycle.ts) for each date in Node under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Compare position and the Chinese name assembled from the two indices. Zero mismatches in all four runs. The comparison harness was not added to the project; no browser or WASM parity claim for A1.
- `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings` and the wasm32 check passed. A separate release build of `calendar-wasm` remained byte-identical to the P0 ABI 2 module (60,614 bytes); the existing Node benchmark checked 3,848 rows with no mismatches. A1 was not exported at this earlier checkpoint. No UI, advice or personal-data path was added.

- `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify`: PASS, 140 unit tests, 94 Chrome journeys and nine offline/update scenarios (`test-1797677240016-N` / `-N1`). The earlier entry-test timeout did not recur; no timeout or application code was changed to address it, so its cause remains open. Hosted CI, installed-device and screen-reader checks NOT RUN.

## Prior Tong Sheng runs

**T24 P0 rerun, 2026-12-19 — full gate FAILED.** See the [engineering baseline](TONG-SHENG-P0.md) for the repeated entry-test timeout, isolated pass, Rust/WASM measurements and bounded browser checks. This was a later run against the uncommitted workspace. It did not reach the full browser or PWA stages; the earlier run below remains historical evidence only.

Earlier 2026-12-19 local Tong Sheng run: `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify` PASS (140 unit tests, 94 Chrome journeys, nine PWA scenarios, builds `test-1797653801265-N` / `-N1`). Hosted CI, installed devices and screen readers NOT RUN.

**Planned R01 extension — NOT RUN:** the [Option D acceptance matrix](TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover) and [personal privacy checks](TONG-SHENG-ENGINE-PLAN.md#proposed-interfaces-and-data-lifecycle) are future gates. The D60 results below do not verify advice or personal calculations.

R01 [Tong Sheng](TONG-SHENG.md): `day-cycle.test.ts` covers the full range, three upstream checkpoints, invalid dates, Li Chun, year and leap boundaries. `heritage.spec.ts` checks the disclosure, keyboard visibility preference and reload in a non-Asian device zone. `scripts/test-pwa.mjs` checks offline day names across navigation. Personal inputs, unknown birth time and chart boundaries are proposal-only, NOT RUN.

Production-preview Tong Sheng captures at 2026-02-17, Johor: [English light, desktop sheet](../design/malaysia-calendar-concepts/evidence/tong-sheng-1440.png) and [Simplified Chinese dark, phone viewport](../design/malaysia-calendar-concepts/evidence/tong-sheng-390.png). Automated Chrome, not installed-device or assistive-technology evidence. A one-off comparison of the 60 pinyin pairs against HKO table 2 matched in order ignoring case and tone marks; this does not verify tones.

Status: local domain/storage/browser/PWA checks pass; full release acceptance is partial.
Updated: 2026-12-18.

Hosted CI is not used any more (billing, 2026-12-18); `npm run verify` is the local gate. The latest local results are below. Earlier baselines keep their original counts. NOT RUN: any further GitHub-hosted CI, physical devices, screen readers, independent ms/ta review.

## Viewport-fit month sizing (local working tree)

**PASS:** `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify`:
123 unit/integration tests, 82 development/production Chrome cases, nine PWA
scenarios, documentation/build/typecheck/lint/format checks. The first run found
an unavailable ResizeObserver in jsdom, a phone select-name violation, and a
compact phone row regression; these were corrected before the passing run.
Hosted CI and publishing were not run.

[Rendered-size tests](../app/e2e/viewport-fit.spec.ts) cover five/six-row months
in Classic, Heritage (Classic Blue and Kalendar Kuda), Cultural, Compact and
Planner at 1440×900, 1024×768 and 768×800 CSS pixels, plus scroll persistence,
independent side-panel scrolling, phone fallback, keyboard navigation, four
locales and 150% CSS zoom. For Kalendar Kuda, measured weekday-bottom / last
row / usable bottom (CSS px) were: 1440×900 five rows 251/890/900, six rows
251/890/900; 1024×768 five 313/758/768, six 313/758/768; 768×800 five
355/729/739, six 303/729/739. At 390×620, five rows ended at 706 and six
at 751 against the bottom navigation top of 559: scrolling is intentional.
The date target floor remains 44px. Fit uses compact event markers in cells;
full event names remain in accessible date labels and day details. The
scroll-mode desktop pane retains generous rows.

Automated captures (ignored runtime artifacts) include
`test-results/viewport-fit-fit-measures--f3d30-at-desktop-and-tablet-sizes-development/kuda-fit-1440.png`,
`test-results/viewport-fit-larger-scroll-13a79-panels-scroll-independently-development/kuda-scroll-1440.png`,
and `test-results/viewport-fit-zoom-and-four-2da63-gets-and-scrolling-fallback-development/kuda-zoom-1024.png`.
This is automated Chrome evidence only; physical installed devices, native
browser zoom controls, screen readers and independent translation review are
**NOT RUN**. Extremely short or enlarged layouts scroll rather than guarantee a
single-screen month.

## Malaysia Heritage calendars

**PASS** (2026-12-18, working tree on `a6c79e981109`, macOS arm64, Node 24.21.0,
Chrome 159.0.8154.110): `npm run build` then `npm run verify` with isolated
Playwright ports 5194/5195. The gate passed the documentation check,
123 unit/integration tests, 72 development/production Chrome cases, and nine
PWA scenarios. Packs: `hko-2026-2028-9ca4e404fa31` and
`holidays-2026-2027-53246b1ba5ee`. Worker builds:
`test-1797603786580-N` and `test-1797603786580-N1`.

The [heritage browser journeys](../app/e2e/heritage.spec.ts) exercise civil-day
navigation, leap and year boundaries, out-of-range data, the Johor/Singapore
holiday distinction, source links, week start, keyboard selection, and storage
across reload. They use desktop Chrome at 320, 390, 768 and 1440 CSS pixels,
four locales, both themes, reduced motion, and a 200% root font-size reflow
check. The [layout suite](../app/e2e/layouts.spec.ts) runs axe for all five
Heritage styles at phone and desktop sizes in both themes. See the
[concept and capture guide](../design/malaysia-calendar-concepts/README.md).

The [local PWA test](../scripts/test-pwa.mjs) reloads both layouts offline at
`/calendar/` with cached packs, verifies persisted date and week-start, and
checks that the red tear-off survives a real, explicitly accepted N-to-N+1
worker update. This is automated browser evidence, not an installed-device,
physical text-size, screen-reader or independent language review. Those checks
remain **NOT RUN**. Hosted CI was not run and nothing was published.

## Calendar-first refinement (local, 2026-12-17)

The subsequent refinement uses the current workspace, not the original two-panel
layout, as its baseline. See `design/calendar-first/README.md` for the AC-01 to
AC-14 evidence, measurement protocol and limitations. Run `npm run wasm:build`
before the UI checks. The added `calendar-first.spec.ts` exercises the eight
requested viewport pairs from 360×800 to 1920×1080, both themes, four languages,
combined date states, drawer and sheet return focus, sources, layers and boundaries.
R01 visibility regression: [calendar-visibility.spec.ts](../app/e2e/calendar-visibility.spec.ts) exercises both defaults, each calendar alone and both hidden in all four locales. It checks saved settings after reload, Red tear-off details and disclosures, Kalendar Kuda’s key, and visible and accessible date labels when switching grids.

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
| Holiday integrity | PASS, 17 jurisdictions; 26 SG official, four SG cultural and 117 MY records; 12 BKPP date/state-column fixtures, real Kedah withdrawal, explicit extra/observed dates, ten total observed links, incomplete/unknown/verified-empty and provisional/disputed states | MY annual snapshots and selected amendments only; remaining source gaps are not complete coverage |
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

Added on 2026-12-25, on a heavily loaded Mac:

- **A fixed bar can hide half of a control.** axe `target-size` counts a control as too small when the fixed
  bottom navigation covers part of it, and that depends on where the page is scrolled. Audit with the page
  scrolled to its end, where nothing may be left under the bar (`workspace.spec.ts`, `foundation.spec.ts`).
- **What a cell holds is an input to Fit screen.** A larger date numeral or one more line raises the smallest
  row a cell can take, and a six-week month then runs below the screen on a tablet or in Cultural. Run
  `viewport-fit.spec.ts` after any change to cell type or content. A 36px numeral pushed the Cultural March
  grid 32px past the limit at 768px.
- **On a loaded computer, raise the limits, then read the log.** Run one group at a time with
  `--timeout=300000` (`--testTimeout` for Vitest). A timeout whose log only says "element is not stable" or
  "waiting for fonts to load" is the load. "Intercepts pointer events", a wrong text or a wrong number is
  the app.
- **Once Heritage is chosen, `/Classic/` matches four radios** in the Layout panel (Classic Navigation and
  the three Classic styles). Name the layout `/Classic Navigation/`.
- **Text for screen readers needs a positioned scroll container.** Absolutely positioned `.sr-only` text
  inside a scrolling pane is placed against the page unless the pane is `position: relative`, and then
  lengthens the page by a few pixels.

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

### Holiday filters and state notices (2026-12-27)

The phone case in foundation.spec.ts checks school groups, newest official link, switching between states, past and upcoming holidays, year-specific warnings and overflow. Domain cases assert the exact subdivision for each new observed record. The year selector is for browsing only. Long-weekend suggestions remain forward-looking.

### Compact month labels (2026-12-27)

In a single-region Fit month with enough height, the first unconditional holiday or festival may replace its marker with a short label. A provisional date keeps its question mark. A translation that does not fit leaves the marker intact. The full name, status and secondary events remain in the date description and day details. The phone viewport case exercises the secondary phase, a substitution, a festival, four locales and the short landscape fallback. Dense, compact and comparison modes retain their markers.
