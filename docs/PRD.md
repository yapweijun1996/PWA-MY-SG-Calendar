# Product Requirements

Status: active requirements; partial local implementation. Owner: project owner. Updated: 2026-11-12.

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
R01 extension: the red tear-off shows the [D60 v1 daily stem and branch](TONG-SHENG.md), its source, limits and unavailable fields. Fields without a reviewed rule are printed as 待核实 (owner decision, 2026-12-23). Local development may also show unreviewed 吉时, 五行, 纳音, 二十八星宿, 财神, 喜神, 福神, 胎神 and 彭祖百忌 by the [chosen conventions](TONG-SHENG.md#sheet-fields). It works offline and has its own saved visibility setting. Published builds show no traditional almanac advice or auspicious hours. Personal BaZi and fortune readings are not implemented. Do not add them without verified sources and methods. For daily 宜忌, the preferred development path is our own [Rust/WASM Tong Sheng engine](TONG-SHENG.md#proposed-in-house-rustwasm-engine). An annual commercial dataset or external API is not a prerequisite for research or implementation. Release still requires cleared inputs, independent validation and local review.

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
unverified school holidays are outside this layout scope. Almanac advice is not
implemented; its proposed independent engine and release gates are described in
the [Tong Sheng plan](TONG-SHENG-ENGINE-PLAN.md). See the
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

No launch date, performance budget, uptime promise or complete official holiday
dataset is established by this document. Testing owns acceptance evidence;
[development](DEVELOPMENT.md) owns the staged delivery plan.
