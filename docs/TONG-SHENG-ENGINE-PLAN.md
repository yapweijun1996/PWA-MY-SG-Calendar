# MY–SG Tong Sheng: Rust/WASM implementation plan

**A1–A5 worker paths implemented internally; C2 local intervals and B1–B3/C1 research native only; remaining features proposed · [PRD R01](PRD.md) · [method decision](TONG-SHENG.md) · [source audit](YI-JI-SOURCES.md).** No rule, advice result or year is approved by this plan. Only the existing D60 day name is implemented on the tear-off. The first engineering milestone is a tested date-facts layer; the first advice milestone is one independently explained activity. Neither implies release of a full calendar.

**P0 checkpoint, 2026-12-19:** [baseline and roadmap review](TONG-SHENG-P0.md) · [classical source register](TONG-SHENG-RULE-RESEARCH.md) · [interface proposal](TONG-SHENG-INTERFACES.md). These are research artifacts, not completed A–D packages. The P0 run failed; see [Testing](TESTING.md) for subsequent runs.

## Engineering handoff

**2026-12-20 · T24 / PRD R01 · paused after C2 local intervals, not a release.** The [native checkpoint](TESTING.md#t24-native-checkpoint) passed 51 targeted Rust tests before C2. The earlier ABI 4 transport run covered the app, Chrome and offline updates; those checks were not repeated after B1–B3 and C1. ABI 5 added internal A5 daily-deity transport while keeping the 26-field ABI 4 record unchanged. C2 now defines local +08:00 two-hour intervals and the split 子 boundary with no stems or verdicts. None of these runs establishes local cultural accuracy.

| Boundary | State at close |
| --- | --- |
| User-facing calendar | The published tear-off uses synchronous TypeScript D60 (1900–2100). Since the [owner's decision of 2026-12-23](TONG-SHENG.md#sheet-fields) it also shows A2–A5, 吉时, 二十八星宿, the day tables from 五行 to 彭祖百忌 and the 1741 monthly table for 宜忌, all marked as not reviewed. The display gates below were not met; that decision overrides them for these fields only. No personal inputs. |
| Internal A1–A4 | [ABI 4](TONG-SHENG-INTERFACES.md#abi-4-research-record) retains A1 and adds A2 solar pillars, A3 officers and A4 opposition, animal and candidate sha direction. The 1,096 civil dates in 2026–2028 matched native Rust through the worker. Date and instant methods remain distinct. |
| Internal A5 | [Daily deity and path](TONG-SHENG-INTERFACES.md#a5-native-deity-contract) are available through [ABI 5](TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record) and the worker; ABI 4 keeps its 26-field record. No hourly method, advice or UI. |
| Native B1 | [Marriage marker graph](TONG-SHENG-INTERFACES.md#b1-native-marker-contract) added after the A1–A4 verification above. No advice or worker capability. |
| Native B2 | [Marriage month-table assessment](TONG-SHENG-INTERFACES.md#b2-native-marriage-contract) with linked annotations. No annual adjustment, publication or worker transport. |
| Native B3 | [Activity subset](TONG-SHENG-INTERFACES.md#b3-native-activity-subset): 9 of 10 monthly IDs evaluable; no independent 入宅 entry. No annual overlays or released labels. |
| Native C1 | [Conventional daily mansions](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract): seven-block rotation, quadrant, luminary and emblem. No observations, auspices or transport. |
| Native C2 intervals | [Local +08:00 two-hour intervals and split 子](TONG-SHENG-INTERFACES.md#c2-local-hour-interval-contract): every minute and boundary tested. No hour stem, verdict, transport or UI. |
| Still open | Hourly stems/verdicts, cross-ABI service-worker rollback, installed-device and screen-reader checks, rights and separate MY/SG reviews. Software agreement is not local validation. C3–D4 remain planned. |

**Resume only after owner selection.** C2 intervals are defined, but [C2](#general-calendar-work-packages) hourly verdicts remain unsourced and unapproved. Source hourly verdicts separately before assigning stems or evaluating any hourly rule. Do not reuse A5's daily path or C1's daily mansion as an hourly verdict. Keep B3's 入宅 unavailable unless an independent mapping is established.

ABI 5 preserves ABI 4's 26-field record and adds a separate 15-field daily-deity record. The loader keeps v2/v3/v4 capabilities and tests older modules, uncertain boundaries and offline updates. Rebuild the ignored WASM with `npm run wasm:build` before real-module tests; see [Development](DEVELOPMENT.md). No UI enablement, publication or hosted CI is authorized.

## Option D roadmap

**Owner-selected target, partially implemented internally.** Use the existing Rust core and WASM worker. A–D are the product milestones. [Work packages](#delivery-sequence) define what to build; [steps 0–7](#engineering-and-review-procedure) define how to validate each package, using B as the worked pilot. No stage automatically enables the next one.

Plan index: [general calendar](#general-calendar-work-packages) · [personal modules](#personal-track-delivery-order-and-acceptance) · [interfaces and privacy](#proposed-interfaces-and-data-lifecycle) · [release evidence](#release-matrix-and-handover) · [rights](#rights-decision-for-a-project-owned-engine).

| Stage | Deliverable | Gate before display |
| --- | --- | --- |
| A — general foundations | Year, month and day cycles, 十二建除, 冲煞 and 黄道黑道, each independently versioned | Document boundary, opposing branch, direction and deity conventions; test transitions and confirm existing D60 remains usable without WASM. |
| B — daily advice | 吉神凶煞, 宜忌等第, precedence, traceable daily 宜忌; start with the single-activity pilot below | Validate each activity separately. No unreviewed list, silent conflict or inferred permission. |
| C — extended tear-off | 二十八宿, 十二时辰吉凶, 胎神方位, 彭祖百忌 and 吉神方位 | Register sources and rights per field, including any wording. Check split-Zi, locality, direction and hour boundaries; verify independent unavailable states and four-language layout. |
| D — personal features | Separate local-only chart, analysis, cycle, date-selection and interpretation modules | Pass D1–D4 below independently. The public calendar never requires or reads a profile. |

## Delivery sequence

[A1 arithmetic and transport](TONG-SHENG-INTERFACES.md#a1-native-contract) are implemented internally. [A2 solar year and month candidates](TONG-SHENG-INTERFACES.md#a2-native-solar-contract), the [A3 officer rotation](TONG-SHENG-INTERFACES.md#a3-native-officer-contract) and [A4 branch opposition, animal and daily sha hypothesis](TONG-SHENG-INTERFACES.md#a4-native-clash-contract) are available through the [ABI 4 research record](TONG-SHENG-INTERFACES.md#abi-4-research-record).

[A5 daily deity rotation](TONG-SHENG-INTERFACES.md#a5-native-deity-contract) is available internally through the [ABI 5 daily deity record](TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record). [C2 local hour intervals](TONG-SHENG-INTERFACES.md#c2-local-hour-interval-contract) are a native foundation only; hourly stems and verdicts are still unsourced. [B1 marriage candidates](TONG-SHENG-INTERFACES.md#b1-native-marker-contract), [B2 monthly arbitration](TONG-SHENG-INTERFACES.md#b2-native-marriage-contract), the [B3 subset](TONG-SHENG-INTERFACES.md#b3-native-activity-subset) and [C1 daily mansions](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract) remain native only. Lunar variants, B/C1 transport, C2 verdicts and C3–D4 are planned. A package can be built privately with synthetic data before its method is approved. Mark it `specified → implemented internally → independently reviewed → eligible for owner decision → enabled` only with linked evidence. Use `blocked` or `withdrawn` with a reason at any stage. A roadmap checkmark is not an enablement switch.

| Order | Depends on | Hand-off and stop condition |
| --- | --- | --- |
| P0 baseline | Current workspace | Engineering records regression baseline, source inventory and unresolved decisions. Do not overwrite local changes. |
| A foundations | P0 | Rust date facts first; separately approved general fields next. Unknown boundaries block only dependent results. |
| B advice | A facts required by each rule | Prove one complete activity through Rust, WASM, independent review and UI. Expand by reviewed activity, never by filling gaps from other libraries. |
| C extended calendar | A facts, B transport and shared display | Review each additional field independently. A C calculation needed by B can be built earlier as an internal dependency; this does not enable its card. |
| D1 personal chart | A arithmetic, validated instant calculations, zone data and privacy design | Separate explicit personal session, no general-profile dependency. An unresolved birth interval blocks only non-invariant pillars. |
| D2 analysis | D1 required pillars | Compute only supported relationships and element measures. No default assumptions for missing inputs. |
| D3 cycles | D1 and any D2 facts actually required | Approve direction and start conventions separately. No extrapolation from birth-year support to future years. |
| D4 personal selection and interpretation | Reviewed B activities and the specific D1–D3 inputs used by each rule | Show a separate optional result with reasoning. Never overwrite daily advice or rank unknown dates as favourable. |

**First implementation slice:** the pure Rust A1 function and [full-range tests](../crates/calendar-core/tests/tong_sheng.rs) are in place. ABI 3 exposes the numeric position through the versioned worker adapter; the tear-off remains independent. No real advice, profile collection or UI switch in this slice. Defer estimates for later slices until the method, reviewer availability and measured baseline are known.

## General calendar work packages

The following are proposed deliverables, not accepted formulas. Research starts with MY in 2026–2028. Record SG and other years as unreviewed until separately assessed. Date selection, lunar calendar labels, astronomical events, cultural advice and statutory leave retain distinct provenance.

| ID | Engineering task | Independent acceptance evidence |
| --- | --- | --- |
| A1 | Validate Gregorian input; derive day index from whole civil dates. Cross-check the existing day-cycle anchor, negative offsets and wraparound. | All 1,096 dates against the fixed-day rule, 60 consecutive positions, leap day, invalid dates, adjacent years, midnight and late Zi. Existing TypeScript D60 remains unchanged. |
| A2 | Model year and month pillars with explicit term/lunar convention and effective boundary; retain leap flag and any time uncertainty. | Cases where Li Chun and new year fall in different orders, both sides of every jie, regular/leap month transitions and missing prior-year context. |
| A3 | Specify 十二建除 start and progression, month transition and repeated/skipped labels. Trace each officer to month/day inputs. | Hand-worked sequences spanning all twelve officers, a month change and a disputed convention. Do not infer an activity from the officer alone. |
| A4 | Split 冲 and 煞 into independently sourced branch, animal, optional stem and direction fields. | All twelve branch pairings and direction groups; unsupported variants remain absent. Never imply a personal clash from a general date. |
| A5 | Specify the 黄道黑道 deity sequence, anchor and classification. Keep daily and hourly results distinct. | Worked rotation through all positions and a boundary where the anchor changes. Compare disagreement with A3 without forcing agreement. |
| B1 | Build a versioned vocabulary and dependency graph for 吉神凶煞. Separate required facts, predicates and editorial exceptions. | Each marker has a positive and negative example, edition locator, permitted source, precedence and declared scope. |
| B2 | Resolve 宜忌等第 and the complete 嫁娶 chain, including blanket rules, suppression and traces. | Run the [pilot](#daily-advice-pilot-scope-and-dependencies), including the documented Feb 2026 reversals. Require independent reasoning, not agreement with a package. |
| B3 | Expand first to candidates 开市, 入宅, 移徙 and 动土, then 出行, 祭祀, 祈福, 安床, 修造 and 安葬. | Review each definition and mapping in four languages. Compare closely related activities and test that a new rule cannot silently change previously accepted outputs. Label subset coverage explicitly. |
| C1 | Specify 二十八宿 cycle, anchor and exceptions; do not present a conventional mansion as an observed sky position. | Cover all 28 positions, wraparound and year change against independently worked examples. |
| C2 | Define local two-hour intervals and 吉时 verdicts separately; handle split Zi and intervals crossing civil midnight. | Every interval start/end ±1 minute, 23:00 and midnight in supported zones. No invented verdict for an uncertain interval. |
| C3 | Separate 胎神方位 and each 吉神方位 scheme, with direction frame and distinct IDs. | Cover every documented direction and cycle transition. Cultural context only, no pregnancy or health instructions. |
| C4 | Register the stem and branch parts of 彭祖百忌; prefer original summaries where rights permit. | Check every stem and branch combination in the 60-day cycle, translation scope, attribution and unavailable text. No copied modern prose. |
| C5 | Assemble the tear-off with concise summaries, expandable evidence and independently unavailable fields. | Compare phone/desktop, fit/scroll, large text, all four locales, date navigation and offline settings persistence. Keep detailed results out of the holiday and planning views. |

### Personal track: delivery order and acceptance

On 2026-12-26, [R08](PERSONAL-CHARTS-ARCHITECTURE.md) added opt-in native
research for parts of D1 and D2 alongside a separate Zi Wei calculation.
Separate loopback and mobile input previews complement the fixed examples.
The research builds include [timeline navigation](CHART-TIMELINE.md). Private
and mobile users can opt into an [encrypted local vault](CHART-VAULT.md). General
hourly verdicts, production inputs and D1–D4 release approval remain open.

1. **D1 — birth input and four pillars.** Use the [birth-time and privacy proposal](TONG-SHENG.md) as the starting scope: MY/SG, [1900–2100](CHART-RANGE.md), explicit birthplace, date and known or unknown local time. Pin zone history; test gaps, ambiguity, late Zi and term uncertainty against independently worked charts. Return only invariant pillars; never substitute noon. Default to memory only, separately opt in to device storage. Test deletion after restart, denied storage and zero birth data in requests, URLs, logs or caches.
2. **D2 — 五行 and 十神.** Specify visible vs hidden stems, counting or weighting and day-master relationships. Return stable IDs with input-pillar references. Verify hand-worked cases for every relationship and missing pillar; do not infer a complete balance from partial data.
3. **D3 — 大运 and 流年.** Select and version direction, starting-age conversion, rounding and year-boundary conventions. Document any additional required input and request it explicitly, never infer it. Compare independent worked timelines at transition instants and suppress uncertain results. Keep calculated cycles separate from interpretations.
4. **D4 — personal date selection and cultural interpretation.** Only on explicit request, combine approved chart facts with approved daily rules in a separate result. Preserve the general verdict unchanged and explain any difference. Test contradictions, missing birth time and withdrawn rules. Use reviewed, rights-cleared four-language text, clearly labelled cultural rather than predictive; no guaranteed outcomes or medical or financial direction.

### Personal work packages

| ID | Proposed deliverable | Cases that must pass |
| --- | --- | --- |
| D1a | Offline locality picker for peninsular MY, East MY and SG. Resolve local date, time precision and pinned IANA zone to a valid instant or interval. | Reject unsupported locations, civil dates outside 1900–2100, gaps and unresolved folds. Test the 1981 transition as a skipped wall interval, first/last supported minutes and device-zone changes. |
| D1b | Derive four pillars and per-pillar reasons. Compare the birth interval with independently checked term instants including their error bounds. | Test 22:59/23:00/23:59/00:00/00:59/01:00, every branch transition, all jie and leap months. Unknown time on a boundary date hides affected pillars. Do not infer hour from current time. |
| D1c | Ephemeral session first; optional save, edit, delete one and delete all only after a separate storage review. | Cancel, close, refresh, switch tabs, edit during computation, deny storage, clear saved records and restart offline. No profile reappears through a stale response or migration. |
| D2a | Map visible stems and, if approved, hidden stems to 五行. Return counts separately from any weighted interpretation. | Hand-check each mapping, totals, hidden-stem inclusion and rounding; missing pillars must not generate a complete score. |
| D2b | Derive 十神 from the approved day master and comparison stem. | Exhaust the 10 × 10 stem pairs against a separately reviewed matrix. Missing day master disables the comparison. |
| D3a | Calculate direction, nearest applicable term, elapsed interval, starting age and 大运 transitions with a named convention. | Check forward/backward, exact boundary, rounding carry, missing required input and uncertain transition. No sensitive attribute inferred from a name or profile. |
| D3b | Add 流年 as a separate year sequence with its own supported interval. | Test year changes and overlap with a cycle transition. Unsupported target years stay unavailable even for supported births. |
| D4a | For a requested activity and bounded date range, evaluate approved general and personal rules separately. Show both outcomes and any conflict; do not silently sort by a guessed score. | Include opposing verdicts, incomplete ranges, no eligible dates vs no coverage, cancellation and changing locality. An activity not approved in B is unavailable here. |
| D4b | Bind reviewed cultural descriptions to stable rule IDs, with separate consent and independent switches for general and personal interpretation. | Verify every text against its actual trace, language and rights version. With interpretation off, calculations remain usable; contradictory or unsupported readings stay hidden. |

## Proposed interfaces and data lifecycle

These names are design placeholders, not existing APIs. Extend the [data contract](DATA-CONTRACT.md) only when implemented. Keep general and private request types disjoint rather than adding optional birth fields to every calendar lookup.

| Boundary | Inputs | Output and failure behavior |
| --- | --- | --- |
| General `DayRequest` | Valid civil date, explicit locality, requested capabilities, pinned method and input versions | Per-field `available` or `unavailable(reason)` plus method, coverage, trace IDs and qualifiers. Never accept a profile ID or birth fields here. |
| Personal `ChartRequest` | Explicit user action, local birth interval, reviewed place/zone, time precision, convention versions | Ephemeral per-pillar results, reasons and uncertainty. No personal input in public traces, telemetry or persisted worker responses. |
| `AnalysisRequest` / `CycleRequest` | Session-local chart facts, requested module and necessary additional choices | Independent D2/D3 results with scope. Reject stale chart versions and unsupported target intervals. |
| `SelectionRequest` | Explicit session, approved activity, market, bounded civil-date interval and rule versions | Per-date general result reference, separate personal assessment, reasons and excluded-date counts. Cancel on session end. |

- **Rust:** keep pure general and personal modules separate in `calendar-core`; share validated arithmetic, not mutable last-user state. Proposed personal modules: `pillars`, `elements`, `relationships`, `cycles`, `selection`. Keep interpretation strings in reviewed locale resources, not numerical algorithms.
- **WASM and worker:** version the ABI separately from content. Use the existing general worker path for A–C. For D, propose a short-lived personal worker instance using the same reviewed WASM build. Use session and request IDs unrelated to birth details. On close, deletion or replacement, terminate the private instance, discard responses and clear in-memory references. Never mix profile data into shared caches or promise forensic memory erasure.
- **Persistence:** no birth profile in ordinary preferences, URLs, exports, service-worker caches, analytics, test recordings or support logs. Save only on explicit opt-in to a separate app-owned IndexedDB store. Minimize fields, show saved status and shared-device risk, reject corrupt records and never silently save during upgrade. A timezone or method revision invalidates derived results; require reconfirmation for changed input interpretation. Do not persist derived charts by default.
- **Privacy evidence:** use synthetic canary details only. Inspect requests, browser storage, logs and caches before and after calculate, save, delete, offline restart and an N→N+1 update. Verify ordinary browsing does not read saved profiles. Require no unexpected data copies, including cross-tab resurrection. Review deletion and privacy separately before enabling D1c; D1a/b must work without it.
- **Error handling:** distinguish `unsupported-scope`, `input-missing`, `ambiguous-time`, `boundary-uncertain`, `unreviewed`, `conflict`, `withdrawn`, `engine-unavailable` and `version-mismatch`. Do not return empty lists for these conditions. A failed personal module must leave the general calendar and other profiles intact.

## Engineering and review procedure

Apply the following steps to each package, substituting its own fixtures and UI. The 1,096-day comparison applies to the general research window, not birth-date validation. D1–D4 require additional private-session, time-boundary and practitioner checks above.

## Daily advice pilot: scope and dependencies

- Research window: 2026-01-01 through 2028-12-31 (1,096 civil dates). Include adjacent-year context for lookups, never infer coverage from the astronomy range. Start with MY; SG needs its own scope and review. A selected date never changes with the device zone.
- Pilot: one **displayed** activity, provisionally 嫁娶, because the [comparison](YI-JI-SOURCES.md) shows opposite classifications. Do not conflate it with engagement, registration or a banquet. Evaluate all linked activities needed by [vol. 10's annotation rules](TONG-SHENG-RULE-RESEARCH.md); a single output does not mean a single input rule. If its complete rule chain cannot be documented, keep it unsupported. No partial list presented as a complete almanac.
- This B pilot excludes annual feeds, external APIs, birth data, personalized readings, 冲煞 and 吉时. Include 十二建除, 神煞, 二十八宿 or 黄黑道 only where an accepted rule actually requires them. No assumption that a single auspicious marker implies 宜.
- Dependency order: **0 → 1 and 2 in parallel → 3 → 4 → 5 → 6 → 7**. Independent reviewers can prepare blinded fixtures during steps 1–3. Transport work can use synthetic IDs before any real rule is accepted.

## Rights decision for a project-owned engine

Owning the Rust implementation does not automatically clear every input. Record a separate decision for each edition, modern commentary, translation, activity dictionary, software dependency, copied table, fixture and licensed dataset used in research, development or distribution. Identify the rights holder and exact version; retain the applicable licence or written permission, evidence of permitted uses, required notices, territories, duration and any redistribution or offline restrictions. Keep private agreements and restricted material out of the public repository and app bundle.

- Prefer independently specified rules and sources that are demonstrably usable for the intended purpose. A historical method or work's age alone does not establish rights in a particular scan, modern edition, annotation or translation. Consult the applicable jurisdiction and obtain qualified advice when rights are uncertain; see [MyIPO's copyright overview](https://www.myipo.gov.my/copyright-basic/?lang=en) and the [Creative Commons public-domain guidance](https://creativecommons.org/public-domain/).
- If the chosen material requires permission, identify the appropriate rights holder and obtain written permission for the intended research, adaptation, commercial display, translation, offline caching and redistribution as applicable **before the restricted use**. Evaluation permission is not a distribution licence. If the terms cannot be met, replace that input or leave its dependent activity unavailable; independent synthetic engineering may continue.
- If third-party code is incorporated or adapted, review its exact licence and upstream inputs independently, satisfy attribution and distribution obligations, and confirm compatibility with the project's licence. A software licence does not automatically clear a separate dataset or editorial content. Do not scrape or reverse-engineer a source in violation of its terms.
- Document unanswered rights questions, required permissions, decision owner and evidence in the source register. Paid commitments and supplier contact require separate owner authorization. The project may choose a licensed input when appropriate; a commercial annual feed is not assumed to be necessary for our own method.

## 0. Freeze the baseline and evidence register

**Engineering:** inventory the existing [civil arithmetic](../crates/calendar-core/src/civil.rs), [astronomy](../crates/calendar-core/src/astro.rs), [WASM exports](../crates/calendar-wasm/src/lib.rs), [worker](../app/src/workers/calendar.worker.ts) and [D60 tests](../app/src/domain/day-cycle.test.ts). Record current test failures separately; measure WASM bytes, cold worker load and repeated lookups on the same device before and after. Protect uncommitted work.

**Research:** create a proposed rule register outside public assets. Record source ID, exact title/edition, volume/page, publication and retrieval dates, rights holder, terms URL or private permission reference, permitted uses, attribution, reviewer and supersession. Separate classical rules from scans, typesetting, modern annotations, dictionaries, translations and existing software. No copied encoded tables, AI image transcription or reconstruction from website outputs.

**Exit:** baseline report and input inventory. Unclear rights block that input, not synthetic engineering. No supplier contact or expenditure without separate authorization.

## 1. Specify a reproducible method

**Research + practitioner:** select a usable edition of 《钦定协纪辨方书》 or document why none qualifies. For each decision below record alternatives, chosen interpretation, evidence, reviewer and a counterexample. Unresolved choices stay explicit, not defaults.

| Decision | Required test |
| --- | --- |
| Civil date vs late-Zi day; applicable locality and clock | 22:59, 23:00, 23:59, 00:00; D60 still changes at civil midnight |
| Year/month boundary; jie date vs instant vs lunar month | Li Chun and all twelve jie, before/at/after; lunar new year before and after Li Chun |
| Leap-month handling | Regular month 5, leap 5 entry/interior/exit in 2028, then month 6 |
| Rule dependency and precedence | Positive only, negative only, both, equal priority, exception and blanket restriction |
| Meaning of absence | No applicable rule vs incomplete evaluation vs explicit none vs blanket statement |

A daily card needs one documented civil-day interpretation. If an instant-based method can change the verdict within that day, suppress the affected activity unless a reviewed day aggregation rule exists. Never select noon merely because sample comparisons used it. Fix the method ID and version before evaluating holdouts.

**Exit:** signed-off decision record and activity dictionary. Each rule has a stable ID, source locator, required facts, predicate, polarity, scope, precedence/exception edges, test cases and review status. Reject cycles and dangling references. No copied source prose in the app.

## 2. Build date facts without advice

**Rust:** [A1](../crates/calendar-core/src/tong_sheng.rs) validates `CivilDate` before JDN conversion. The fixed-day checks and a direct comparison with TypeScript D60 cover 1900–2100. Split into submodules when further facts and rules justify them. Do not replace the displayed D60. Add only the month, term, leap or other facts used by step 1.

Use the product’s pinned HKO conversion for required covered lunar facts; pass validated components, leap flag and source version through the adapter. Do not silently swap in the experimental Rust lunar table. The current `astro_day` is a packed daily marker, not an exact transition instant. For rules requiring instants, validate underlying term timing independently and propagate an uncertainty interval. If the interval changes a required fact, return unavailable; do not guess. Missing unrelated inputs must not disable independent facts.

**Exit:** test all 1,096 dates, invalid dates, both range edges, first-day context, leap day and zone invariance. Document differences from other conventions without tuning to a website.

## 3. Complete one end-to-end rule chain in native Rust

**Proposed contract:** `evaluate(request, facts, ruleset) -> Result<Assessment, UnavailableReason>`. Request: civil date, approved locality ID, method ID/version. Facts carry their provenance and uncertainty. Assessment: scope, date, engine/rule/vocabulary versions, activity decisions, qualifiers, winning and suppressed rule IDs. A trace must explain which facts matched and which exception displaced another rule.

1. Validate requested coverage, method and dependencies. Return typed errors for unsupported scope, missing input, uncertain boundary, unreviewed rule or conflict.
2. Collect candidate decisions without mutating earlier results. Apply only documented overrides. Do not use insertion order, frequency, majority vote or a universal “忌 wins” fallback.
3. Distinguish `favour`, `avoid`, `not-listed` and `unavailable`. Preserve blanket qualifiers separately. A missing result never becomes `not-listed`; only a complete evaluated scope can establish absence. A conflict blocks the affected result and any complete-list claim.
4. Unit-test each predicate and exception, order invariance, duplicate IDs and no simultaneous opposing final verdicts. Use synthetic test-only activities until the complete pilot chain passes review.

**Exit:** a reviewer can reproduce a pilot trace from the registered source without consulting the implementation. Expand one activity at a time only after this proof. Keep a coverage matrix by method, version, locality, year, activity and review state.

## 4. Bridge Rust to the existing worker

**WASM + TypeScript:** the [current ABI](../crates/calendar-wasm/src/lib.rs) is v4 with separate `ts_day_position`, `ts_facts` and `ts_fact` exports. Do not overload `astro_day`. Propose a versioned evaluation export and bounded indexed result accessors for numeric IDs, status, qualifiers and traces; bump the ABI and update loader, tests and benchmarks together. Never expose Rust pointers. Define maximum counts, check bounds and reject unknown IDs or incompatible versions. Copy results before another evaluation; errors clear prior results.

Extend [protocol](../app/src/wasm/protocol.ts), [engine](../app/src/wasm/engine.ts) and [worker](../app/src/workers/calendar.worker.ts) with a separate request kind and correlation ID. Reject stale responses after navigation, region or version changes. Test mixed shell/module versions; preserve existing astronomy exports and isolate advice failures. Keep labels out of Rust.

**Exit:** native/WASM parity across all research dates for outputs, reasons and rule IDs; malformed requests, wrong ABI, missing module, traps, interrupted loads and rapid navigation tested. Parity proves transport fidelity only.

## 5. Independently validate and decide coverage

**Independent local reviewer:** before viewing results, derive expected decisions and reasoning from the selected edition under fixture permissions. Freeze a holdout covering ordinary days in each month, all 60 day positions, term and leap transitions, exceptions and negative cases. Include 2026-02-04/05/17, 2027-02-06 and 2028-06-22/23 and 07-01. Candidate library outputs are regression comparisons, never expected truth. Keep restricted evidence out of the public repository.

Compare by activity, polarity, qualifier and supporting rule. Record denominators, missing decisions, reversals, unexplained differences and excluded dates. Require zero unexplained differences on accepted fixtures and no unreviewed mappings in enabled scope. Re-freeze new independent cases after changing a rule. A second practitioner adjudicates disagreements. Obtain separate permission and evidence for any claim of matching a named Malaysian print edition; never extrapolate to SG.

**Exit:** signed review with exact method, scope, source rights, limitations and excluded cases. Without review, stop at an internal prototype.

## 6. Integrate the offline tear-off

**UI + QA:** extend [TongSheng.tsx](../app/src/TongSheng.tsx) only after approval. Keep the existing visibility preference. Display cultural guidance, reviewed activity scope, source/method, limitations and unavailable states in `en`, `zh-Hans`, `ms`, `ta`. Never show blanks as “nothing forbidden”. Keep 冲煞 and 吉时 unavailable unless their own A4 and C2 approvals exist. Test narrow screens, Tamil wrapping, keyboard focus, screen-reader announcements and rapid date changes.

Prefer deterministic on-demand evaluation; no new annual advice pack or persistent result cache by default. If caching becomes necessary, key by date, scope, method, engine, rule, vocabulary and input versions. Invalidate on corrections. Keep the shell, worker and WASM compatible across user-controlled N→N+1 updates. Missing or withdrawn rules must not change D60, lunar data, astronomy, observances, statutory holidays or planning. For publisher files only, use the [separate pack contract](YI-JI-SOURCES.md).

**Exit:** verify fresh install, warm offline relaunch, corrupt/missing inputs, failed update, multi-tab update, rollback and unrelated-cache preservation. Report automated browser, installed-device and assistive-technology evidence separately.

## 7. Release decision and maintenance

Run applicable existing [local checks](DEVELOPMENT.md) from the repository root after implementation: `cargo test --release`, `npm run wasm:build`, `node crates/calendar-wasm/bench.mjs`, `npm run verify`. Extend tests first: current suites do not certify the proposed engine. Compare size and latency to step 0. Review the complete diff, source notices, localization and [acceptance evidence](TESTING.md). No GitHub Actions or publication as part of this plan.

Owner approves an explicit release matrix, not a blanket date range. On corrections, version rules and method as applicable, record supersession, rerun affected fixtures and full parity, and retract unsafe scope rather than silently substituting a result. A disconnected device cannot receive an immediate recall. Keep a D60-only fallback. Wider years, other traditions and additional fields each require new evidence.

## Release matrix and handover

Record one decision per capability × method revision × locality × interval × locale. The following is a planning baseline, **not test results**. None of the new packages has passed its gates.

| Capability | Research scope | Required evidence before owner decision |
| --- | --- | --- |
| A1–A5 | General 2026–2028, MY first | Date parity, independently derived sequences, approved boundaries and source rights per field |
| B1–B3 | Same, per activity | Frozen holdouts, conflict traces, coverage denominators, reviewed labels and no unexplained reversals |
| C1–C5 | Same, per field or interval | Cycle/time fixtures, content permissions, direction and display review |
| D1a–D1c | Research births 1900–2100, separately reviewed MY/SG locations | Zone and term validation, chart fixtures, consent and privacy review, deletion evidence for storage |
| D2a–D2b | Only supported D1 inputs | Independent mapping matrices and partial-input behavior |
| D3a–D3b | No target years approved | Explicit cycle horizon, independent timelines and uncertainty tests |
| D4a–D4b | Intersection of all required approvals | Separate consent, conflict safety, explanations, bounded range behavior and language review |

**Evidence record:** package ID, build/commit, source and rights references, method/rule/ABI/tzdb/input versions as applicable, covered and excluded intervals, fixture provenance, total/pass/fail/blocked counts, unresolved discrepancies, reviewers and dates, performance comparison, privacy checks, browser/device/accessibility results, owner decision and rollback target. Keep sensitive evidence private. Distinguish `NOT RUN` from failure and from approval.

**Responsibility:** engineering supplies reproducible builds and native/WASM comparisons; the source reviewer clears use and attribution; an independent practitioner checks the named tradition; locale reviewers check meaning, not just string presence; QA separates browser automation from installed-device and screen-reader results. The owner decides release scope. A missing reviewer is an open dependency, not assumed consent.

**Correction drill:** inject a synthetic withdrawn rule and confirm all dependent B/C/D results are suppressed, unrelated fields survive, the next compatible build rejects stale results, and rollback cannot revive withdrawn advice. Repeat with a changed zone interpretation and deleted profile. Revalidate affected scopes and publish no new coverage claim solely from a successful build.
