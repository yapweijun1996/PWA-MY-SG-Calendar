# Calendar feature map

**Preview scope:** Pick a day, compare its calendar dates, and check what applies in Singapore or a Malaysian state or federal territory. The app answers two separate questions: *What date is this in another calendar?* and *Is this a public holiday here?* Only sourced holiday records answer the second question.

## Screen map: where each task happens

| Surface, in reading order | User action | What changes |
| --- | --- | --- |
| Sidebar or compact header | Switch theme or language (English, Simplified Chinese, Malay and Tamil) | Language changes labels and date formatting, not the selected day, region or event identity. Online status alone does not mean a pack is cached. |
| Region and month toolbar | Choose one of 17 regions; browse previous/next month; select Today | Region changes holiday applicability. Paging changes the **visible month**, not the **selected day**. Today selects the current regional civil date. |
| Calendar grid | Browse a week, five/six week month, or annual month picker. Swipe the month/week grid to page. | Arrow keys move focus; Enter or Space selects. A ring marks selection; a filled circle marks today. Layers affect grid labels and markers, not the underlying day record. |
| Compare SG / MY | Choose a Malaysian subdivision alongside Singapore | Both scopes use independent applicability queries; merging their leave schedules would misrepresent local rules. |
| Holidays and long weekends | Check upcoming records or open a proposed break in the calendar | The [planner](../app/src/domain/planning.ts) uses verified holidays and the chosen Fri–Sat or Sat–Sun weekend. It lists breaks of at least three days with zero or one bridging leave day, not a global leave-budget optimizer. No employer schedule or substitute date is inferred. |
| Astronomy / Almanac | Browse the visible month's terms and phases | Worker results are UTC+8 dates, not times or holiday evidence. ±1 marks midnight uncertainty. |
| Selected-day panel | Read the full date, lunar month/day, source, supported range and pack version when available | The panel follows the selection, not keyboard focus. If lunar data is missing or outside its range, the Gregorian date stays usable. |
| Regional details | Read labeled public holidays and observances, Saka, estimated Hijri, and computed astronomy | Calendar conversions depend on the date; events depend on **date and region**. Expand a partial coverage notice for its limitations and Source & coverage for publishers, verification dates, links and methods. |
| Data and app controls | Refresh calendar data, check for a new app version, or defer an offered update | Refresh replaces validated data packs. An app update activates a new worker and reloads the accepting tab. These are separate actions. |
| Settings dialog (navigation) | Choose Monday/Sunday week start or jump to a known date | Week start rearranges the grid without changing the selected date. A valid date jump changes both selection and visible month. |

**Layout:** Above 960 CSS pixels, the calendar sits between collapsible navigation and day details. At 960 pixels and below, a compact header and bottom navigation frame the calendar, selected day and upcoming holiday. Tap the day summary for a drawer (641–960px) or bottom sheet (up to 640px). Tablet navigation can be collapsed. The toolbar Layout button opens a switcher backed by one registry ([layouts.ts](../app/src/layouts.ts)). Implemented: Classic; Focus (icon rail, details hidden until reopened); Compact (icon rail and a denser grid with dot markers); Comparison (Month shows one grid per jurisdiction side by side, stacked on narrow columns; Week keeps one merged grid); Planner (long weekends beside the grid, Month only); Cultural (Month with Hijri and Saka alongside Chinese lunar); and Malaysia Heritage. A view a layout cannot show falls back without losing the selected date. The layout and style persist in preferences; the earlier `full` value migrates to Classic and unknown values are dropped. The header buttons remain temporary overrides. Localized region names are presentation only; the ISO subdivision keys stay unchanged. See [screen composition](../app/src/App.tsx) and [regional details](../app/src/RegionalDetails.tsx).

**Calendar visibility (R01):** Settings saves Hijri and Saka independently on this device. Both default to on, including for older preferences without these fields. Day details (including Red tear-off) and Cultural cells show the enabled conversions. Kalendar Kuda cells and their key support Hijri only. Hidden conversions also lose their cell announcements and method/source notes. With both off, Other calendars disappears; astronomy, Chinese lunar data, holidays and observances are unaffected.

