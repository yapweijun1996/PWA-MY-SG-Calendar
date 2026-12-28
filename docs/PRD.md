# Product Requirements

Status: active requirements with partial local implementation. Owner: project owner.
R08 includes opt-in native research and example, loopback and mobile previews as of 2026-12-26.

## Problem and outcome

People planning across Malaysia and Singapore need to distinguish local public
holidays from cultural observances while understanding multiple calendar dates.
Success means the selected date, region and data status are clear, and previously
downloaded supported data remains usable offline.

This is a calendar-information product. Personal scheduling, accounts, cloud sync,
notifications, subscriptions and generative AI are not confirmed requirements.
The word "smart" does not by itself authorize an AI service or credential storage.

## Confirmed product direction

The owner's brief establishes the following target requirements. Implementation
status is recorded in TESTING; full launch acceptance remains incomplete.

| ID | Requirement | Observable result |
| --- | --- | --- |
| R01 | Gregorian, Chinese lunar, arithmetic Hijri and Indian national Saka dates | Date detail identifies each visible method and its limits; unsupported methods are explicit. Hijri and Saka visibility is independently saved, initially on; hide Other calendars when neither is enabled |
| R02 | Multicultural festivals | A festival is labelled as an observance unless separately verified as a public holiday |
| R03 | Singapore plus all 13 Malaysian states and 3 federal territories | Country/subdivision selection changes applicability without leaking a prior region's results |
| R04 | Four languages: en, zh-Hans, ms, ta | Locale switching preserves selected date/region and stable event identities |
| R05 | Desktop, Android, iPhone and iPad access | Primary journeys work on the tested browser and installed-device matrix |
| R06 | Offline access to cached calendar/festival information | Warm offline launch works; uncached years/regions show unavailable coverage |
| R07 (proposed, added 2026-12-17 at the owner's request; no implementation or approval of scope yet) | Chinese solar terms (24 jieqi) and moon phases for a selected day | A day shows its solar term or moon phase as a computed astronomical fact with method, time zone (Beijing UTC+8) and supported range; it is never presented as a public holiday, observance or official almanac; outside the verified range it is unavailable, not guessed |

## First milestone: Chinese calendar first

Owner direction: "make chinese calendar first" (2026-11-12). This changes delivery
order, not the long-term R01-R06 product goals.

The engineering baseline targets 2026-01-01 through 2027-12-31, with Gregorian month
navigation, Today, selected-day details and Chinese lunar month/day labels. Use
versioned HKO open-data tables through a deterministic date-only lookup, as specified
in [data sources and methods](DATA-SOURCES.md). HKO source years 2026-2028 are pinned
and normalized; computed Meeus rows cover 2029-2036 after owner adoption on 2026-12-20,
verified against HKO legacy conversion tables. The implemented adapter resolves all
4018 civil dates of 2026-2036 (holiday coverage is still 2026-2027).
The local UI supports month/day navigation, four locales and explicit range limits.

Keep the four-language architecture and eventual platform/offline requirements.
Chinese-first specifies calendar priority, not permission to remove other languages.
R01 extension: the red tear-off shows the [D60 v1 daily stem and branch](TONG-SHENG.md), its source, limits and unavailable fields. By the owner's decision of 2026-12-23 all [sheet fields](TONG-SHENG.md#sheet-fields) are published, 宜, 忌 and 吉时 included, marked as a traditional reference that nobody has reviewed and, for health topics, as not medical advice. It works offline and has its own saved visibility setting. By default the ordinary PWA has no personal BaZi or fortune readings; R09 adds an opt-in BaZi entry. User-facing results require verified sources and methods. For daily 宜忌, the preferred development path is our own [Rust/WASM Tong Sheng engine](TONG-SHENG.md#proposed-in-house-rustwasm-engine). An annual commercial dataset or external API is not a prerequisite for research or implementation. Removing the "not reviewed" note still requires independent validation and local review.

**Selected roadmap: [Option D — full Tong Sheng and optional personal modules](TONG-SHENG-ENGINE-PLAN.md#option-d-roadmap).** Build A through D incrementally in Rust/WASM. The general calendar must remain usable offline without a birth profile. Personal calculation, storage and cultural interpretation are separate opt-ins. Selection sets development scope, not approval of any method or release.

Remaining data milestones add reviewed cultural observances and complete MY/SG
public holidays. The owner selected Indian national Saka and later explicitly
approved arithmetic Hijri estimates because MUIS redistribution permission is
unavailable. This revises the earlier regional-mapping requirement: do not claim
MUIS/JAKIM confirmation, and never derive official holidays from the algorithm.
The first milestone must not claim full R01/R03 coverage. Complete PWA release
acceptance remains required before calling this an installable offline product.

Do not advertise full R01 if only Indian festival labels have been implemented.
A full Indian-calendar date display needs an explicitly selected tradition/method.
The scope difference must remain visible in release notes and acceptance results.

## Primary journeys

- Select Malaysia and Johor, inspect applicable records, then switch to Singapore.
- Select a day, compare calendar labels, and open source/status details for an event.
- Change language without losing the current month, day or region.
- Download supported data online, reopen offline, and identify missing coverage.
- Defer an app update, continue browsing, then deliberately update with visible feedback.

## Malaysia Heritage layouts

The layout chooser offers two complementary experiences alongside the existing
layouts: a red tear-off sheet that selects one civil day at a time, and Kalendar
Kuda, a seven-column Malaysian wall-calendar-style month. Both use the same
selected date, source-backed calendars, and regional coverage as other layouts.
The tear-off shares the saved calendar size setting with month views. Fit screen
prioritizes the civil day and lunar row; the larger scrolling option expands the
page. Secondary information and zoomed content can scroll in either mode.
The illustrations are design references only; race dates, lottery results and
unverified school holidays are outside this layout scope. Almanac advice is
published as not reviewed ([fields](TONG-SHENG.md#sheet-fields)); the proposed
independent engine is described in the [Tong Sheng plan](TONG-SHENG-ENGINE-PLAN.md). See the
[feature map](FEATURE-MAP.md#screen-map-where-each-task-happens) for controls and
preference behavior.

## Decisions needed before related implementation

| Decision | Why it matters | Proposed approach |
| --- | --- | --- |
| First supported year range | Determines source review and fixtures | Chinese and holiday baseline 2026-2027; Saka algorithm 1900-2100 |
| Official source per jurisdiction/year | Determines holiday authority and corrections | MOM SG pack implemented; MY annual/amendment verification incomplete |
| Chinese lunar method | Determines reproducibility | HKO table lookup selected for first milestone; normalize and test before release |
| Hijri methods and libraries | Explicit owner revision, 2026-11-12 | Own `islamic-civil` arithmetic implementation; visibly estimated; official holidays independently verified. Regional official mappings are no longer a requirement for this method |
| Indian calendar tradition and date scope | Explicit owner choice | Indian national Saka selected by owner; arithmetic method, not Tamil religious calendar |
| Initial region, week start and theme | Consequential interaction preferences | Approved v1 light neutral/green, Monday configurable; visible SG initial region, persisted selection |
| Data refresh policy and ownership | Defines when cached information is trustworthy | Project owner accepted maintenance responsibility; see DEVELOPMENT |
| License and translation review | Determines redistribution and language quality | Owner selected MIT; data terms remain separate; independent four-language review pending |

R07 owner decisions, 2026-12-17: supported range 1900-2100; verification reference HKO;
four moon phases (new moon, first quarter, full moon, last quarter); show dates only, no
clock times. R07 is the first requirement that needs astronomical calculation rather than
a table lookup, so it is the intended first user of the experimental Rust engine described
in [architecture](ARCHITECTURE.md). Existing sensitivity analysis flags results within
minutes of midnight as uncertain; R07 must surface that flag instead of hiding it.

Source research for R07, 2026-12-17 (candidates only; none is pinned, licensed for bulk
reuse or reviewed yet):

- Solar terms: the HKO yearly calendar PDFs at
  `https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/<year>.pdf` were retrieved for 1901,
  1950, 2026 and 2100. Their text layer holds only day numbers, two per month, with term names
  drawn as graphics. The 2026 January to March numbers (5, 20, 4, 18, 5, 20) match the known
  dates of Xiaohan, Dahan, Lichun, Yushui, Jingzhe and Chunfen. The English path returned 404.
  Extraction would need a reviewed parser and the page's reuse terms checked, which differ from
  the DATA.GOV.HK terms that cover the annual lunar CSV files.
- Moon phases: the US Naval Observatory phase API
  (`https://aa.usno.navy.mil/api/moon/phases/year?year=<year>`) returned the four phases for
  1900 and 2100, with times in Universal Time. Whole-day dates for this calendar would be taken
  in UTC+8, so a phase close to midnight needs the existing uncertainty flag. The HKO moon-phase
  page states its data comes from the UK HM Nautical Almanac Office and the USNO.

Measured with an experimental Rust implementation (not in the app):

- Moon phases: all 9,945 phases of every year 1900-2100 are within 1.97 minutes of the USNO
  times.
- Equinoxes and solstices (4 of the 24 terms): all 804 for 1900-2100 are within 13.32 minutes
  of the USNO times, inside the 20-minute margin used for the uncertainty flag.
- All 24 terms: only five sample years (1901, 1950, 2000, 2026, 2100) were compared with the
  HKO PDFs; 119 of 120 dates are equal and the one difference (1950-04-21 computed, 20 April
  in HKO) is flagged uncertain.
- All 24 terms, every year: all 4,824 compared with the NASA JPL DE440s ephemeris (via Skyfield,
  `scripts/make-solar-term-reference.py`); worst difference 14.65 minutes, none over 20. The
  15 dates that differ from JPL are all flagged uncertain (133 flagged in total). JPL is an
  independent ephemeris, not the HKO calendar; a full-range HKO comparison was not done.
- UI (2026-12-17): the day detail shows the solar term and moon phase of the selected date,
  computed by the Rust engine in a worker, labelled as computed and not a holiday, with the
  uncertainty note. If the engine cannot load the section says it is unavailable; there is no
  TypeScript fallback.

A first full-range run exposed a defect in the new code (phases near the end of December were
missing because the search window was too short); it was fixed and the checks rerun.

Reuse terms, checked 2026-12-17: the USNO API documentation states no usage restriction and
only encourages an optional user ID, and its output is a U.S. government work; the full-range
USNO files were fetched once at about five requests a second. For HKO, the site notice says
materials may be used for non-commercial purposes under a separate "Conditions of the Use of
Materials" page, which could not be located or read, and that commercial use needs prior
written authorisation. So HKO bulk download of all 200 yearly PDFs was not done, only the five
sample years are stored, and nothing HKO-specific should be redistributed or used commercially
until those conditions are read.

Still open: read the HKO conditions, decide whether the HKO PDFs are an acceptable
machine-read reference (or only a spot-check reference for a computed result), and compare
all 24 terms for every year if that is allowed, or find another independent source for the
20 terms the USNO seasons API does not list. R07 may be verified only for years a reviewed
source covers; other years stay unavailable rather than computed-and-unchecked.

## R09 BaZi in the ordinary calendar

Owner decision, 2026-12-28: bring BaZi into the calendar app first, then release
it on the Pomelo application host.

- Off by default. Only a build made with `CALENDAR_BAZI=1` shows the entry, at
  the top of the Almanac panel.
- BaZi only. The complete chart, depth notes and Da Yun stay one tap away.
  Zi Wei, report export and the older profile store stay out.
- The entry opens one [reading](BAZI-LIFE.md) in Chinese, English and Malay: a
  life timeline, a personal page, two people, and questions that become cards.
  Results come first and reasons open on request. Nothing is sold.
- Birth details are saved only in this browser. "Clear all" removes them.
- Every page says that the reading is for reference and entertainment. Health
  names habits only, never an illness, a year or an age.
- Browser agents can call the same calculations as tools.
- Calculation runs on a loopback host and on the single HTTPS origin named by
  `VITE_BAZI_ORIGIN` at build time, for example the Pomelo application host.

## R08 Personal charts

**Local prototype, 2026-12-27.** The opt-in [chart preview](DEVELOPMENT.md)
calculates BaZi (八字) and Zi Wei Dou Shu (紫微斗数) for six fixed examples.
The example tunnel remains restricted to fixed cases. A separate loopback build and
an origin-bound mobile PWA accept local birth details for research. All three
variants offer optional chart details and an on-device [report](CHART-REPORT.md).
The private and mobile variants also have a [two-person view](PAIR-CHARTS.md)
with optional cultural reading, Zi Wei, date comparison and a separate report.
The ordinary calendar has no chart entry unless built with the R09 switch. Production release remains open.
This section extends [Option D](TONG-SHENG-ENGINE-PLAN.md#option-d-roadmap)
with a second chart. It does not change the daily almanac's rules, settle a
school of interpretation or authorize release. The [technical design](PERSONAL-CHARTS-ARCHITECTURE.md),
[work packages](PERSONAL-CHARTS-PLAN.md) and [visual anchors](../design/personal-charts/README.md)
support this requirement. Where an illustration conflicts with a rule, use the reviewed rule.

### User outcome and sequence

A calendar reader can explore both traditions with one set of local birth
details, inspect how a result was obtained, and finish without leaving a profile.
A reader who lacks a birth time learns exactly which parts remain knowable.
A reader who never opens charts sees the same calendar, holidays and daily advice.

1. **Prototype.** The first local milestone uses labelled synthetic examples
   only, including an unknown time and a disputed boundary. The ordinary build
   has no personal entry. Do not accept real birth details in the demonstration.
2. **Private experiment.** Enter local birth details on this device or
   switch to examples. Start with an empty form. Confirm one of 17 MY/SG city
   locations, date and time precision, then request each calculation. Civil
   time is the default. Optional [solar time](PRIVATE-CLOCK.md) applies only
   to BaZi day and hour. The preview offers [Da Yun and an optional Ten Gods
   glossary](DAYUN.md) and [Zi Wei layers](ZIWEI-LAYERS.md). These research
   methods still require independent review. The default session is ephemeral and offers no predictions.
3. **Mobile and reports.** Enter or filter the year, select month and day, or use the system date
   picker. Reject invalid dates and clear a day that stops existing. Offer
   offline installation guidance. Keep [BaZi depth](BAZI-DEPTH.md) and
   [palace relationships](ZIWEI-DEPTH.md) on demand. Share the same controls,
   states and theme roles across charts and the report. Require confirmation
   before sending a report with optional details to the browser print dialog.
   A PDF saved outside the app survives session cleanup.
4. **Preview extensions.** Support [Gregorian and lunar entry](CHART-RANGE.md),
   including an explicit leap-month flag. Use the calendar theme and shared
   controls in both chart tabs. Offer [year, month and day navigation](CHART-TIMELINE.md)
   and a separate [encrypted profile vault](CHART-VAULT.md) on this device.
5. **Base release candidate.** Once methods, sources, privacy and scope pass
   review, offer a secondary Personal charts entry inside Almanac. Start empty,
   with a separate Try an example action. Review local details before Calculate.
   Make both result tabs visible even when one explains a missing prerequisite.
6. **Release extensions.** Add only independently verified layers. Never require a
   profile, forecasts or a network session to use the calendar.

### Acceptance by capability

| ID | Proposed scope | Observable acceptance |
| --- | --- | --- |
| R08.1 | Input and review | Select birthplace from a reviewed offline MY/SG list, Gregorian or lunar birth date and known local hour/minute or explicitly unknown. Show resolved locality and zone. Reject bad dates, unsupported localities and unresolved times next to the input. Never default to today's selected date, the device zone, a name, sex or noon. |
| R08.2 | Time and calendars | Accept civil dates from 1900-01-01 through 2100-12-31 inclusive. Flag uncertain lunar conversions and skipped or repeated wall times. Resolve peninsular Malaysia, East Malaysia and Singapore separately. Retain local date, uncertainty interval, leap-month identity and method versions. Distinguish solar-year boundaries from lunar-year changes. Surface unsupported inputs before calculation where known. |
| R08.3 | BaZi | Compare year, month, day and hour in that order. Each shows stem and branch together or a reason. Identify the day master only with a valid day stem. Reveal the relevant transition and rule on demand. With incomplete time, retain only invariant fields and never report a complete balance. |
| R08.4 | Zi Wei Dou Shu | Show the twelve palaces, life and body markers, five-element bureau and fourteen principal stars for a supported complete example. Link every placement to its method and dependencies. Distinguish a verified palace with no principal star from missing data. An unresolved hour, intercalation rule or input required by the method prevents rendering a speculative chart. |
| R08.5 | Exploration | Select a palace or pillar and inspect its values, calculation basis and uncertainties. Provide the same facts through a linear alternative. Preserve each selection across tab and locale changes. Editing invalidates old results. End returns to the original calendar context. |
| R08.6 | Private offline session | Explain scope before input. Calculate only on explicit request. Keep active details and results in memory in this tab. Only an explicit save writes a named, encrypted birth record. No account, telemetry, automatic sharing, URL state or upload. End, navigation away and reload discard the session. Keep explicitly saved profiles and report text until explicit deletion or loss of site storage. A missing public asset disables only the affected feature. |
| R08.7 | Later layers | Gate derived facts, cycles and interpretation separately as described below. Calculation never opts someone into storage or interpretation. No personal result changes general 宜忌 or holiday status. |
| R08.8 | Evidence | Require independently worked examples, boundary tests, documented source rights, four-language review, offline isolation and accessibility evidence for the claimed scope. Record the tested method, coverage and omissions. An unreviewed, conflicting or withdrawn result stays unavailable. |
| R08.9 | Timeline | Step the selected date by year, month or day. Link available results to the corresponding pillar or palace. Explain missing periods and keep the birth details unchanged. |
| R08.10 | Local profiles | In private builds only, save up to 25 named records on demand. Require a passphrase. Revalidate loaded records, reject a wrong passphrase, lock on hide and confirm each deletion. Explain origin and recovery limits. |
| R08.11 | [Two-person BaZi](PAIR-CHARTS.md) | On private builds allow consenting users to review two independent entries or load saved records, then explicitly compare them. Show the day pillars, every cross-pillar link and uncertainty. Preserve simultaneous links, apply the same rule to both sides and give no predictive score. Keep real input while switching chart tabs in one open session. Drop results and optional answers on leaving the comparison. Clear the pair on request and all working data at End. |
| R08.12 | [Paired detail and report](PAIR-CHARTS.md#optional-views) | Offer a separate cultural reading, an explicit two-chart Zi Wei calculation, independent decade directions and a selectable Gregorian date. Retain uncertainty per person. Explain date links without prescribing a wedding date. Show a local preview with birth details off by default. Confirm printing and clear report state on close. |
| R08.13 | [Paired dashboard and date](PAIR-CHARTS.md#shared-date-and-dashboard) | Trace visible and hidden stem counts to each person's known pillars. Browse all available civil days by year and month. Map the selected date to a lunar year, allow a separate manual override and show both annual Spouse placements or individual gaps. Include a static counted chart and opt-in annual evidence in the private print view. |
| R08.14 | [Everyday prompts and ten lunar years](PAIR-CHARTS.md#everyday-prompts-and-ten-lunar-years) | Give the couple a plain-language exercise and four practical topics. Compare ten annual Spouse placements with per-side uncertainty. Inspect a year without shifting the range or changing the civil date. Allow an illustrated cover and independent report sections in four languages. Keep birth details opt-in. |
| R08.15 | [Strengths and friction](PAIR-CHARTS.md#strengths-and-friction) | Let both people choose how they respond to a changed plan. Explain complementary or shared strengths, a potential misunderstanding and words to try. Label chart examples separately from actual answers. Print only on request. |
| R08.16 | [Couple journal](PAIR-CHARTS.md#optional-views) | Collect two optional emotional needs, give practical exercises on chores, spending and optional parenting, and compare up to three unranked civil wedding dates independently of the detail date. Read selected chapters by contents or in sequence. Offer separately confirmed local EPUB and PDF exports in four languages. |
| R08.17 | [Chart home](MOBILE-CHARTS.md#chart-home) and plain-language reports | Offer three routes and resume an active session. Distinguish [answers from examples](PAIR-OVERVIEW.md), explain the two [Spouse palaces](PAIR-SPOUSE.md) and show [work, money and life stages](PERSONAL-PATH.md) with missing inputs explicit. Keep each new report section optional. |
| R08.18 | [Paired life and work](PAIR-CHARTS.md#optional-views) and [library](CHART-VAULT.md) | Include three optional relationship scenarios and a selectable ten-year work and relationship comparison. Allow encrypted favorites, partner flags and up to ten consented text snapshots. Give long PDFs a linked directory and illustrated EPUBs a portrait jacket. |
| R08.19 | [Household plans](PAIR-FINANCE.md), [personal calendar](CHART-TIMELINE.md), [wedding search](PAIR-WEDDINGS.md) and [portable vault](CHART-VAULT.md) | Explain three shared spending situations in plain language. Link a civil month grid to personal year, month and day readings. Filter candidates by both families’ availability and compare up to three dates. Support a fixed HTTPS preview, local encrypted export, preview before recovery and duplicate-safe merging. |
| R08.20 | [Joint reading](CHART-REPORT.md#bazi-and-zi-wei-together-in-everyday-life), [three-theme chart](PAIR-TRENDS.md), [ceremony comparison](PAIR-WEDDINGS.md) and [mobile reading](MOBILE-CHARTS.md) | Offer one-action calculation with known time. Explain each resolved pillar and matching palace in everyday language. Let readers choose year and theme across a decade. Compare the same optional ceremony time and up to four voluntary zodiac signs for each candidate. Require a separate export choice. Provide mobile jumps, reduced motion, adjustable text size and linked offline chapters. |
| R08.21 | [Four pillars in plain language](CHART-REPORT.md#reading-the-four-pillars) | Check decoded pillar consistency before interpreting. Show the chart before the explanation. Give each partner an individual reading and preserve unknown fields. Keep the individual explanation in the personal printout. |
| R08.22 | [Couple highlights](PAIR-OVERVIEW.md#finding-the-original-pillars) | Show a plain-language day comparison and examples for cooperation and friction. Preserve simultaneous relations and jump to the original cell. Keep browsing choices out of reports. |
| R08.23 | [Closer look and questionnaire](PAIR-CHARTS.md#closer-look-and-questionnaire), [relationship timeline](PAIR-TRENDS.md#relationship-timeline) and [book artwork](CHART-REPORT.md#two-person-report) | Explain affection, household routines and conflict repair using explicit choices. Let two people answer six questions in turn, hide each turn, require both confirmations to reveal and separate opt-in to export. Compare each partner's annual discussion topic to the previous lunar year with explicit gaps. Match the chosen artwork across preview, paper and EPUB. |
| R08.24 | [Letters, family and monthly calendar](PAIR-CHARTS.md#letters-family-and-monthly-calendar) and [interactive chart](PAIR-CHARTS.md#shared-date-and-dashboard) | Give each partner an independent plain-language letter and four family situations without inferring family status. Allow date browsing before an explicit handoff to wedding comparison. Offer a dedicated entry and let both pillar selectors share the same sixteen comparisons as the table. Export letters separately and keep household answers behind questionnaire consent. |
| R08.25 | [Couple workbook rehearsal](ORDER-REHEARSAL.md), [interpretation review](PAIR-INTERPRETATION-REVIEW.md) and [technical comparisons](CHART-CROSS-CHECKS.md) | Keep the free report usable. Explain consent, missing evidence and deletion. Only a separate loopback build may simulate a one-time purchase of an extra exercise chapter. Require a verified test record before delivery. Exercise code recovery, download failure, refund, expiry and rollback without collecting birth data. No live charges or commercial sign-off. |
| R08.26 | [Free mobile reliability](MOBILE-CHARTS.md#offline-files-and-updates) and [explanations](CHART-REPORT.md#reading-the-chinese-reports) | Show the evidence before everyday examples. Keep opposite and empty palaces distinct. Distinguish day stems, day branches and unrelated comparisons. Offer all three routes on short landscape screens. Check the active offline files, offer repair and protect open sessions during a user-controlled update. Verify the free build independently of the order lab. |
| R08.27 | [Chart-specific readings](CHART-REPORT.md) and [couple evidence](PAIR-READING.md) | Explain individual placements and interactions in professional, everyday language. Separate the day comparison from additional links, preserve counterevidence and unknowns, keep optional responses independent and retain the same interpretation in chosen exports. Mobile shortcuts must disclose the current section, selected person or palace and support returning to the source. |
| R08.28 | [First-time reading](CHART-READING-REVIEW.md#first-time-reader-audit), [language](MOBILE-CHARTS.md#session-and-language) and [local reuse](CHART-VAULT.md#two-profiles-in-one-unlock) | Present the practical point first. Explain the observed inputs, calculation, reading conventions, and limits using relevant examples. Teach terms from the selected pillars and palace. Keep the birth year editable and filterable. Preserve real drafts within a dialog. Require explicit saving and one unlock to reuse two profiles. Restore the chosen reader language automatically. Keep personal records locked. |
| R08.29 | [Comparison context](PAIR-CHARTS.md#shared-date-and-dashboard), [appearance](CHART-VISUALS.md#reader-appearance) and [mobile updates](MOBILE-CHARTS.md#offline-files-and-updates) | Default to simple language without assuming a relationship. Changing the purpose or examining the source must preserve the computed data. Persist explicit reader appearance independently of the calendar and vault. Allow deferral and activate waiting mobile builds only when safe. |
| R08.30 | [Guided comparison](PAIR-CHARTS.md#reader-and-pair-board) and [optional local question](PAIR-CHARTS.md#optional-local-question) | Offer a plain-language reading by default and two comparable prompts on the board. Show exactly which signs support a finding. Follow the current selection, omit unverified claims and allow manual navigation with reduced motion. Ordinary readings work offline without a key. Isolate optional voice replies from offline builds, preview the excerpt and send only on explicit action. |

### What goes on each chart

**BaZi.** The first view answers which pillars are known. A second layer can
explain the visible stems, the day master, 五行 and 十神, then 藏干, 纳音 and
十二长生 under separate rules. A count of visible elements must state its
denominator. Hidden stems and weighting need their own conventions. Never
turn counts into an unexplained strength percentage or a recommendation.
The [seasonal preview](BAZI-STRENGTH.md) shows five relationships to the
month, visible stems, roots and conditional balancing candidates. Compare
any two of eight Da Yun steps after choosing a direction. Suppress the
comparison if the underlying chart is incomplete.

**Zi Wei.** Use the palace as the unit of exploration. Its detail names the
branch, life/body markers, principal stars and derivation. Selecting a star
reveals its placement rule. For a complete chart each of the twelve palace
identities and fourteen principal star identities occurs once. Multiple stars
can share a palace. A body marker may share a palace with the life marker.
The [flight inspector](ZIWEI-DEPTH.md) links each resolved change to its
source and target. Keep the directed path when moving to its other end.
Distinguish incoming, outgoing and self paths. Unresolved targets carry a
reason and no invented link. The daily twenty-eight mansions and astronomical
positions are separate features.

**Progression after the base charts.** Prioritize the following layers within
R08.7. Each requires an explicit method and evidence before production use.

| Priority | Capability | Decision before entry |
| --- | --- | --- |
| P1 | BaZi relationships and Zi Wei secondary stars, 四化, 庙旺利陷 and 三方四正 | Approve mappings, school, version and test cases independently. Keep the base chart unchanged when an overlay is hidden. |
| P1 | 大运, 流年, 大限 and 小限 | Agree on direction, age system, start, transitions and supported target years. Ask only for extra inputs required by the selected rule. Keep natal and selected-year layers clearly labelled. |
| P1 | Optional cultural reading | Separate explicit action with reviewed explanations, provenance and limits. Link each statement to verified facts. No guaranteed outcomes or medical or financial direction. Unsupported or contradictory claims stay hidden. |
| P2 | Two-person comparison and personal date selection | Separate scope and consent review. Do not request a second person's data or rank unknown dates in this release. |

### Critical journeys

| Situation | Expected result |
| --- | --- |
| Known example, both methods verified | Enter once, inspect a palace, switch to the day pillar, return to the same palace, end. The original region and selected calendar date remain intact. |
| Unknown time on a day containing Li Chun | Omit the hour. Withhold year and month if their boundaries intersect the possible interval. Explain the Zi Wei hour requirement. Offer Edit without losing the date. |
| Ordinary and leap months with the same number | Show the leap flag in the method detail. Without a reviewed convention withhold Zi Wei, while independently supported BaZi fields remain available. |
| Edit during calculation or switch from an example | Invalidate the old request and clear prior results immediately. Never prefill the personal form from the sample. A delayed response cannot repopulate the view. |
| Offline, interrupted or updating | Use only a coherent local method bundle. Explain missing resources and offer retry or return. A waiting update may be deferred. Warn that updating ends the private session and never serialize it to restore later. |

Success for the prototype requires walking each applicable journey with synthetic
cases and recording every unresolved method. A working example does not establish
the entire proposed date range. See the [acceptance plan](PERSONAL-CHARTS-PLAN.md#acceptance-evidence).

## Delivery limits

No launch date, performance budget, uptime promise or complete official holiday
dataset is established by this document. Testing owns acceptance evidence;
[development](DEVELOPMENT.md) owns the staged delivery plan.
