# Calendar-first refinement — local review

The starting point is the running, uncommitted three-pane workspace on top of `b2c4e86`, not the older two-column build in Git. The comparison uses the same real SG/Johor packs and a browser clock fixed to 17 February 2026 at 12:00 UTC+8. This deliberately combines today, selection, two separately sourced public holiday records and a computed new moon.

| CSS viewport | Before | After |
| --- | --- | --- |
| 1440 × 900 | [Desktop](before-1440.png) | [Desktop](after-1440.png) |
| 768 × 1024 | [Tablet](before-768.png) | [Tablet](after-768.png) |
| 390 × 844 | [Phone](before-390.png) | [Phone](after-390.png) |

Dark theme: [desktop](dark-1440.png), [tablet](dark-768.png), [phone](dark-390.png). All eight responsive previews: [light matrix](light-matrix.png) and [dark matrix](dark-matrix.png), ordered 360, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels. The matrices are contact sheets of actual development browser captures, not mockups.

## Diagnosis and changes

- The previous 220px rail and fixed inspector left only about 490px for the calendar at 1024px. Navigation now starts compact at narrow desktop sizes, remains manually adjustable and exposes labeled tools. A tablet can hide its navigation and open the day as a drawer. Phone navigation respects the safe area. There is still one selected date, one viewed anchor and one active view.
- The old badges used line clamps and overlaid the count on the last line. Text now wraps inside the cell with the count in normal flow. Two markers are shown before the remainder. The accessible name includes every enabled event and status. Narrow cells use shapes; all records remain available in the day view. The grid retains the existing five-week minimum, including a 28-day February starting on the first weekday.
- Dates, local holiday names, jurisdiction, Saka, estimated Hijri, and astronomy now precede source metadata. A partial or unverified year is never a verified empty day. The full limitation, verification date, attribution, source URL and observed linkage are available without hover. English no longer shows untranslated Chinese cycle characters. The regional display name is independent of the stored ID.
- Formatting previously constructed a new `Intl.DateTimeFormat` for every cell on every selection. The display module reuses only the finite UI option sets across the four locales, with UTC civil formatting. The calendar adapters, source files, WASM, worker, region filtering, leave rules and IndexedDB interfaces are unchanged from the starting workspace.

## File inventory for this refinement

- Composition and controls: `app/src/App.tsx`, `app/src/Icons.tsx`, `app/src/Planner.tsx`.
- Calendar cells, disclosures and typed states: `app/src/CalendarGrid.tsx`, `app/src/RegionalDetails.tsx`, `app/src/AstronomyDetails.tsx`.
- Design system: `app/src/tokens.css`, `app/src/styles.css`.
- Presentation and terminology: `app/src/messages/{presentation,workspace,catalogs,events,solar-terms}.ts`.
- Tests: `app/src/messages/{presentation,solar-terms}.test.ts`, `app/e2e/{calendar-first,workspace,foundation}.spec.ts`, `scripts/test-pwa.mjs`. Existing assertions were updated to exercise the disclosure controls and the new user-facing names instead of requiring visible IDs or permanently expanded metadata.
- Documentation and evidence: `docs/{UI-STANDARD,FEATURE-MAP,TESTING}.md`, `design/calendar-first/`.

## Measurement protocol

Run `node design/calendar-first/measure.mjs before <baseline-preview-url>` before editing, and `node design/calendar-first/measure.mjs after <candidate-preview-url>` against the production preview. Both runs use the same headless Chrome, desktop dimensions, fixed date and regions. Six warm-up selections precede 24 alternating same-month selections. `layout` is elapsed milliseconds from the synthetic click through a forced table layout after a microtask. `frame` measures to the next animation frame, not input latency on real hardware. `formatters` counts Intl formatter constructions; `astro` counts astronomy worker requests per selection. Samples: [baseline](before.json), [candidate](after.json). Wall-clock results are subject to host contention. This is not a cold-start, battery or low-end device benchmark.

