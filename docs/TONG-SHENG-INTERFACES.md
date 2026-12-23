# T24 — Rust, WASM and worker interfaces

**A1–A5 implemented internally through ABI 5 and the worker. C2 local intervals and B1–B3/C1 are native research only. Later stages proposed.** [Option D plan](TONG-SHENG-ENGINE-PLAN.md) · [P0 observations](TONG-SHENG-P0.md) · [rule evidence](TONG-SHENG-RULE-RESEARCH.md). No personal inputs, approved activity outcomes or production UI change. Reuse existing crates, numeric ABI and worker infrastructure.

## Ownership and dependencies

| Existing boundary | Proposed change | Must preserve |
| --- | --- | --- |
| [Rust core](../crates/calendar-core/src/lib.rs), [civil](../crates/calendar-core/src/civil.rs) | [Native day facts](../crates/calendar-core/src/tong_sheng.rs) exist. Add `rules` and `resolve` only with approved inputs. No I/O, system clock, locale or browser state. | Gregorian date identity and explicit ranges. No implicit holiday or personal context. |
| [Astronomy](../crates/calendar-core/src/astro.rs) | For A2 use the applicable `SolarTerm` UT instant with method, scale and error interval; keep an explicit civil projection. | Existing R07 daily markers are date labels, not proof of a precise instant. Do not convert a birth using a fixed historical offset. |
| [WASM](../crates/calendar-wasm/src/lib.rs) → [loader](../app/src/wasm/engine.ts) | A1 exports a numeric position; use indexed reads only when variable-length decisions are needed. | Legacy v2 astronomy and experimental month semantics. Never pass new pointers across the ABI. |
| [Protocol](../app/src/wasm/protocol.ts) → [worker](../app/src/workers/calendar.worker.ts) → [adapter](../app/src/wasm/calendar-adapter.ts) | Typed request/reply, capability handshake, strict decoding, disposal and stale-result handling. | Existing month/astro/astros request types; `MAX_DAYS=62` limits ranges, not a right to evaluate arbitrary dates. |
| [useAstro](../app/src/wasm/use-astro.ts) and [TongSheng](../app/src/TongSheng.tsx) | `useEngine` owns the one shared adapter; `useAstro` and [useAlmanac](../app/src/wasm/use-almanac.ts) are its consumers. Keep independently keyed result states. | Existing 42-day grid batch. The current [D60 implementation](../app/src/domain/day-cycle.ts) renders synchronously even without a worker. |
| Personal modules (future) | Separate `pillars`, `elements`, `relationships`, `cycles`, `selection` in Rust; short-lived isolated worker per active session. | No saved or inferred profile on ordinary calendar paths. No production profile store until separately reviewed. |

## A1 native contract

[Implemented signature](../crates/calendar-core/src/tong_sheng.rs) in `calendar_core::tong_sheng`, method `chinese-day-name/d60-v1`. `day_facts` revalidates public date fields via `CivilDate::new` before checking year coverage. [CivilDate::parse](../crates/calendar-core/src/civil.rs) requires ASCII digits in each fixed-width component, rejecting signed fields. Reject malformed text at the UI boundary before JavaScript date normalization. Accept a JDN only after integer and range checks, before `i32` coercion or calendar conversion.

```rust
struct DayFacts { position: u8, stem: u8, branch: u8 }
enum FactError { InvalidDate, OutsideRange }
fn day_facts(date: CivilDate) -> Result<DayFacts, FactError>;
```

