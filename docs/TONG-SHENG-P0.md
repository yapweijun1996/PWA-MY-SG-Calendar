# T24 P0 — engineering baseline and Option D review

**2026-12-19 UTC · baseline recorded, release gate failed.** Scope: [R01](PRD.md), existing R07 infrastructure and [all 22 planned work packages](TONG-SHENG-ENGINE-PLAN.md). Review of the local workspace, not a certification of the live site. No new engine code, production rules, advice data, birth form, account, supplier contact or deployment. The [historical register](TONG-SHENG-RULE-RESEARCH.md) and [interface design](TONG-SHENG-INTERFACES.md) are research outputs, not enabled features.

**Decision:** proceed with isolated A1 engineering and synthetic transport tests. Do not enable advice. The day arithmetic is reusable, but a civil day label is not a rule for selecting a month or a verdict. Do not use an unflagged daily solar term to decide an exact birth-time boundary. Resolve the existing test instability separately from rule development.

## Environment and reproducibility

- Local HEAD `a6c79e98110922044a6047b5c8e999f550f377fa` plus pre-existing work: 28 tracked modifications, 19 untracked files counting individual evidence files (47 local paths total). HEAD alone cannot reproduce these results. [D60](../app/src/domain/day-cycle.ts), its tests and the new Heritage components were already present. No checkout, reset, dependency installation or changes to app code.
- Darwin arm64, Rust 1.100.1, Cargo 1.100.1, `wasm32-unknown-unknown`, Node 23.10.0, npm 10.9.2, Vitest 4.1.12, Playwright package 1.65.0, headless desktop Chrome 159.0.8154.110. No installed-device, mobile CPU or screen-reader measurement.
- Profile metadata recognized the Node project, not Rust command semantics; checked [development commands](DEVELOPMENT.md) and manifests directly. Static impact CLI stopped with `PROJECT_CONFIG_INVALID` for `tsconfig.app.json` (expects a literal `tsconfig.json`/`jsconfig.json`). No empty-graph inference. The route below is from manual source inspection. KB connection unavailable; no claim of having loaded a remote PWA procedure.

## Executed checks

| Command or probe | Observed result | Limit |
| --- | --- | --- |
| `cargo test --release` | PASS on retry, 19 tests (6 + 6 + 6 + 1); first 60 s compilation budget expired, retry build took 3m05s | Existing Rust suites only; no A1 Rust implementation yet |
| `npm run wasm:build` | PASS, ABI 2, 60,614 bytes; SHA-256 `3f7bcf4c5658726a04fe0d2c4a9386efd7fd07db3aa2bdc210038787cf9e4d85` identical before/after and in the preview build | No ABI changes |
| `node crates/calendar-wasm/bench.mjs` | PASS, 3,848 fixture rows, 0 mismatches; gzip 25,922 B, Brotli 22,933 B. Compile 3.034 ms, instantiate 0.434 ms, `lunar_build(2026,2029)` 1,446 rows in 6.735 ms. 42-day month batch p50/p95 0.0115/0.0456 ms | One Node/V8 run, 200 warmups + 500 samples. Experimental lunar/Saka/Hijri batch, not the UI astronomy path or verified 2029 coverage |
| `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify` | **FAIL**. Site check, TypeScript, lint and formatting passed. 139/140 unit tests passed; [entry mount](../app/src/main.test.tsx) exceeded 5,000 ms (5,635 ms). | Full browser and PWA stages not reached. Do not replace with the earlier [passing snapshot](TESTING.md). |
| `npm run test:app -- src/main.test.tsx` then a separate `npm run test:app` | Isolated PASS (4.60 s test time); suite again **FAIL** 139/140, same test 5,539 ms | Timing-sensitive under suite conditions. Not evidence of a confirmed cause. No threshold changed. |
| `npm run build:app` | PASS; validated both built packs; 16 precache entries | A successful build is not offline acceptance |
| `./node_modules/.bin/playwright test app/e2e/heritage.spec.ts --global-timeout=150000` (same port variables as above) | Six development and two preview cases passed, four not run. Command **failed** at the global limit. | Bounded run, not all browser journeys |
| Same spec `--project=production-preview --global-timeout=180000` on dev/preview ports 5198/4198 | Six preview cases passed; suite/teardown timed out and exit code was 1. | All six cases observed passing in both modes across the two runs; neither invocation was green. No offline or installed-device conclusion. |

**Next diagnostic:** run the unmodified unit suite with one worker and default timeout, then compare default concurrency on the same idle machine. Time module import separately from React mount before changing code. Capture preview server startup/teardown separately from assertion time; rerun with a realistic process budget. Require a fresh unmodified `npm run verify` after the underlying issues are resolved. Hosted CI, publication, N→N+1, installed devices and screen readers **NOT RUN** in this pass.

### Browser worker measurements

Temporary loopback-only probe, not a committed benchmark: serve the exact built `calendar.worker-MEk_XjzR.js` (SHA-256 `7cb33fba67bab71a10bebdb0df9e264e514424c8661c85872a8ee916f6a47921`) and WASM with `Cache-Control: no-store`, service workers blocked. In one Chrome session create ten fresh module workers sequentially. Measure from construction through the `init`/`ready` exchange. For each worker issue one warmup and ten serial `astros` requests of 42 days starting at JDN 2461076; check matching ID, 42 results and 315° on day one, then terminate. Nearest-rank percentiles from `performance.now()`:

| Path | Samples | Min / p50 / p95 / max, ms |
| --- | ---: | --- |
| New worker to ready, including fetch and engine init | 10 | 25.5 / 59.3 / 510.5 / 510.5 |
| Warm astronomy range message round trip | 100 | 0.1 / 0.3 / 1.4 / 8.1 |