The reference distribution was saved before edits and served separately. In the paired local run on Chrome 159.0.8154.60, the original and candidate rendered 552 and 537 DOM nodes. Median formatter construction fell from 62 to 1 per date selection, with zero new astronomy requests in both. Median forced-layout time was 10 → 5ms (p95: 13 → 7ms); the next-frame median stayed at 16ms (p95: 16 → 18ms). The machine was under heavy unrelated CPU load. The small frame-tail difference is not evidence of a speedup, nor is this short sample sufficient to rule out a device-specific regression.

## Acceptance matrix

Scope: the local preview in desktop Chrome, including emulated touch. See the [regression log](regression.txt), [PWA evidence](pwa.json) and [browser checks](../../app/e2e/calendar-first.spec.ts). The browser checks use the project's Playwright configuration with a temporary port override for the existing development and preview servers (5192 and 5193); the default port was already in use.

| Criterion | Status | Evidence |
| --- | --- | --- |
| AC-01 Layout | PASS | The week grid widens after each panel toggle, with date and view retained. The matrices show both automatic rail sizes. |
| AC-02 Calendar grid | PASS | Seven aligned columns and 44px date targets measured at the eight viewport pairs. February 2027 uses five rows under the established minimum; March 2026 uses six. |
| AC-03 Date selection | PASS | February 17 combines current, selected and holiday states. Keyboard focus remains distinct; crossing December 31 selects January 1 only after Enter. |
| AC-04 Events | PASS | Three records on the comparison date show two markers and a remainder, with all descriptions accessible. Long Negeri Sembilan names checked in four languages. |
| AC-05 Navigation | PASS | Previous, next, Today, annual drilldown, week, day, almanac, planning and touch swipe journeys. No prior browser-history router to preserve. |
| AC-06 Layers | PASS | Holiday, festival, lunar and sky markers toggle off and on. Day records remain discoverable; display layers remain session-only. |
| AC-07 Region | PASS | Separate SG/Johor results, Kedah amendment, Sabah/Sarawak filtering, planner and reload. No displayed MY subdivision keys in tested pages. |
| AC-08 Inspector | PASS | Verified, incomplete and unknown states, publisher links, dates, active pack migration, computed systems and uncertainty. |
| AC-09 Localization | PASS | All four locales switch in place. Each has 17 distinct region names and proper labels for the current holiday pack. Chinese New Year and leap-month labels tested. |
| AC-10 Responsive | PASS | 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 tested in both themes and all four locales. See contact sheets. |
| AC-11 Themes | PASS | Both screenshot matrices, contrast checks and persisted dark theme on offline restart. |
| AC-12 Accessibility | PASS | Scoped keyboard, focus return, touch, reduced motion, semantic names, non-color shapes and axe WCAG A/AA tag checks including both themes at 390/1024/1440. Not full manual conformance. |
| AC-13 Accuracy | PASS | Rust reference suite, TypeScript calendars, HKO fixtures, timezone invariance, holiday independence and source-scope checks. No change to calculation or data inputs. |
| AC-14 Regression and performance | PASS | Successful production build, validated packs, browser and PWA suites, no console or page errors in the responsive journeys. See measurement protocol and limitations above. |

Minimum checked token ratios across surface, adjacent, mint, weekend and page backgrounds: 4.80:1 for the light text palette and 5.65:1 for the dark text palette. White on the primary today circle: 5.02:1. Category shapes, control border and focus colors: at least 3.48:1 in light mode and 4.47:1 in dark mode. These calculations use WCAG relative luminance; they are not a pixel audit of every hover state or browser-native control.

## Limits

Local Chrome automation is not independent linguistic review, WCAG certification, a physical mobile installation or assistive-technology acceptance. Where no reviewed Malay or Tamil solar-term equivalent exists, a romanized proper name is retained. HKO lunar coverage is 2026–2028; official pack years are 2026–2027. Malaysian amendments and festivals remain incomplete. Astronomical results remain dates with midnight uncertainty, not new time predictions. No history router, personal events, new dependencies or release actions were introduced.