**Tong Sheng:** The red tear-off has a [daily stem and branch](TONG-SHENG.md) with source disclosure. It lists 19 almanac fields; those without a reviewed rule show 待核实. See [sheet fields](TONG-SHENG.md#sheet-fields). Hide it in Settings (default on).

**Not implemented:** Traditional almanac guidance, personal BaZi and fortune readings have no verified sources and methods here. The Almanac view only lists computed astronomy. The [Option D roadmap](TONG-SHENG-ENGINE-PLAN.md#delivery-sequence) separates planned general tear-off fields (A–C) from optional, local-only personal features (D1–D4).

**Malaysia Heritage** is available under **Layout → Malaysia Heritage → Heritage style**:

- **Classic Red, Blue and Yellow** retain their month grids and year pickers.
- **Kalendar Kuda** retains its saved style ID and year picker. Its month is a ruled wall-calendar poster with large dates, Chinese lunar labels when available (the lunar layer controls labels), an arithmetic Hijri key when enabled and regional event markers. At narrow widths, select a marked date to read the full event names and statuses. The horse in the masthead is decorative and does not denote race days. Week start, keyboard focus, month paging and selection use the shared grid; paging does not select a new date.
- **Red tear-off calendar** opens on the selected date, not a month browsed without selecting a day. It uses a single paper sheet with Previous day, Next day and Today; these **select** a civil date. The arrows beside the month move the selected date by a month and the month name opens the date picker (below 360px only the name is shown). The sheet prints Chinese with the chosen language beside it (English beside Chinese), then lunar information, the almanac block, regional events with the next holiday, other calendars, the nearest solar term and moon phase, and source and coverage details. The Tamil calendar row shows 待核实 in published builds; local development shows the [Vakya and modern dates](TAMIL-CALENDAR.md), on one line when they agree, and the [tithi and nakshatra](TITHI-NAKSHATRA.md) at sunrise by both methods. The date controls stop at the app’s 1900–2100 civil bounds; data coverage is narrower. No grid or period selector is shown, and the prior requested grid view is kept for use when leaving the style.

## Decision map: how a day becomes an answer

| PRD requirement | Implemented rule | Limit or open work |
| --- | --- | --- |
| R01 · Calendar dates | A [Gregorian civil date](../app/src/domain/civil-date.ts) is a `YYYY-MM-DD` key, not a device-local timestamp. [Chinese lunar](../app/src/domain/chinese-calendar.ts) reads Hong Kong Observatory tables for 2026–2028 and computed Meeus rows for 2029–2036 verified against HKO legacy tables. [Indian national Saka](../app/src/domain/saka-calendar.ts) and [arithmetic Hijri](../app/src/domain/hijri-calendar.ts) calculate from the same civil date. | Chinese: 2026–2036 with the current mixed pack. Saka and Hijri: 1900–2100. Hijri is an estimate, not a local religious determination; Saka is not a Tamil religious calendar. |
| R02 · Cultural observances | [Event lookup](../app/src/domain/holidays.ts) separates observances, official holidays and sourced observed dates. An observed holiday links to its original holiday; weekends do not automatically create replacements. | Selected observances only. A festival label is not proof of a day off. |
| R03 · Regional holidays | Query by country, subdivision, date and category. Exclude withdrawn records; merge matching national/local entries for the same event, day and kind while retaining sources. Look up coverage separately by region, year and category. | 2026–2027 packs cover Singapore and Malaysian annual schedules with selected amendments. Malaysian special and replacement holiday coverage remains incomplete. |
| R04 · Language | [UI messages](../app/src/messages/catalogs.ts) and [event labels](../app/src/messages/events.ts) are separate from stable event IDs. | Four locales implemented; independent language review pending. |
| R05 · Platform access | Responsive layout, keyboard grid navigation, visible focus and a labelled settings dialog support the same selection flow. | Desktop Chrome automation is not installed-device or screen-reader acceptance. |
| R06 · Offline use | The [worker](../app/src/pwa/sw.ts) caches the app shell; the [repository](../app/src/data/repository.ts) stores validated packs and preferences in IndexedDB. | Warm offline use depends on local storage. A cold first visit offline cannot fetch the app; an evicted pack cannot answer its lookups. |

### Worked example: one date, two regions

Select **2026-02-19** in Singapore. The public-holiday query returns **verified coverage and no records**: the app can say there is no public holiday listed for that day. Switch to **Johor** without changing the date. The same query now returns **Awal Ramadan**, alongside an **incomplete coverage** notice. The date conversions do not change. A known event and an incomplete annual list can both be true.

This is why the UI checks *coverage before interpreting an empty list*. Missing coverage means **unknown**, not “no holiday.” See the [Singapore empty-day fixture](../app/src/domain/holidays.test.ts) and the [Malaysian state applicability fixtures](../app/src/domain/my-holidays.test.ts).

## What survives a restart or update?

- **Selection:** The [calendar state hook](../app/src/data/use-calendar.ts) restores the selected date, region, locale, theme, week start, layout, heritage style, density, requested view, layers and comparison toggle. The browsed period and keyboard focus are transient. If storage is unavailable, the UI warns that the session is not persistent.
- **Data:** Startup reads local packs first and downloads missing packs when online. Downloads must match the manifest checksum, version and schema. Each pack is saved independently; if an active pack fails validation on read, the repository tries its previous version.
- **App version:** The [update controller](../app/src/pwa/use-pwa.ts) offers Update or Later. Accepting saves pending preferences before reloading; another open tab is not forced to reload alongside it.

The [PRD](PRD.md) owns requirements, [data sources and methods](DATA-SOURCES.md) owns source scope, and [testing and release](TESTING.md) records the evidence. Chrome browser and offline/update checks are documented there; installed Android/iPhone/iPad and screen-reader journeys remain **not run**.
