# Application Architecture

Status: implemented local boundaries with remaining source/platform gates, 2026-11-12.

## Implemented foundation

`app/` contains the React calendar UI, pure domain modules, IndexedDB repository,
four message catalogs and the PWA lifecycle. Its Vite build
uses `dist-app/`; the existing documentation generator continues to own `dist/`.
Both use one root package and lockfile with separate commands. The Pages workflow
assembles the calendar at `/calendar/` beneath the documentation site; its worker
scope and storage belong to the calendar application.

## Personal chart research

The [R08 architecture](PERSONAL-CHARTS-ARCHITECTURE.md) connects opt-in Rust
calculations to three isolated preview builds. The example worker accepts only
synthetic case IDs and rule choices. The loopback and [mobile](MOBILE-CHARTS.md) builds add a separate
[private worker](PRIVATE-CLOCK.md) and input form. Calendar worker messages,
public requests, preferences and data packs carry no birth fields. The [parallel plan](PERSONAL-CHARTS-PLAN.md)
tracks separate evidence for calendar coverage, placement rules and isolation.

The [order rehearsal](ORDER-REHEARSAL.md) is a development-only variant of
the private preview. Only this build includes an optional connected chapter.
The test server owns its catalogue, synthetic processor records, local SQLite
ledger and exercise text. Chart computation and export remain on the device.
An order code cannot recover anyone's birth data. The calendar and public
research builds have no order service dependency.

## Design direction

Start with a static browser application and versioned public data packs. Keep
calendar calculation separate from holiday authority and presentation. No backend,
account system, database service or WASM runtime is required by the initial design.

For the first Chinese-calendar milestone, the adapter is a deterministic lookup
over normalized, pinned HKO 2026-2027 tables. Fetch upstream data during controlled
pack preparation, not on every page view. Keep runtime lookup independent of browser
calendar support. See [data sources and methods](DATA-SOURCES.md).

| Implemented owner | Responsibility | Boundary |
| --- | --- | --- |
| Calendar domain | Date-only arithmetic and calendar adapters | Pure inputs/outputs; no DOM, network or persistence |
| Holiday catalog | Applicability, provenance and record lookup | No UI translations used as keys; no inferred official dates |
| Data repository | Load, validate and select dataset versions | Public packs and IndexedDB; expose coverage and failure states |
| Preferences | Region, locale and display settings | Persisted through one storage interface |
| UI | Calendar, detail, selectors and feedback | Calls domain/repository contracts; owns transient selection state |
| PWA lifecycle | App-shell caching, install and update state | Own namespace; does not own holiday verification |
| Localization | Message catalogs and formatting | Stable message IDs; no duplicated business rules |

Dependency direction: UI -> domain/repository interfaces; persistence and network
adapters implement those interfaces. Domain logic must not import the UI or service
worker. These are responsibility boundaries, not a demand to create one package
or abstraction per row.

## Main data flow

Region + selected date -> coverage lookup -> applicable holiday/observance records
+ calendar adapter results -> localized view model -> month/day display.

The Heritage variants do not add data owners. Kalendar Kuda renders the shared
month grid inside a wall-calendar frame; Red tear-off renders the same selected
civil date, event and source components as a single printed sheet. The persisted `heritageStyle`
selects the presentation; daily mode does not overwrite the requested grid view.

Public pack -> schema/provenance validation -> staged storage transaction -> active
pack version -> read-only domain queries. If staging fails, retain the previous
validated pack and show its version/status. Do not mix partially updated records.

## State ownership and recovery

- Use date-only values for calendar selection; obtain "today" from an explicitly
  selected regional timezone policy. Inject the clock for boundary tests.
- Distinguish app build identity, dataset version and storage schema version.
- A storage failure may allow session-only browsing, but must not claim persistence
  or offline readiness. Browser storage is not a guaranteed durable backup.
- Keep the last validated dataset when a refresh fails. Explicitly show missing,
  stale, provisional or conflicting data instead of rendering apparent success.
- Handle IndexedDB migration failures without deleting user preferences as a
  generic recovery step. Define migration and rollback behavior when schemas exist.
