# Personal charts delivery plan

Status: native research and example, loopback and mobile previews as of 2026-12-27. No personal chart is approved for release.
The [R08 requirements](PRD.md#r08-personal-charts) own scope. The
[architecture](PERSONAL-CHARTS-ARCHITECTURE.md) owns boundaries and the
[design brief](../design/personal-charts/README.md) owns interaction details.
The [method comparison](PERSONAL-CHARTS-RESEARCH.md) supplies discriminating
examples for PC-02 through PC-05. PC-08 still needs independent worked charts.

## First milestone (historical)

Demonstrate BaZi and Zi Wei Dou Shu locally with synthetic examples only. The proposed
input range is Gregorian births in Malaysia and Singapore during 1982–2025. Record
verified coverage per method and field. Keep inputs and results in memory only.
Closing a session must leave the general calendar usable offline and unchanged.
This milestone excludes saved profiles, public previews, personal readings and cycles.

PC-01 through PC-05 have a [native subset](PERSONAL-CHARTS-ARCHITECTURE.md#native-subset-implemented-for-synthetic-research)
with synthetic examples and [regression checks](TESTING.md#native-personal-chart-research-2026-12-26).
The public solar pillar pilot stays at 2026–2028 and public lunar build years at 2006–2049.
The locality list, PC-08 independent chart review and source clearance remain open.
PC-06, PC-07 and PC-09 have a [synthetic browser subset](PERSONAL-CHARTS-ARCHITECTURE.md#synthetic-browser-preview).
Labels are colocated with the components. The dedicated ABI uses a Cargo example,
and [browser checks](../scripts/test-personal-charts.mjs) run outside the default
suite.

## Follow-up experiment

The 2026-12-26 request extends PC-01, PC-06, PC-07, PC-09 and PC-10.
The [private preview](PERSONAL-CHARTS-ARCHITECTURE.md#private-preview-and-shared-chart-layers)
supports explicit input and optional solar correction on the device.
The [mobile build](MOBILE-CHARTS.md) separates its HTTPS origin from the fixed
examples and the loopback preview. [Loopback checks](../scripts/test-private-charts.mjs)
and [mobile checks](../scripts/test-mobile-charts.mjs) use synthetic data.
PC-10 now includes [BaZi depth](BAZI-DEPTH.md),
[seasonal and decade comparison](BAZI-STRENGTH.md),
[selected-palace details and directed flight paths](ZIWEI-DEPTH.md)
and a [combined report](CHART-REPORT.md). The [extended range](CHART-RANGE.md)
and [shared visual system](MOBILE-CHARTS.md) apply to the personal form. The
[timeline](CHART-TIMELINE.md) has separate example and private lookup paths.
[Optional encrypted profiles](CHART-VAULT.md) are limited to private and mobile
builds. The December 27 extension adds [shared pillar relationships](BAZI-RELATIONS.md),
[a selectable five-element figure](CHART-VISUALS.md), palace overlays and
[paired BaZi](PAIR-CHARTS.md). No production release is included.

## Parallel work

Each row names one accountable role and its proposed write boundary. Paths outside the implemented subsets
remain proposed. Each engine owner also owns its matching unit tests. Only the
integration owner edits shared entry points. Use synthetic contract examples while
dependencies are open. A stub can demonstrate a state but cannot pass a chart gate.

| ID and requirement | Owner and files | Deliverable and acceptance |
| --- | --- | --- |
| PC-01 · R08.1, R08.2 | Integration owner · architecture document, `personal/mod.rs` in `crates/calendar-core/src/`, `app/src/personal/protocol.ts` | Agree on versioned input, time precision, per-field result, reason and method IDs. Review complete, partial, unsupported and invalid examples with both engine owners. |
| PC-02 · R08.1, R08.2 | Time owner · Rust `personal/time.rs` | Resolve offline locality and historical zone to an instant or interval. Pin zone data and rights. Reject unsupported places, invalid times and unresolved ambiguity. Never substitute the device zone or noon. |
| PC-03 · R08.2 | Lunar calendar owner · Rust `personal/lunar.rs` | Establish a licensed, versioned mapping with lunar year, month, leap flag, day and coverage. Check year turns and intercalary months independently. Missing coverage must remain explicit. |
| PC-04 · R08.3 | BaZi owner · Rust `personal/bazi.rs` | Document the selected convention and term error budget. Derive only independently supported pillars. Provide reasons for withheld fields. Verify against PC-08 before accepting any result. |
| PC-05 · R08.4 | Zi Wei owner · Rust `personal/ziwei.rs` | Register the chosen school, sources and dependencies for each supported palace and star. Verify placements by stable ID against PC-08. Withhold dependent results when time, lunar data or a rule is unresolved. |
| PC-06 · R08.1, R08.5 | Interaction owner · `app/src/personal/` UI components and styles, `app/src/messages/personal.ts` | Implement synthetic input, review, explicit calculation, separate chart views, explanations and clear/close. Test partial and unavailable states in all four locales and a readable linear chart alternative. |
| PC-07 · R08.6 | Private runtime owner · `crates/calendar-wasm/src/personal.rs`, `app/src/personal/adapter.ts`, `app/src/personal/personal.worker.ts` | Isolate each session, validate messages, reject stale replies and terminate on close. Test cancellation, replacement, unsupported ABI and engine failure without changing the general worker. |
| PC-08 · R08.8 | Independent reference reviewer · `tests/fixtures/personal/` | Prepare synthetic cases and withheld expected results for each engine, with provenance, use rights, reviewer, method and uncertainty. Record conflicts without fitting rules to the answers. |
| PC-09 · R08.5, R08.6, R08.8 | Integration owner with independent QA · shared module exports, local test entry, `app/e2e/personal-charts.spec.ts`, [testing record](TESTING.md) | Connect only the local test surface. Run the gates below, retain evidence per capability and confirm no personal entry in the public build. |
| PC-10 · R08.7, R08.9, R08.10 | Product and cultural reviewers · separate methods | Research subset in [Da Yun](DAYUN.md) and [Zi Wei](ZIWEI-LAYERS.md). Specify cycles and optional cultural interpretation independently, with rule provenance, scope, conflicts, language review and separate consent before implementation. |
| PC-11 · R08.11, R08.12 | Private chart UI and rule tests | Check two explicit entries, swapped sides, missing hour, overlapping links, offline vault loading and disposal on exit. Research preview only. |

### Dependency graph

Arrows indicate completion dependencies. Reference research, design sketches and
contract review can start together. Freeze PC-01 before integrating any branch.

```text
PC-01 -> PC-02 | PC-03 | PC-06 | PC-07 | PC-08 in parallel
PC-02 + PC-08 BaZi cases -> PC-04
PC-02 + PC-03 + PC-08 Zi Wei cases -> PC-05
PC-04 + PC-05 + PC-06 + PC-07 + PC-08 -> PC-09
PC-09 + separate scope and source review -> PC-10
```

PC-09 can exercise each completed chart separately. An unresolved Zi Wei convention
must not block BaZi tests or silently enable a substitute. Mark the full milestone
open until each chart has at least one independently verified worked example and
its unavailable paths pass.

## Acceptance evidence

1. **Input and calendars.** Cover the first and last proposed minutes, adjacent
   unsupported dates, Singapore, peninsular and East Malaysia, unknown time and
   device-zone changes. Exercise invalid and ambiguous local times with synthetic
   zone fixtures where necessary. Check ordinary and leap months with the same
   month number and dates on both sides of lunar New Year.
2. **Chart correctness.** Test immediately before, at and after each adopted
   boundary, including Li Chun, month changes, 22:59, 23:00, 23:59, midnight,
   00:59 and 01:00. For unknown birth time on a transition day, display only
   invariant results. Compare each method with independently worked examples,
   including a counterexample that distinguishes competing conventions. Then
   compare Rust, WASM and rendered IDs. Agreement across builds proves transport
   consistency only.
3. **Privacy and resilience.** Use synthetic canaries. Inspect requests, URLs,
   logs, caches, browser storage and other tabs during calculation, edit, close,
   reload, offline restart and user-controlled N-to-N+1 update. Require zero birth
   details or charts outside the private session. Delay an old reply after clear
   and verify nothing returns. Confirm regional holidays, general almanac and the
   selected calendar date survive a private worker failure.
4. **User experience and regression.** Test keyboard operation, focus return,
   narrow screens, zoom and the linear alternative in `en`, `zh-Hans`, `ms` and
   `ta`. Run the [documented local checks](DEVELOPMENT.md) after implementation,
   including `cargo test --release`, `npm run wasm:build` and `npm run verify`.
   Record personal scenarios explicitly. Existing suites alone cannot prove new
   flows. Separate browser automation, installed-device and screen-reader evidence.

For each gate record revision, method and dataset versions, covered intervals,
expected versus observed results, exclusions, unresolved discrepancies and reviewer.
Mark unexecuted checks **NOT RUN**. No public release follows from local acceptance.

## Open decisions

- [ ] Product and time owners confirm the birth range, supported localities,
      time precision and treatment of historical civil versus solar time.
- [ ] BaZi reviewer selects and documents year, month, day and hour boundaries,
      late Zi handling, independent term references and uncertainty limits.
- [ ] Zi Wei reviewer names the school, lunar source, leap-month handling,
      required inputs, palace and star scope, and independently worked charts.
- [ ] Source and locale reviewers clear applicable rights and terminology for
      each method. Record unsupported cases and the reason for each exclusion.
- [ ] Product owner reviews the evidence before considering production input, storage,
      readings or distribution. Each requires a separate scope decision.