- Native A1 arithmetic scope: 1900-01-01 through 2100-12-31, matching D60, not the advice window. Check `date.to_jdn() − 2_451_551` with signed `rem_euclid(60)` to obtain index `i`. Return `position=i+1`, `stem=i%10`, `branch=i%12`. Only the position is one-based. No lunar table, solar event, locality or timezone needed. Names and pinyin stay in TypeScript.
- Must pass `2000-01-06 → (60,9,11)`, `2000-01-07 → (1,0,0)`, `2026-02-04 → (46,5,9)`; reject `1900-02-29`, accept `2000-02-29`, reject `2100-02-29`, both range neighbours and non-canonical inputs. Test every D60 date against the independent fixed-day expression, then compare all 1,096 pilot dates through WASM to [existing tests](../app/src/domain/day-cycle.test.ts). The anchor and fixed-day arithmetic share a historical convention; they are not independent almanacs.
- Require a jurisdiction-specific reviewed method before enabling A2–C5. Data from the current HKO pack is optional unless a rule requires lunar facts. If required, verify the source version, coverage, selected date, lunar month/day and leap flag together. Never silently select the experimental WASM lunar table.

## A2 native solar contract

[Source](../crates/calendar-core/src/tong_sheng/pillars.rs) · [reference tests](../crates/calendar-core/tests/solar_pillars.rs). `calendar_core::tong_sheng::pillars::SolarCalendar::build()` prepares the twelve jie per year for 2025–2029. Only 2026-01-01 through 2028-12-31 at fixed +08:00 can be queried. The adjacent terms bound the first and last pillars, not additional coverage. ABI 4 supports both methods internally. No UI selection.

- `on_date(CivilDate)` uses `JieDateV1`: the entire local date of a jie belongs to the new period. `at_ut(f64)` uses `JieInstantV1`: pass a UT Julian day, not a civil JDN, TT or a wall clock. No noon sampling or conversion between these hypotheses.
- Project **both** ends of the existing solar model's ±20 minute sensitivity window. The instant method keeps the UT values. The date method maps each endpoint to the start of its +08:00 date. This margin is not a certified bound. The daily astronomy flag alone cannot resolve an instant.
- Each `YearMonth` carries the method and separate year/month results. Each `Pillar` records zero-based stem and branch plus opening and closing terms and their effective windows. The stable interval is `[start.latest, end.earliest)`. At a transition in `[earliest, latest)` return `UncertainBoundary` for the month and, only at Li Chun, the year. A single-date transition is effective at that midnight. Missing bounding terms give `MissingContext`, not an assumed January boundary. Invalid dates, non-finite instants and outside coverage are separate request errors.
- Candidate arithmetic: year changes at 315°. Count years modulo 60 from 1984 Jia Zi, not from Lunar New Year. Month offset `k` from Yin is `(longitude − 315) mod 360 / 30` for the twelve jie only. Month builder = `(2 + k) mod 12`; Five Tigers stem = `(2 × yearStem + 2 + k) mod 10`. January uses the still-active solar year. No principal term, lunar month or leap flag changes this sequence. A lunar convention would require separately sourced inputs and remains unimplemented.
- The reference ephemeris checks time, not the traditional formulas. Independent review of anchors, rules, local convention and precision remains open. Do not use these point queries to resolve uncertain birth intervals or publish advice.

## A3 native officer contract

