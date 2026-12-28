# Personal chart architecture

**R08 · 2026-12-26 · native research and local browser preview.** The [requirements](PRD.md#r08-personal-charts)
own user outcomes. The [delivery plan](PERSONAL-CHARTS-PLAN.md) owns sequencing, evidence and
release decisions. The three preview builds below are research implementations. No school, historical
dataset, precision threshold or public release is approved by this design.
The first build accepts only synthetic examples. Ordinary calendar builds must exclude the
personal entry, capabilities and assets until a separate release decision.

## Native subset implemented for synthetic research

The default build excludes [personal](../crates/calendar-core/src/personal/mod.rs).
Enable `personal-research` to run the [fixed examples](../crates/calendar-core/examples/personal_charts.rs)
using the [development commands](DEVELOPMENT.md). No dependency, public ABI, data pack
or persisted record was added.

- [Birth::new](../crates/calendar-core/src/personal/time.rs) checks a Gregorian date in
  1900–2100 and a local minute in 0–1439 or an unknown time. The half-open interval
  covers one minute or the entire day. [Regional offset rules](CHART-RANGE.md)
  use tzdb 2025b for three representative zones and reject gaps and overlaps.
- [bazi::calculate](../crates/calendar-core/src/personal/bazi.rs) uses
  `bazi-jie-instant-research/v1`. It checks the entire interval against Li Chun
  and jie windows with a 20-minute model margin plus one second for UTC versus UT1.
  At 23:00 the caller chooses whether to advance neither day basis, the hour stem
  basis alone, or both. Each pillar carries a value or reason. Visible stems have
  elements. Ten Gods require a resolved day master. No hidden stems or scores.
- [lunar::resolve](../crates/calendar-core/src/personal/lunar.rs) caches a shared
  astronomical table, never an input or chart. It preserves the original lunar
  year, month, leap flag and day. Sensitive dates return `LunarError::Uncertain`.
- [ziwei::calculate](../crates/calendar-core/src/personal/ziwei.rs) uses
  `ziwei/lunar-major-stars-v1` and the civil date. It needs a known hour and a
  resolved lunar date. Keep the leap month, advance it throughout, or advance
  after day 15 for Life and Body placement. An unresolved year rollover stops
  calculation. Twelve palace positions, Body, bureau and fourteen principal stars
  use stable IDs, with Zi at branch 0. No auxiliary stars or interpretations.

See [verification and open limits](TESTING.md#native-personal-chart-research-2026-12-26).
## Synthetic browser preview

The [charts build](DEVELOPMENT.md#local-chart-preview) is an opt-in variant of the
calendar. The existing Almanac dialog hosts [the entry](../app/src/personal/ChartEntry.tsx).
A static `#charts` shortcut opens a Chinese example review and is immediately
removed. A tab switch never submits a calculation. The [BaZi](../app/src/personal/Bazi.tsx)
and [Zi Wei](../app/src/personal/Ziwei.tsx) views retain separate selections.
The session keeps results in React state and clears them on edit, end or page exit.

- The [build script](../scripts/build-personal-wasm.mjs) compiles a separate
  [Rust example](../crates/calendar-wasm/examples/personal.rs). ABI 1 is independent
  of calendar ABI 5. It accepts one of six numbered fixtures and two bounded
  choices. The build checks every date, minute and region in the
  [review labels](../app/src/personal/examples.js) against Rust.
- The [adapter](../app/src/personal/adapter.ts) starts a new [worker](../app/src/personal/personal.worker.ts)
  per request. The worker accepts exactly three fields, `method`, `example` and
  `policy`. It fetches a fixed same-origin WASM URL and never sends those fields
  to the server. Abort, failure, completion and a ten-second timeout terminate
  the worker. An aborted request cannot replace a new selection.
- The [decoder](../app/src/personal/protocol.ts) checks record lengths, numeric
  ranges and unique palace positions. BaZi returns four seven-number records
  and an hour basis. Zi Wei returns 46 numbers or a single reason code. Policies
  follow the order in the Rust example. Neither protocol accepts a free-form date.
- Workbox caches static bundles including code for the fixed fixtures. No
  calculated chart, rule selection or session draft is stored. The
  [ordinary build check](../scripts/check-built-packs.mjs) rejects chart assets.

## Private preview and shared chart layers

The [private entry](../app/src/personal/PrivateEntry.tsx) is loaded in
`private-charts` mode at `127.0.0.1` or `mobile-charts` at the exact HTTPS
origin pinned during its build. The caller chooses a city, a Gregorian
or lunar date and either a known local minute or explicitly unknown time. The 17
[city coordinates](../app/src/domain/capitals.ts) are research approximations.
A review step shows the resolved zone before calculation. Editing invalidates
both charts. Switching to examples, closing, page exit and reload drop private
state. Only an explicit save writes an [encrypted local record](CHART-VAULT.md). A browser, extension or screenshot
outside the app may retain information.

The [two-person view](PAIR-CHARTS.md) reuses the [single-entry form](../app/src/personal/BirthForm.tsx)
and owns two temporary slots. The editor can load one decrypted profile at a time.
It starts an independent BaZi request for each reviewed record on Compare and
cancels both on exit. The [cross-pillar matrix](../app/src/personal/pairRules.ts)
uses the same [stem and branch functions](BAZI-RELATIONS.md) as the single
reading. The ordinary and synthetic builds omit the editor and private worker.
The [paired panels](../app/src/personal/PairPanels.tsx) keep the two Zi Wei
results, leap policy and ephemeral timing excerpt in that session. The
[date panel](../app/src/personal/PairTiming.tsx) owns directions and the noon lookup.
Its [annual index](../app/src/personal/pairYearRules.ts) uses the civil day
cycle and shared comparison rules without worker requests per day. The
[linked date state](../app/src/personal/usePairYear.ts) owns the selected date,
cancellable lunar lookup, manual year override and pinned ten-year start.
It can convert regional today for the range alone. The [ten-year view](PAIR-DECADE.md)
reuses the existing annual calculation for each row without a new worker call.
[Advice](PAIR-ADVICE.md) and [topics](PAIR-TOPICS.md) reuse the two natal
charts in memory in both the preview and the print copy. The annual palace view
consumes only the resulting year. The [radar](PAIR-RADAR.md) reads the same
two natal results and has no separate calculation service.
Both print views share the same [explicit print action](../app/src/personal/PrintAction.tsx).
The parent keeps [needs](PAIR-NEEDS.md) and [shortlisted dates](PAIR-WEDDINGS.md)
in transient comparison state. The [couple reader](CHART-REPORT.md#offline-book)
and print action consume the same chapter selection. Its EPUB writer uses the
static report DOM and an in-memory archive with no server-side copy.
The ABI and vault payload are unchanged.

Both dedicated chart workers load a fixed same-origin WASM URL with omitted
credentials, no referrer and no redirects. A browser may bypass service worker
routing for a dedicated worker fetch. On a rejected fetch only, the
[asset loader](../app/src/personal/chartAsset.ts) checks the application
precache for that exact scope and path. It accepts one matching cache and
one response, ignoring the Workbox revision query. Missing and ambiguous
copies remain unavailable. An HTTP error is never replaced with a cached
response. The existing WASM ABI checks apply to either source.

The [private protocol](../app/src/personal/privateProtocol.ts) and
[private clock](PRIVATE-CLOCK.md) use a separate worker and WASM ABI 2.
The [timeline](CHART-TIMELINE.md) resolves a separate civil date and projects
results onto calculated natal pillars and palaces. It never edits a birth.
A known time enables optional solar correction. Zi Wei always uses civil time.
All three previews derive [Da Yun and Ten Gods](DAYUN.md) and [Zi Wei overlays](ZIWEI-LAYERS.md)
from the results in memory. Directions and target years require explicit choices.
The [seasonal analysis](BAZI-STRENGTH.md) reuses the natal evidence for
the opt-in reading, report and decade comparison. [Flying transformations](ZIWEI-DEPTH.md)
share one directed mapping between the chart, list, inspector and report.
No additional birth fields or private WASM exports are needed.
Independent method, rights, locality and language review remain open.

The example and [mobile builds](MOBILE-CHARTS.md) have separate temporary
origins. Only static output is served. Never tunnel the loopback build, the
development server or the repository. The [report](CHART-REPORT.md) reuses
[BaZi](BAZI-DEPTH.md) and [Zi Wei](ZIWEI-DEPTH.md) projections. A confirmed
print creates a temporary control-free copy. User exports are external to the app.
The remaining sections describe proposed production architecture and release gates.

## Guide isolation

The [reader and board](PAIR-CHARTS.md#reader-and-pair-board) share the
selection owned by the pair result. The application derives local captions
from calculated links and known positions. The [overlay](../app/src/personal/PairGuide.tsx)
lives in the active dialog. A measured [DOM range](../app/src/personal/guideMark.ts)
moves with the selected phrase as it wraps. Provider output cannot select a
target, alter the chart, supply markup or issue commands. Navigation, print
and unmount release active work. Language, purpose and cell changes start a
new guide instance.

[Build isolation](../vite.app.config.ts) restricts the optional online
preview to a dedicated private output. It cannot be combined with mobile,
public or order builds. It omits the worker and the [registration hook](../app/src/pwa/use-pwa.ts)
also skips registration. The [loopback server](../scripts/pair-live/local.mjs)
requires the isolated marker, serves only approved files and rejects
foreign hosts, origins and forwarded requests. Run it on a trusted machine
only. Loopback checks do not authenticate other native processes on the host.

The [browser client](../app/src/personal/liveNarration.ts) contacts only
the current loopback origin. The check for configuration does not validate
a key or open a provider socket. One explicit send posts the response
language, displayed text and typed question. Redirects are disabled. The
POST supplies the loopback root as its only possible referrer so the server
can verify Origin without receiving path or query data. The server allows
one active turn and up to six starts per minute. It uses a process-only key
in a request header. No application database holds prompts or responses.

The [adapter](../scripts/pair-live/gemini.mjs) requests a single text turn,
bounded audio and a transcript. Follow the [Google WebSocket guide](https://aistudio.google.com/docs/live-api/get-started-websocket)
and [Live capabilities](https://aistudio.google.com/docs/live-api/capabilities)
when reviewing model, locale and PCM settings. The browser schedules
24 kHz signed 16-bit mono frames in order. Stop, close or a change of
context aborts playback and cancels an outstanding request. The provider
may already have received the turn. This local experiment is outside the
mobile and production proposals.

## Boundary and ownership

One explicit calculation uses one private worker and a fresh WASM instance. The worker runs only
the requested method. A second calculation can reuse the draft within the same open tab, subject
to explicit selection. The [general worker protocol](../app/src/wasm/protocol.ts) keeps its exact
keys and receives no birth fields. The ordinary calendar, calendar date, region, offline packs,
planning and daily almanac remain independent of chart availability.

```text
Private form and result view (one tab, memory only)
  -> private adapter -> dedicated worker -> private WASM entry point
     -> validated local time intervals and method-specific calendar facts
        -> BaZi pillars OR Zi Wei Dou Shu placements
  <- versioned facts, evidence IDs and per-field uncertainty
```

| Proposed owner | Responsibility |
| --- | --- |
| `app/src/personal/` and `app/src/messages/personal.ts` | Own the session, editable draft, clear action, accessible results and four locale catalogs. Render stable IDs without recalculating facts. |
| `app/src/personal/{protocol,adapter,personal.worker}.ts` | Validate both message directions, match revisions, bound work, terminate and discard stale replies. No service worker messages containing chart data. |
| `crates/calendar-wasm/src/personal.rs` | Translate bounded numeric records into Rust values and copy out validated results. No retained birth inputs or shared last-chart buffer. |
| `crates/calendar-core/src/personal/{mod,time,lunar}.rs` | Validate inputs, resolve instants from pinned zone transitions and supply reviewed calendar facts with coverage and uncertainty. |
| `crates/calendar-core/src/personal/{bazi,ziwei}.rs` | Own separate method rules and dependency checks. Each consumes facts directly. Neither consumes the other chart, an event, a localized label or a daily verdict. |

Keep shared arithmetic in the Rust core and separate WASM binaries for isolation. This costs a worker
startup per request but permits synchronous Rust to be stopped without cancelling month navigation.
A shared worker would couple failure and personal state to ordinary browsing. A server would transmit
birth data and add an offline dependency. Measure startup and storage before changing this split. The [existing isolation proposal](ARCHITECTURE.md#option-d-proposed-tong-sheng-isolation)
remains applicable. The production proposal excludes migration, accounts and remote APIs.

## Proposed private protocol (R08.1, R08.5)

The following TypeScript notation specifies data shapes only. IDs are closed registries from
reviewed build assets. The request selects a single approved method for its chart kind. No caller
can pass code, rule tables, paths, URLs, arbitrary zone offsets or a profile identifier.

```ts
type Clock = { kind: 'minute', minuteOfDay: number } | { kind: 'unknown' }
type Birth = {
  date: CivilDateISO, clock: Clock, place: PlaceId, confirmedZone: ZoneId,
  occurrence?: 'earlier' | 'later'
}
type Choice = { kind: 'bazi', method: BaZiMethodId } | { kind: 'ziwei', method: ZiWeiMethodId }
type Calculate = { type: 'calculate', session: number, revision: number, choice: Choice, birth: Birth }
type Field<T> =
  | { state: 'known', value: T, rules: RuleId[] }
  | { state: 'unavailable', reason: ReasonId, rules: RuleId[] }
type Pillar = { stem: StemId, branch: BranchId }
type Lunar = { year: number, month: number, day: number, leap: boolean }
type Crossing = { term: TermId, earliestUtcMs: number, latestUtcMs: number }
type Basis = { field: FieldId, rules: RuleId[], dependsOn: FieldId[], crossings: Crossing[] }
type Context = {
  offsetsMinutes: number[], precision: Clock['kind'], calendar: CalendarMethodId,
  basis: Basis[]
}
type BaZi = { kind: 'bazi', pillars: Record<'year' | 'month' | 'day' | 'hour', Field<Pillar>> }
type ZiWei = {
  kind: 'ziwei', lunar: Field<Lunar>, life: Field<BranchId>, body: Field<BranchId>, bureau: Field<BureauId>,
  palaces: Field<Record<PalaceId, BranchId>>, stars: Field<Record<MajorStarId, BranchId>>
}
type Reply = { session: number, revision: number } & (
  | { type: 'result', versions: VersionSet, context: Context, chart: BaZi | ZiWei }
  | { type: 'error', reason: ReasonId }
)
```

1. Start with an input-free handshake. Match protocol, private ABI, build, capabilities and
   `VersionSet` against the shell manifest before sending a birth record. Pin the method and rule
   revisions, locality list, tzdb, calendar/ephemeris data and output schema independently. Tie each
   rule ID to its source, license, review status, dependencies and independent cases.
2. Require exact keys, integer bounds, valid registry membership and coherent combinations at
   runtime. The worker rejects malformed messages. Rust rechecks semantic boundaries. Fixed record
   widths and explicit presence/status tags prevent absent data from becoming zero-valued IDs.
   A private ABI change must leave existing ABI 5 record meanings intact and test old clients.
3. Match the active worker, session, revision, chart kind and versions. Reject duplicate, missing,
   contradictory or unexpected fields. Only the latest valid result may render. Session and revision
   are local counters unrelated to identity. Identical resolved inputs and versions give identical
   facts. Changing locale only changes presentation.
4. Distinguish request failures (`invalid-input`, `unsupported-place`, `outside-range`, `time-gap`,
   `choose-occurrence`) from missing dependencies (`unknown-time`, `uncertain-boundary`,
   `unverified-rule`, `missing-calendar`) and runtime failures (`asset-unavailable`,
   `version-mismatch`, `timeout`, `engine-failed`). Show a localized reason and a relevant edit,
   retry or close action. Errors never echo birth inputs. No automatic switch of method.

Each returned placement has its own evidence path. For instance, the selected star
references its anchor, bureau and lunar day through stable field IDs. A palace's star list
is a projection of the star-to-branch map. Do not maintain a second independent list.
The adapter checks for duplicate IDs, unresolved edges, cycles, contradictory rule references
and ill-ordered time bounds. Include only dependencies used by the selected method. The
inspector resolves rule IDs to bundled, localized explanations. Never send a trace off device.

### Decisions that need distinguishing cases

The [research record](PERSONAL-CHARTS-RESEARCH.md) separates the late Zi
day and hour bases, compares leap-month policies and lists three unresolved
entries from a five-bureau diagram check. Keep method and edition IDs distinct.

| Decision | Synthetic pair or counterexample | What must be recorded |
| --- | --- | --- |
| Civil clock or local solar correction | Same clock reading close to a branch boundary in two different MY localities | Basis of time, zone source and whether geographical correction is permitted. V1 proposes civil time only. |
| Day rollover | Compare 22:59, 23:00 and midnight on consecutive dates | Exact day stem used for the late Zi hour under the chosen method. Reject a silent mix of two conventions. |
| Solar term source | Compare the 2014 March and 2016 July jie around midnight at +08 | Resolve the instant against an independent reference before projecting to a date. Preserve a reason when the uncertainty interval overlaps the input. |
| Lunar month | Same day number in ordinary and leap instances of a month, including both sides of any proposed split | Original date, effective month, leap treatment, year transition and consequences for each anchor. |
| Palace layout | Same fixture in phone grid, list and desktop inspector, then change only locale | Compare stable branch, palace and star IDs. No change to placements from translated text or direction of reading. |

The two solar cases come from a local comparison of the built ABI 5 `astro_day`
against [solarTermOn](../app/src/domain/sky-times.ts) for all 528 jie in 1982–2025.
At +08 the two implementations project 2014-03-05 versus 03-06 and 2016-07-06
versus 07-07 respectively. Both Rust results flag uncertainty. The [DE440s fixture](../tests/fixtures/solar-terms-jpl-1900-2100.csv)
agrees with the later date in both cases. For reproduction filter longitude modulo
30 to 15, project each UT1 reference with the same offset, and find its longitude
on that day or either neighbor in both implementations. This detects civil-date
differences only. It cannot validate an hour-level chart or select a school.

## Shared time and calendar facts (R08.2)

- **Proposed input envelope.** Validate a real proleptic Gregorian date in 1900–2100 inclusive,
  a reviewed MY/SG locality and its confirmed IANA zone (`Asia/Singapore`, `Asia/Kuala_Lumpur`
  or `Asia/Kuching`). Use bundled transitions. Neither device settings nor the holiday region
  determines the zone. Exclude unreviewed localities. Preserve the local civil date separately
  from the instant. Any solar-time correction would require a separate reviewed method.
- **Precision.** A minute in 0–1439 denotes the half-open local interval from that minute to
  the next. Unknown denotes the full local day. Resolve the interval against applicable offsets,
  rejecting nonexistent supplied times and requesting an occurrence for repeated minutes.
  For an unknown time take the union of valid instants. Never assume noon, device time or a
  24-hour day. Record the resolved offset information in the in-memory explanation.
- **Boundaries.** Convert instants and comparison points to one documented time scale, accounting
  for the UT1 reference versus civil UTC and numerical rounding in the error budget. Split at every
  applicable offset transition, civil/ritual rollover, hour boundary and calendar transition,
  including both edges of each uncertainty window. Evaluate every admissible side. Return a field
  only if all alternatives agree and all required inputs have reviewed coverage. Checking just the
  two endpoints can miss a complete cycle. Bound the search to one local day plus adjacent context.
- **Coverage.** Intersect approved input, zone, method and reference ranges per field. Adjacent
  years supply bounding events only. The [general lunar pack](PRD.md#first-milestone-chinese-calendar-first)
  covers 2026–2036. The public [Rust table](../crates/calendar-core/src/chinese.rs) accepts
  build-year arguments 2006–2049 and its rows lack a lunar year. The separate historical
  resolver still needs review of lunar **year**, month, day, leap flag,
  calendar reference zone, uncertainty and source revision. Validate year rollover and adjacent
  context independently. A gap here blocks dependent Zi Wei fields only.

## Two independent calculations

### BaZi (R08.3)

1. Candidate method from [Option D](TONG-SHENG.md#option-d-optional-personal-four-pillars-planned-not-shipped):
   use the Li Chun instant for the year and twelve jie instants for months. Define equality,
   uncertainty and late-Zi day rollover in the reviewed method. A displayed term date lacks the
   required precision. Preserve both adjacent boundaries for the explanation.
2. Factor reusable year/month arithmetic from [the solar pilot](../crates/calendar-core/src/tong_sheng/pillars.rs)
   behind a separately bounded personal context. The existing pilot and [ABI queries](../crates/calendar-wasm/src/facts.rs)
   assume 2026–2028 and fixed +08. Widening those guards would change the public research contract.
3. Resolve the method's effective day before calling [D60](../crates/calendar-core/src/tong_sheng.rs).
   The [interval helper](../crates/calendar-core/src/tong_sheng/hours.rs) supplies a civil hour
   branch with split Zi. Record the day used for the hour stem separately from the
   displayed day. Derive the hour stem only from a verified day-stem and branch rule.
   A general daily hour label cannot settle the late-Zi convention.
4. Unknown time always suppresses the hour. At a possible month change retain stable day and year
   facts. At Li Chun also evaluate year-dependent month stems. Propagate uncertainty through
   dependencies and show the specific reason on each unavailable pillar.

### Zi Wei Dou Shu (R08.4)

Proposed dependency order for method review. The school must specify and substantiate every
mapping, orientation, rollover and placement before a complete chart can be enabled.

1. Resolve the method's lunar date, year stem/branch, effective month and hour branch from
   shared facts. Preserve the original leap flag and distinguish it from any effective-month
   adjustment. Do not borrow BaZi's solar month or year boundary.
2. Resolve Life and Body anchors, palace sequence and palace stems using the selected rules.
   Index positions by branch, independent of screen layout. Require a one-to-one mapping of
   twelve palace IDs onto twelve branches. Body is a separate marker and may share a position.
3. Derive the five-element bureau from its reviewed inputs. Resolve the Zi Wei anchor from
   bureau and lunar day, then derive the other group anchor and major-star placements under the
   same method. Require exactly one position per approved major star. Multiple stars can share
   a position. A known empty palace is distinct from unavailable placement data.
4. Missing birth hour, unresolved leap treatment or uncertain lunar date blocks a definitive
   dependent chart. Show the reason without drawing an assumed wheel. Never combine partial
   results from different schools. Auxiliary stars and transformations require separate evidence.

**Release scope (R08.7).** The preview experiments above remain outside the
production proposal. Personalized advice and forecasts are out of scope. Do not infer missing attributes or generate readings
from partial results. The [personal roadmap](TONG-SHENG-ENGINE-PLAN.md) remains a separate review
path for extensions.

## Session, offline behavior and recovery (R08.5–R08.6)

- One outstanding request per tab. Edit invalidates displayed results immediately, advances the
  revision and terminates pending work. Terminate on completion, timeout or cancellation. Explicit
  retry starts a new worker. On clear, exit, pagehide or accepted update discard draft, results
  and references. Restore a blank form on history return. Do not promise forensic memory erasure.
- Keep names, inputs, derived facts and traces out of URLs, navigation state, analytics, console,
  error reports, exports, recordings, web storage, IndexedDB, cross-tab messages and caches. Prevent
  form submission and restoration. A dedicated worker isolates lifetime, not hostile same-origin
  scripts. Audit dependencies and network behavior with synthetic inputs only.
- Bundle non-personal method assets as revisioned JS/WASM with no input-dependent asset requests.
  The [current precache](../vite.app.config.ts) excludes `data/**` and does not glob JSON. Verify
  the built manifest, subpath-relative URLs and a warm offline launch with no prior chart request.
  Missing assets disable the affected method. Keep calendar navigation available.
- Retain the [user-controlled update](../app/src/pwa/sw.ts). Warn about draft loss before activation.
  Deferral keeps the compatible current version. On a mixed build or another tab's activation,
  invalidate incompatible work, show the recovery action and never replay input. Withdraw a method
  in a subsequent reviewed build by removing its capability. Offline clients retain their last
  installed revision until updated. Display that revision and avoid claims of instant revocation.

## Verification seams (R08.8)

| Layer | Evidence required before enabling |
| --- | --- |
| Calendar facts | Cross-device-zone invariance, range edges, out-of-range 1981 transition, synthetic gap/fold, all 528 jie in the proposed years against the [UT1 fixture](../tests/fixtures/solar-terms-jpl-1900-2100.csv), adjacent context, independent historical lunar dates and leap transitions. The fixture checks timing only. |
| Methods | Independent worked charts with source and method IDs. Probe immediately before, at and after each threshold, 22:59 through 01:00 around midnight, unknown time, leap policies and withheld fields. Verify palace and star invariants separately from expected placements. |
| Transport | Native/WASM parity, corrupted tags and lengths, stale replies, worker timeout and recovery. Reject personal keys on the general protocol. Verify an unavailable chart leaves normal calendar data unchanged. |
| Session and PWA | Synthetic sentinel checks across network, storage, logs, history restore, concurrent tabs, cancellation and clear. Exercise offline launch, missing assets, deferred and accepted N-to-N+1 updates. Record browser, installed-device, accessibility and four-language results separately. |
| Resource limits | Measure incremental compressed bytes, cold startup, calculation latency, peak memory and repeated close/reopen on target devices using synthetic cases. Set the worker deadline from device evidence before release. Keep production birth telemetry disabled. |

Each method requires its own evidence and decision. Native/worker agreement establishes transport
consistency only. An unresolved convention or insufficient source rights keeps the affected
capability disabled.