Worker-cold, **not** ten fresh browsers or cleared V8 caches. Startup p95 is the slowest of ten, not a stable service target. Includes the current eager experimental lunar build. Do not attribute the outlier to it without an A/B measurement. No rendering, user interaction, offline cache or Tong Sheng computation measured.

### Calendar accuracy and uncertainty

Temporary read-only probes used the compiled Rust library, Python Gregorian ordinals and existing ABI 2. To reproduce, enumerate `2026-01-01 ≤ date < 2029-01-01`, round-trip `CivilDate` via JDN, compare to `date.toordinal() + 1721425`, and call `astro_day` for each JDN. Group [JPL fixtures](../tests/fixtures/solar-terms-jpl-1900-2100.csv) by (year, longitude). Compare the low five term bits to the fixture's `floor(ut_jd + 0.5 + 8/24)` day and `abs(solar_terms(year).ut_jd − reference) × 1440` minutes. These computations check the existing astronomy baseline, **not** local calendar advice.

- All 1,096 dates round-tripped and matched ordinals. A separate fixed-day vs anchor arithmetic comparison covered all 60 positions (44 occurred 18 times; 16 occurred 19 times). This is not a new Rust D60 implementation.
- 72/72 solar-term date/longitude pairs matched the pinned reference. The largest instant difference was **13.615 minutes** at 45° on 2026-05-05. One ABI term flagged uncertain: 330° on 2026-02-18. The entire 1900–2100 range has different limits; see [PRD R07](PRD.md).
- Of the 36 potential month boundaries (longitude mod 30 = 15), the nearest reference to local midnight was 75° on 2026-06-05. Rust projected about 23:36, reference about 23:48. Both date labels agree and the Rust daily uncertainty bit is clear. At 23:42 the nominal sides differ. **A2 boundary probe:** an instant-based method using the proposed ±20 minute screen must not present a definite month at that time. This example is outside D1's birth window.
- **D1 candidate within 1982–2025:** among the 528 reference jie in those years, 345° on 2014-03-06 is closest to midnight (about 00:02 local). Exercise unknown time and 00:00, 00:02 and 00:03. These are illustrative UT + 8 comparisons, not verified birth fixtures or a precision guarantee.

## Project and roadmap findings

| Priority / surface | Observation | Action and acceptance |
| --- | --- | --- |
| Release blocker · local gate | Two full unit attempts failed at the entry test. Global browser budgets also expired. | Preserve failures above; retest without removing assertions or claiming a fresh offline pass. |
| Release blocker · B1–B3 | [Vol. 10](TONG-SHENG-RULE-RESEARCH.md) demonstrates omissions and cross-activity exceptions missing from a simple positive/negative scoring model. | Review both facsimile table pages, qualifying conditions, precedence and related activities. Require independent local cases. No grant or regional sign-off inferred from public access. |
| High · A1–A5 | [CivilDate](../crates/calendar-core/src/civil.rs) has public fields. [D60](../app/src/domain/day-cycle.ts) already runs independently. Midnight day, jie day/instant and leap-month choice are separate. | Validate before JDN conversion, keep D60 fallback, test the [A3 repeat](TONG-SHENG-RULE-RESEARCH.md) without treating it as an approved local rule. A4 direction and A5 deity assumptions remain open. |
| High · C1–C5 | A mansion anchor, hourly verdicts, direction schemes and prose are separate assets. Some may be prerequisites for a B rule. | Review only required dependencies early, not the complete C display. Require C-specific fixtures, four-language and accessibility reviews. No C approval yet. |
| High · D1–D4 | Day markers do not settle birth instants; no approved personal corpus, local birth-zone register or profile lifecycle exists. | Use explicit interval arithmetic, approved tzdb and place mapping, then independent chart and timeline cases. Isolate personal handling, test deletion and no leakage before storage; no D4 inference from incomplete D1–D3 facts. |
| High · shared worker | [Loader](../app/src/wasm/engine.ts) requires `lunar_build` even for astronomy. [Adapter](../app/src/wasm/calendar-adapter.ts) correlates by ID but disposal only terminates the worker, leaving pending calls until timeout. [useAstro](../app/src/wasm/use-astro.ts) keys by grid, not every selected date. | Keep a separate day-result key, validate reply type, settle pending requests on disposal and measure lazy month setup. Preserve ABI 2 behavior; test old/new tabs before adopting [v3 proposal](TONG-SHENG-INTERFACES.md). |
| Data integrity · R01–R03 | [Manifest](../app/public/data/manifest.json): `lunar-2026-2036-769610192c75` and `holidays-2026-2027-11baac8c11e0`. The earlier checklist incorrectly expected 2028 lunar dates to be absent. | Reconciled [checklist](../REQUIREMENT.md) and [source register](DATA-SOURCES.md). 4,018 lunar days for 2026–2036 (HKO 2026–2028, computed 2029–2036); 138 holiday records: SG 26 official and 4 observances; MY 108 including one withdrawn. All 32 MY public coverage rows incomplete; 32 MY observance rows unknown. No implied 2028 holiday coverage. No new gazette audit. |
| R04–R06 and platform evidence | Locale presence and browser screenshots do not establish translation quality or assistive-technology support. | Preserve [manual gates](MANUAL-VERIFICATION.md), user-controlled updates, old packs and unrelated caches. Do not bundle external almanac data in shell caches. |

**P0 handoff:** source inventory, engineering measurements, design and open risks recorded. No change to public availability. Next engineering candidate is the [native A1 contract](TONG-SHENG-INTERFACES.md#a1-native-contract); no claim of completed A1, an actual new worker API, or any approved almanac edition, activity or personal interpretation.