[Source](../crates/calendar-core/src/tong_sheng/officers.rs) · [candidate rationale](TONG-SHENG-RULE-RESEARCH.md#candidate-a3-separate-the-rotation-from-choosing-the-month) · [tests](../crates/calendar-core/tests/officers.rs). `XJ04-OFFICER/v1` accepts only A1 and A2 facts derived from the same query, within A2's 2026–2028 +08:00 pilot. `SolarCalendar::officer_on_date(CivilDate)` uses `JieDateV1`; `officer_at_ut(f64)` uses `JieInstantV1` and derives the D60 date at local midnight, not 23:00. No fallback between methods or implicit choice for a daily UI.

`OfficerFacts` records the officer, civil date, day cycle, month method and month pillar including its opening and closing windows. These bounds describe the month, not the validity of an officer across midnight. An unresolved month, absent context, malformed input or unsupported range returns the corresponding A2 error. No personal fields or lunar leap adjustment.

The zero-based index is `(day.branch - month.branch) mod 12` with nonnegative remainder. Stable IDs 0–11 are `Jian, Chu, Man, Ping, Ding, Zhi, Po, Wei, Cheng, Shou, Kai, Bi` (建除满平定执破危成收开闭). A day-only advance moves forward one, a month-only advance moves back one, and simultaneous advances cancel. No extra repeat or skipped-day correction. The rotation supplies no activity recommendation or good/bad classification. Available internally through ABI 4.

## A4 native clash contract

[Source](../crates/calendar-core/src/tong_sheng/clash.rs) · [tests](../crates/calendar-core/tests/clash.rs) · [evidence and gaps](TONG-SHENG-RULE-RESEARCH.md#candidate-a4-opposition-animal-and-daily-direction). `calendar_core::tong_sheng::clash::daily_clash(CivilDate)` returns `Result<DailyClash, FactError>`. It reuses the validated A1 day and civil midnight, but limits research to 2026–2028. Invalid dates and unsupported dates remain distinct. No A2/A3 dependency, instant, birth data, location, or lunar input.

- `day-branch/opposite-six-v1`: the opposite of zero-based day branch `b` is `(b + 6) mod 12`.
- `branch-animal/zi-rat-v1`: map the opposite branch to an `Animal` identity. No opposing stem field is defined. The stem in `day` belongs to the input date only.
- `day-sha/opposite-trine-v1`: group `b mod 4` from the original day into south, east, north, west respectively. This separately versioned daily hypothesis is not a verified local rule.

The result retains the date, day facts, opposition and direction. Rust enum names are internal identities, not translated strings or an ABI. No release status, personal warning or activity outcome is encoded. ABI 4 transports these fields internally; any future publication must gate each field independently.

## A5 native deity contract

[Source](../crates/calendar-core/src/tong_sheng/deities.rs) · [tests](../crates/calendar-core/tests/deities.rs) · [method evidence](TONG-SHENG-RULE-RESEARCH.md#candidate-a5-daily-deity-rotation). `XJ07-DAY-DEITY/v1` shares A3's validated A1 day and A2 month inputs, not its officer. `SolarCalendar::deity_on_date(CivilDate)` uses `JieDateV1`; `deity_at_ut(f64)` uses `JieInstantV1` to select the **daily** anchor at a UT Julian day. Both return `Result<DailyDeity, Error>` within 2026–2028 (+08:00), propagating A2 failures without fallback. The instant method is not an hourly rotation.

`DailyDeity` retains the civil date, day facts, month method, bounded month pillar, `anchor_branch` and `deity`. With 子 = 0, the 青龙 anchor is `(2 × month.branch + 8) mod 12`. Count `(day.branch − anchor_branch) mod 12` forward using a nonnegative remainder. The index advances one at midnight, retreats two at a jie and retreats one when both coincide. No correction from A3, lunar leap flag or new year.

Stable IDs 0–11: 青龙, 明堂, 天刑, 朱雀, 金匮, 天德, 白虎, 玉堂, 天牢, 玄武, 司命, 勾陈. `Deity::path()` returns `Path::Yellow` for 0, 1, 4, 5, 7, 10 and `Path::Black` for 2, 3, 6, 8, 9, 11. No advice, hour or personal result. Available internally through ABI 5.

## B1 native marker contract

[Registry](../crates/calendar-core/src/tong_sheng/markers/rules.rs) · [engine](../crates/calendar-core/src/tong_sheng/markers.rs) · [evidence and scope](TONG-SHENG-RULE-RESEARCH.md#b1-candidate-register) · [tests](../crates/calendar-core/tests/markers.rs). `calendar_core::tong_sheng::markers::MarkerEngine::default()` evaluates only `XJ11-MARRIAGE/v1` under `MY-XJ-MARKERS/v1`. All rules are research-only; this is not a general almanac, SG method or caller-supplied rules API.

- `on_date(&SolarCalendar, CivilDate)` and `at_ut(&SolarCalendar, f64)` return `Result<Report, pillars::Error>` with A2's +08:00 range, method and request validation. The report carries the local date, D60 day, month pillar or error and A3 officer or error. No lunar, A4, A5 or personal input is needed.
- `RULES` declares predicates and evidence independently of execution order. Compile the dependency order once; duplicate IDs, dangling dependencies and cycles fail the build. Read the parent's target even on a miss: 天德 → 天德合, 月德 → 月德合, 六合 → 天愿, 月厌 → 厌对 and 不将. A parent's presence is not a boolean prerequisite.
- `report.trace(marker)` returns the expected target and `Matched`, `NotMatched` or `Suppressed(exception)`, or an explicit `Unavailable` reason. Missing or ambiguous months block only dependent markers. `withdraw(marker)` affects subsequent evaluations on that engine and propagates the original withdrawn ID. Prior reports remain snapshots. Do not interpret an unavailable marker as absent.
- B1 does not grade, vote or expose results over WASM. B2 consumes its traces separately.

## B2 native marriage contract

[Engine](../crates/calendar-core/src/tong_sheng/marriage.rs) · [method and sources](TONG-SHENG-RULE-RESEARCH.md#b2-monthly-marriage-hypothesis) · [tests](../crates/calendar-core/tests/marriage.rs). `MarkerEngine::marriage_on_date(&SolarCalendar, CivilDate)` and `marriage_at_ut(&SolarCalendar, f64)` evaluate `MY-XJ-MARRIAGE-MONTH/v1` over the B1 vocabulary. The point query is not a daily aggregate. Both use A2's 2026–2028 +08:00 window. Invalid inputs, missing or uncertain months, withdrawn dependencies and contradictory blanket rules return typed errors. No annual overlay, user-supplied rules, WASM, storage or UI.

`Assessment` retains the B1 report, all marker hits, grade triggers, controlling clauses, qualifying virtues, policy and exceptions. `trace(Activity::Wedding)` returns raw positive/negative sets, lifted and retained IDs, the initial ruling and the post-link ruling. Inspect `Signs::has` and `has_extra` for provenance. The other six traces are dependencies, not additional released activities. `Reason::Linked` identifies the source activity. `NotListed` distinguishes no match, suppression and deletion by reason. `Blanket` is a qualifier, not an expanded list. `Conflict` is unavailable, never permission. No result from this research API is publishable.

## B3 native activity subset

[Engine](../crates/calendar-core/src/tong_sheng/activities.rs) · [ID dictionary, scope and sources](TONG-SHENG-RULE-RESEARCH.md#b3-activity-dictionary-and-evidence). `activities::on_date(&MarkerEngine, &SolarCalendar, CivilDate)` and `activities::at_ut(&MarkerEngine, &SolarCalendar, f64)` use B2's window, clock and uncertainty rules. `MY-XJ-ACTIVITIES-MONTH/v1` does not supersede B2 or change its IDs. No WASM, app or storage path.

`Assessment::trace(Activity)` distinguishes a missing mapping (`NoIndependentEntry`), withdrawn dependency or unresolved overlap from an evaluated omission. `rule(Rule)` exposes the raw trace, including commerce and burial dependencies; `linked(marriage::Activity)` provides the unchanged B2 decisions. All read one B1 snapshot. Common grade or blanket failures block the query; activity-only withdrawals block the dependent groups, not independent groups. `Reason::Omitted` records a B3 suppression, not permission. A blanket is not a complete list. Never promote the point assessment to a civil-day result.

## C1 native mansion contract

[Source](../crates/calendar-core/src/tong_sheng/mansions.rs) · [phase and exceptions](TONG-SHENG-RULE-RESEARCH.md#c1-daily-mansion-hypothesis) · [tests](../crates/calendar-core/tests/mansions.rs). `tong_sheng::mansions::on_date(CivilDate)` and `at_ut(f64)` return `Result<DailyMansion, pillars::Error>` for `MY-XJ01-DAY-MANSION/v1`, 2026–2028. A UT Julian day selects a +08:00 date at midnight, not at 23:00. Impossible civil input, non-finite instants and out-of-window requests return `InvalidDate`, `InvalidInstant` and `OutsideRange` respectively. No solar calendar, jie, lunar month or activity result is needed; uncertainty at a jie does not disable this field.

`DailyMansion` retains `date`, A1 `day`, one-based `yuan` (1–7) and `mansion`. Stable `Mansion` IDs 0–27: 角亢氐房心尾箕 / 斗牛女虚危室壁 / 奎娄胃昴毕觜参 / 井鬼柳星张翼轸. `quadrant()`, `luminary()` and `emblem()` return typed identities, not localized labels. `Luminary` uses the weekday numbering Sunday = 0. No apparent Moon position, auspice, hourly field or change to ABI 4.

## C2 local hour interval contract

[Source](../crates/calendar-core/src/tong_sheng/hours.rs) · [tests](../crates/calendar-core/tests/hours.rs). `local-hour-branch/v1` defines fixed +08:00 local civil two-hour intervals only. `tong_sheng::hours::at_local_minute(u16)` accepts minute of day 0–1439 and returns `Result<HourInterval, HourError>`. The mapping is half-open `[start_minute, end_minute)` for every boundary. With 子 = 0, the ordinary branches run 丑 01:00–03:00 through 亥 21:00–23:00; 子 is split into Early 00:00–01:00 and Late 23:00–24:00 on their respective civil dates. Both halves return branch 0 and a typed `ZiHalf`. Day changes at civil midnight, not 23:00. Minute 1440 or above is `InvalidMinute`.

The tests cover every one of the 1,440 minutes against an independent interval table, every start/end boundary ±1 minute, 23:00, 23:59, 00:00 and 00:59, and invalid inputs. Hour stems, 吉时 verdicts, lunar or solar-term dependence, timezone conversion, WASM transport and UI are not implemented. Hourly verdicts require a separately sourced and independently reviewed rule; do not reuse A5 or C1 as an hourly verdict.

## ABI migration and worker transport

**Introduced in v3, retained through v5.** Export `ts_day_position(jdn: i32) -> i32`. Return 1–60, `-1` for unsupported range. Zero and any other integer are invalid replies. Only the position crosses the boundary. For future consumers derive zero-based indices from `position - 1` modulo 10 and 12. Keep existing exports byte-for-byte compatible in meaning; update Rust ABI, TS loader, real-module assertions, benchmark version checks and build smoke test as one change. Do not reinterpret any `astro_day` bits.

| Pairing | Behavior |
| --- | --- |
| New loader + v5 | Advertise `day-position-v1`, `research-a2-a4-v1` and `daily-deity-a5-v1` after validating all required exports. Keep ABI 4's 26-field record unchanged. |
| New loader + v4 | Advertise `day-position-v1` and `research-a2-a4-v1` after validating all required exports. |
| New loader + v3, exact required exports | Advertise `day-position-v1`. No activity capability implied. |
| New loader + known v2 | Explicit compatibility branch for existing capabilities only after regression tests. No A1 export call; report unsupported capability. |
| Old loader + newer ABI | Strict older loaders reject unknown ABIs. Prevent mixed shell/worker/WASM assets with revisioned precache and test deferred old tabs; if mixed, show existing unavailable state and retain D60. |
| Bad bytes, unknown ABI, missing export or bad return | Typed failure for affected path; never reuse the previous result or silently reinterpret packed data. |

ABI 2 retains eager `lunar_build` and buffer allocation. ABI 3–5 defer both to the first valid month request and cache success or failure per instance. Astronomy and D60 do not need that table. The loader creates a fresh memory view after each batch. See [compatibility checks](TESTING.md).

Worker protocol 1 exposes `CalendarAdapter.dayPosition(date): Promise<number>` internally. ABIs 3–5 advertise `day-position-v1`; ABIs 4 and 5 advertise `research-a2-a4-v1`; ABI 5 adds `daily-deity-a5-v1`. An unversioned `ready` fails negotiation even if the worker could otherwise serve astronomy.

```ts
type PositionRequest = { type: 'day-position'; id: number; jdn: number };
type PositionReply =
  | { type: 'day-position'; id: number; jdn: number; position: number }
  | { type: 'error'; id: number; reason: WorkerFailure | 'unsupported-capability' | 'outside-range' | 'invalid-reply' };
```

- Preserve the existing `init` URL resolved against `document.baseURI`. Require a `ready` reply with matching ID, protocol version, ABI and capability list before enabling new requests. Reject unknown message kinds, out-of-range IDs/JDNs and unexpected fields, including birth fields, before dispatch. Keep payloads structured-cloneable and numeric IDs independent of text.
- Adapter lifecycle: `idle → starting → ready | unavailable → disposed`. On disposal, timeout, post failure or worker error, clear timers and settle affected pending calls exactly once. Terminate failed instances. Ignore late replies from previous generations. Never treat a mismatched response kind as success.
- Render key for future advice: worker generation, request ID, date, market/locality, field scope, method, rule, vocabulary and input versions. Locale changes relabel only approved IDs. Navigation, profile closure, withdrawal or an edition switch invalidates outstanding results. Never key an advice result only by the grid month.

## ABI 4 research record

[WASM](../crates/calendar-wasm/src/facts.rs) · [decoder](../app/src/wasm/research.ts) · [adapter](../app/src/wasm/calendar-adapter.ts). Protocol 1 adds a capability, not a new interpretation of existing messages. `researchOnDate('YYYY-MM-DD')` and `researchAtUt(utJd)` send `{type:'research', id, method, value}`. Only `jie-date-v1` (civil JDN) and `jie-instant-v1` (UT Julian day) are accepted. No profile, birth field, arbitrary rule, lunar input or extra key. The response echoes method, value and ID with a copied `fields` array. The adapter correlates all three and decodes `ResearchFacts` with method IDs. A2–A4 remain unreviewed, 2026–2028, fixed +08:00, not advice or UI data.

`ts_facts(mode: i32, value: f64) -> i32` clears the last record before each call. Modes 0/1 correspond to date/instant. Returns 26, −1 outside coverage, or −2 for an invalid mode, nonfinite input or fractional civil JDN. `ts_fact(index: i32) -> f64` returns NaN without a record or for an invalid index. The worker copies all fields synchronously before another evaluation, without pointers. Solar terms are initialized lazily per instance, independently of the lunar table.

| Slots | Numeric record v1 |
| --- | --- |
| 0–1 | Local civil JDN and D60 position (1–60). |
| 2–4 | Opposing branch, animal ID in Rat–Pig order (both 0–11), and sha (0 north, 1 east, 2 south, 3 west). |
| 5 | A3 officer (0–11) or the month error. |
| 6–15, 16–25 | Year, then month. Each has stem, branch, opening and closing windows. Each window stores longitude, UT JD, earliest and latest effective UT JD. |

For an unavailable pillar its first slot is −3 (uncertain boundary) or −4 (missing context), followed by nine reserved zeros. The decoder returns a tagged reason, not a zero pillar. A non-Li-Chun crossing may leave the year available. A1/A4 remain independent. Unknown codes, malformed windows and inconsistent dependency statuses fail closed. ABI 2/3 report `unsupported-capability` without posting a research query. Existing `astro_day` packing and the separate TypeScript tear-off are unchanged. ABI 5 keeps this 26-field export and record unchanged.

## ABI 5 daily deity record

[WASM](../crates/calendar-wasm/src/facts.rs) · [decoder](../app/src/wasm/research.ts) · [adapter](../app/src/wasm/calendar-adapter.ts). ABI 5 adds `ts_deity_facts(mode: i32, value: f64) -> i32` and `ts_deity_fact(index: i32) -> f64` alongside the unchanged ABI 4 exports. Modes and validation match `ts_facts`: returns 15 fields, −1 outside 2026–2028, or −2 for an invalid query. The worker protocol adds `{type:'deity', id, method, value}` with the same method IDs and a copied `fields` array. Capability `daily-deity-a5-v1` gates the request; ABI 4 modules reject it as `unsupported-capability`.

| Slots | Daily deity record v1 |
| --- | --- |
| 0–1 | Local civil JDN and D60 position (1–60). |
| 2–11 | A2 month pillar: stem, branch and opening/closing windows, or a month error status followed by reserved zeros. |
| 12 | Qing Long anchor branch (0–11) or the month error. |
| 13 | Deity ID (0–11) or the month error. |
| 14 | Path (0 yellow, 1 black) or the month error. |

Slots 12–14 use −3 (uncertain boundary) or −4 (missing context) when the month is unavailable; the A1 date and day position remain available. The decoder validates windows, anchor `(2 × month.branch + 8) mod 12`, deity index, path and dependency statuses, failing closed on unknown or inconsistent values. The instant query selects the daily anchor only, not an hourly rotation. A5 remains research-only with no advice, personal input or UI enablement.

## A2–C5 evaluation contract

Keep ABI version separate from the rule-set revision. Propose a subsequent versioned `evaluate` call for one date and approved scope; pass a compact registered context ID, a checked JDN and optional validated lunar components with an explicit presence flag. Reject an unknown ID or revision. Context binds method, locality, provenance and coverage to a reviewed manifest. Do not permit user-provided rule expressions. Use numeric getters for result count, indexed field/status/qualifier, and indexed supporting and suppressed IDs. Set bounds from the approved manifest and reject overflow, invalid indices, negative counts and unrecognized values. Never truncate to fit. Invalidate the last result on **every** call, even failure. Read the complete result synchronously in the worker before accepting another request. Use a new ABI revision for signature/layout changes.

Proposed native phases: validated facts → marker candidates by activity → applicable grade and qualifying conditions → immutable base decisions → linked omission/exception pass → publication projection. **Compute all dependencies, publish only requested approved activities.** A pair of reciprocal editorial clauses is not a reason to recurse indefinitely: reference a prior phase only when independently supported. Reject cycles in same-phase priority edges and any unresolved interpretation. No first-match or majority fallback.

| Result | Meaning for the consumer |
| --- | --- |
| `favour` / `avoid` | Approved positive/negative result for this exact activity only; never a prediction. |
| `not-listed` | Complete evaluation without a publishable annotation. Keep `no-match` distinct from `balanced-suppression` in the trace; neither implies permission. |
| `blanket` | A reviewed qualifier with explicit scope and exceptions, not a generated list of all activities. |
| `unavailable(reason)` | Unsupported, missing, uncertain, unreviewed, conflict, withdrawn, implementation or transport failure. No empty-list fallback. |

For a rule affecting only one field, do not discard unrelated approved fields. If an unknown input could change the outcome, block that result and any dependent complete-list claim. Include immutable version references, field IDs and a trace of the winning, suppressed and exceptional rules. Resolve IDs only against reviewed, rights-cleared locale resources. Never store advice as a holiday, event or leave-plan input.

## D1–D4 isolation and release tests

Separate request union and worker instance. A chart uses an explicit place, local date and known precision or unknown time. Resolve possible instants with pinned timezone history; carry uncertainty across term boundaries. Return invariant pillar facts only. D2–D4 consume an opaque session revision plus the minimum necessary facts; no automatic use on a selected date. D4 can read a validated general result, never modify it. Handle disposal, tab changes and deletion without transmitting birthdays between tabs. No raw inputs in diagnostics. See [privacy and deletion gates](TONG-SHENG-ENGINE-PLAN.md#proposed-interfaces-and-data-lifecycle).

**Merge order and tests:** (1) native A1 and fixed-day tests, (2) v3 loader/ABI plus [engine tests](../app/src/wasm/engine.test.ts) with real v2/v3 fixtures and malformed replies, (3) [adapter tests](../app/src/wasm/calendar-adapter.test.ts) and synthetic worker transport, (4) measure startup and prove N→N+1 update/rollback including old tabs, offline launch, missing WASM and storage failure, (5) internally exercise A2/A3 before any activity rules. No enablement until the [per-capability release matrix](TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover) passes. See [A1 evidence](TESTING.md) for the completed checks. Mixed modules were tested separately from same-ABI PWA build pairs; cross-ABI service-worker rollback remains unverified.