- Coordinate waiting-worker activation across open tabs; preserve selected date,
  region and preferences across update/reload. Bound retries and show recovery.

IndexedDB database `my-sg-calendar`, version 1, owns the `state` object store.
`active-chinese` / `previous-chinese` and `active-holidays` / `previous-holidays`
are independently validated and atomically replaced per pack. Schema 1 has no
cross-pack coupling. Preferences retain one validated base record plus per-field
override entries, so concurrent tabs commit only the fields they changed in one
atomic transaction; a BroadcastChannel refreshes peers from the merged record.
A newer incompatible database is rejected without deletion. Corrupt active packs
fall back to the last validated previous pack. Future schema changes require an
explicit migration and compatibility test; no destructive downgrade is implemented.

## Offline and update boundary

Workbox precaches the shell, scripts, local icons and notices. Validated public
packs live only in IndexedDB, not a second service-worker data cache. Avoid accidental reliance on remote fonts/scripts for core
offline operation. A cold first visit without network cannot promise a downloaded
application. A warm visit may only promise packs actually available locally.

Use immutable assets and a separate freshness policy for HTML/worker discovery.
Show a waiting update, install it when every page is free or after a click, show an
updating state, activate, and reload after the controller transition. See
[Workbox update guidance](https://developer.chrome.com/docs/workbox/handling-service-worker-updates).
`vite-plugin-pwa` uses injectManifest and a custom Workbox worker. Cache names
include `my-sg-calendar` and the registration scope. There is no origin-wide cache
or storage deletion. `base: './'` supports the tested `/calendar/` subpath.

The waiting worker activates by itself once every open calendar page is free
(`pwa/autoUpdate.ts`), or at once after "Update now". A page is in use while a dialog
is open (every panel, form, reading, chat and call is one), while a field has focus,
and for a minute after the last input unless it is hidden. A page in use holds a shared
Web Lock, so a suspended page counts too; without Web Locks only the button updates.
"Later" stops the automatic update on that page until it is opened again or the reader
checks for updates. There is at most one automatic update every ten minutes for each
tab. Returning to a page checks for a new version, at most every ten minutes. The
mobile charts keep their own rules. The initiating tab
flushes preferences, shows progress, prevents duplicate activation and reloads on
controller change. Other open tabs reload when they are free and offer the button until then.
A 15-second activation timeout exposes recovery; update attempts use generation
tokens, clear timers on every terminal path and bound the paint wait when animation
frames are throttled. Startup pack checks and manual refresh share a serialized
queue with request generations and abort of stale background fetches. App build,
data version and storage schema identities are independent; cold offline visits
cannot load the app.

## Hosting and security

GitHub Pages is the owner's planned static host. Verify the actual site URL and
Vite base path before building; a project subpath affects assets, manifest scope,
worker scope and direct navigation. See [Vite static deployment guidance](https://vite.dev/guide/static-deploy.html).
The owner subsequently authorized Actions/Pages for the introduction/documentation
website; see [deployment](DEPLOYMENT.md). This is distinct from calendar-app release.

Treat imported source text and translated content as data, not executable HTML.
Ship no private credentials in browser bundles. Allow only public, license-cleared
data; record any third-party requests. Service-worker/cache cleanup must be scoped
to this app even when other applications share the origin.

## Rust calendar engine (astronomy only)

Status: the `calendar-core` and `calendar-wasm` crates under `crates/`, with a worker,
loader and adapter in `app/src/workers/` and `app/src/wasm/`, are wired for solar terms
and moon phases only (`use-astro.ts`; one `astroRange` worker request per displayed
grid). Lunar, Saka and Hijri in the UI still come from the TypeScript domain. The
measurements below were taken when the engine was proposed and are historical.

**Principle:** Rust owns computation; TypeScript owns browser integration (React,
IndexedDB, service worker, fetch, notifications, localized formatting).

**Evidence for the decision.** A 2026-12-17 local measurement of the current
TypeScript domain (Node v25.2.1 on the desktop, four lookups per day: Chinese,
Hijri, Saka, holidays) gave P95 0.82 ms for a 42-day month and 4.98 ms for 365
days. Performance is therefore not a reason to adopt WASM; a worker round trip may
cost more than the lookup. The reasons are future astronomical calculation (T22 and
beyond) and reuse of one core by other clients. Phone and Safari timings are NOT RUN.

**Proposed crates.** `calendar-core` (pure Rust, no browser dependency),
`calendar-wasm` (bindings for TypeScript), `calendar-pack-builder` (offline build and
validation, later phase). The core is testable with `cargo test` without a browser.

**Phase 1 scope.** Civil date, Chinese lunar (verified HKO annual lookup first; no
custom astronomy engine), Hijri estimate and Saka, behind a worker and a thin
TypeScript adapter. Deferred until evidence or approval: holiday applicability,
festival rules, coverage, data-pack validation, pack builder, Leave Planner.

**Data packs stay outside WASM.** Versioned packs remain JSON in IndexedDB, are
validated at the storage boundary, and are passed to the engine as input. Pack and
engine versions are independent. Keep `data/curated/` as the human-curated authority;
do not run two competing pack builders. Same-origin hosting is assumed; a third-party
CDN needs its own request, offline and licence review.

**Migration safety.** Keep the TypeScript domain as the reference and fallback until
Rust output is identical across language-neutral golden fixtures, including 2027-02-06
to 2027-03-07 where browser Intl disagrees with HKO. Layers: Rust unit, golden
fixture, property-based, differential (Rust vs TypeScript), WASM contract, browser,
offline, N-to-N+1 update, device. The update test must prove JS glue and `.wasm` never
mix versions after a worker update. Batch a month into one worker message. Do not use
multithreading or SharedArrayBuffer.

**Experiment results (2026-12-17, Rust 1.100.1, desktop).** `calendar-core` derives
Chinese lunar dates from Meeus new-moon and solar-longitude formulas in Beijing time.
`cargo test` PASS: all 730 days of the pinned HKO pack match (including 2027-02-06 as
lunar 1/1). A second, independent check against the published HKO tables for 2023,
2024, 2025 and 2028 (1462 days, not used to design the algorithm) also matches
exactly, including the leap months 2023 (2), 2025 (6) and 2028 (5). The expected
leap months 2020 (4), 2031 (3), 2033 (11) and 2036 (6) match general knowledge only
and have no independent source yet. Supported years are 2006-2049 only.
Each day carries an `uncertain` flag, set when a plausible error (solar terms +/-20
min, new moons +/-3 min) changes the result. Over 2006-2049 one 30-day month is
flagged (from 2018-11-07, new moon within a minute of Beijing midnight); no result
changes from a solar-term shift. The flag is bounded by those assumed error sizes, not
proven. Before any 2028+ output is shown to users, flagged days need an independent
source and unflagged days still need an independent check beyond HKO and the leap list.
Browser Intl differs from this result on three 30-day months (2018-11-07, 2027-02-06,
2030-02-02); only the 2027 case has an authoritative reference (HKO).

**Saka and Hijri port (2026-12-17).** `calendar-core` also contains Rust ports of the
TypeScript Saka and arithmetic Hijri. Output for every civil day 1900-01-01 to
2100-12-31 (73,414 days) was diffed against the shipped TypeScript: 0 mismatches. A
3,118-row fixture generated from the TypeScript is committed and checked by
`cargo test`. The TypeScript remains the reference and the app does not use the Rust.

**WASM measurement (2026-12-17, Node/V8 on the desktop).** `calendar-wasm` exposes a
plain C ABI (no wasm-bindgen): 43,841 bytes raw, 19,600 gzip, 17,063 brotli (target
300 KB; the first build was 42,484 bytes). Compile 0.78 ms, instantiate 0.12 ms, one-off lunar table build 10.1 ms. A
42-day batch of lunar + Saka + Hijri took P95 0.013 ms. All 3,848 fixture rows (730
HKO days and the 3,118-row Saka/Hijri fixture) match through the WASM boundary. This
excludes holiday lookup, the worker round trip, real browsers and phones (NOT RUN),
so it is not a like-for-like comparison with the TypeScript figure above.

**Worker and adapter (2026-12-17).** `app/src/wasm/engine.ts` loads the module and checks
`abi_version`; `calendar.worker.ts` hosts it; `calendar-adapter.ts` returns
`status: 'ready'` or `status: 'unavailable'` with a reason (ABI mismatch, fetch/compile
failure, timeout, worker crash), so a caller keeps using the TypeScript domain instead of
showing guessed dates. `npm run wasm:build` writes `app/public/wasm/calendar_wasm.wasm`
(git-ignored); the Workbox glob now includes `.wasm`, adding one precache entry (+42 KiB). In desktop Chrome, after the service worker took
control and the network was switched off, `fetch('./wasm/calendar_wasm.wasm')` returned
200 with 43,841 bytes from the precache.
Measured in desktop Chrome against the Vite dev server (unminified, headless): worker
start including fetch, compile and table build 219 ms; 42-day batch round trip P50 0.5 ms,
P95 1.0 ms, which already includes messaging overhead.

**Solar terms and moon phases experiment (2026-12-17, requirement R07).** The Rust
core gained an `astro` module: all 24 solar terms and four moon phases for 1900-2100 as
Beijing-date civil dates with an `uncertain` flag, using Meeus algorithms and Espenak-Meeus
delta-T. Results match USNO for every year 1900-2100 (moon phases, equinoxes and solstices) and HKO for
five sample years, as recorded in the PRD and TESTING; lunar parity with the HKO tables is unchanged (3848 fixture rows, 0 mismatches). The
WASM module grew from 43,841 to 46,176 bytes (20,777 gzip) because of the extra phase terms;
`astro_day(jdn)` was introduced in ABI 2 (60,614 bytes) and is shown in the day detail through the worker adapter. [ABI 3](TONG-SHENG-INTERFACES.md#abi-migration-and-worker-transport) preserves its packing, adds internal D60 lookup and defers lunar table construction to the first month request. [ABI 4](TONG-SHENG-INTERFACES.md#abi-4-research-record) adds internal A2–A4 research via bounded numeric reads. [ABI 5](TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record) adds internal A5 daily-deity reads while keeping the 26-field ABI 4 record. Older modules retain their existing capabilities. Build locally with `npm run wasm:build`. Delta-T values after 2005 are
predictions, so far-future results carry more time error than the 3-minute margin assumes.

**Phone measurement (2026-12-17, Android001 Sony SOG02, Android 12, aarch64; Node v26.15
in Termux, so a CPU proxy, NOT a browser or installed PWA).** The same module (SHA-256
checked) and spot checks passed on the phone. Compile 5.6 ms, instantiate 0.5 ms, one-off
lunar table build 90.5 ms with the first build (desktop 13.5 ms). That build was then
trimmed: astronomy is computed once and shared by the five sensitivity passes, and a
quadratic scan became a binary search. Desktop one-off build, 30 fresh instances: P50
6.40 ms to 1.24 ms (about 5 times faster) with identical `cargo test` results; the phone
was NOT re-measured, so its figure is expected, not shown, to fall proportionally. A 42-day WASM batch (lunar + Saka + Hijri) took P95 0.064 ms
(desktop 0.014 ms); the shipped TypeScript Saka + Hijri alone for 42 days took P95 3.4 ms
(desktop 0.40 ms), without lunar or holidays. So on a phone the Rust path computes these
calendars about 50 times faster, mostly because the TypeScript allocates `Date` objects
per day. That could be reduced in TypeScript, and both paths are far below the 10 ms
budget, so speed alone is a weak reason to switch; the worker round trip on the phone is below.

**Phone browser measurement (2026-12-17, same phone, Chrome 159 for Android, production
build with the real service worker, over a temporary HTTPS tunnel, online).** A temporary
lab page (not committed) created the worker and adapter and ran 300 month requests of 42
days: adapter startup 70.3 ms, round trip P50 2.1 ms, P95 3.3 ms, max 8.6 ms (desktop
Chrome: P95 1.0 ms). The checks 2027-02-06 = lunar 1/1 and Saka 1948-11-17, and
2028-06-23 = leap month 5, all passed in the browser. A first run reported `fetch-failed`
because the lab page passed a relative URL that the worker resolved under `/assets/`;
the adapter correctly returned `unavailable` instead of dates. Any future wiring must pass
an absolute URL. The same session also exercised the real update flow on the phone: the
old worker showed the new-version prompt and `Update now` activated the new one. NOT
RUN: offline reload of the worker on the phone, installed-PWA mode, Safari/iPhone.

**Earlier pre-integration snapshot, not current production status.** The [P0 worker baseline](TONG-SHENG-P0.md) used ABI 2 for astronomy. The following results predate that integration. PASS: `npm run check:app` (101 tests; the real-module tests skip
when the wasm file is absent), 20 Chrome journeys and `npm run test:pwa`. NOT RUN: the
worker itself running offline (the adapter is not in the production bundle yet), any
browser on the phone (no route from the phone to this PC, and publishing a preview was
not authorized), an N-to-N+1 update proving JS
and `.wasm` never mix (expected, not shown: both are revisioned in one precache
manifest), Safari/Android/iPhone, and a production binding with typed errors and
versioning (`abi_version` is a placeholder).

**Historical proposal gate.** Leave Planner, a page-turn view and MY/SG comparison
were future candidates at the time of this experiment. For the current local UI
scope, see the [feature map](FEATURE-MAP.md). The tear-off steps between civil days;
its [Tong Sheng](TONG-SHENG.md) panel derives a day name synchronously from that date, not the worker, lunar pack or event repository. [useAlmanac](../app/src/wasm/use-almanac.ts) adds unreviewed A2–A5 results. It shares the one worker that `useEngine` in [use-astro.ts](../app/src/wasm/use-astro.ts) owns. Only the optional `showTongSheng` preference is persisted. No substitute-holiday rules or leave entitlement calculator are added.

## Option D: proposed Tong Sheng isolation

The [proposed Rust, WASM and worker interfaces](TONG-SHENG-INTERFACES.md)
keep two paths separate. General date lookups (A–C) use the calendar worker and
accept no birth data or profile ID. Personal calculations (D1–D4) start only on
request, in a separate short-lived worker. Sharing Rust arithmetic does not require
sharing worker state. Neither path may write advice to the regional event repository.

In the [research previews](PERSONAL-CHARTS-ARCHITECTURE.md), the default is an
in-memory session. Private and mobile builds use an isolated ABI 2 worker for
[date review](CHART-RANGE.md), calculation and [timeline lookups](CHART-TIMELINE.md).
Only explicit saves use the separate [encrypted vault](CHART-VAULT.md). Closing
a session discards pending results. Both surfaces share the [calendar foundation](../app/src/tokens.css).
[Reader palettes](../app/src/personal/chartTokens.css) are scoped to the chart
dialog and its swatches. The [two preferences](MOBILE-CHARTS.md#session-and-language)
persist independently of the vault. Question context lives in the comparison
component and never reaches the calculation worker. The [mobile update policy](MOBILE-CHARTS.md#offline-files-and-updates)
uses an idle signal from the reader and waits for pending writes. The ordinary
build excludes chart views.

## Future decision triggers

- Add PostgreSQL only for an approved server-owned persistence need.
- Reuse the existing Rust/WASM pipeline for the proposed [in-house Tong Sheng engine](TONG-SHENG.md#proposed-in-house-rustwasm-engine). Keep deterministic rules in [calendar-core](../crates/calendar-core/), with a thin [calendar-wasm](../crates/calendar-wasm/) adapter. Measure payload, startup and calculation cost before enabling it. Keep the current TypeScript D60 independent of WASM availability.
- Add a public API only after source authority, availability, license, CORS and
  offline behavior have been investigated; an API response alone is not authority.
- Add architectural decision records when an implementation materially changes
  ownership, external contracts or the proposed offline model.
