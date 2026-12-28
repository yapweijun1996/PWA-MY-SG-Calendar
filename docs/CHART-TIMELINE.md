# Chart timeline

Status · opt-in preview · [R08](PRD.md#r08-personal-charts) · `chart-timeline/v1`.

The [interactive timeline](../app/src/personal/Timeline.tsx) displays year,
month and day for a selected Gregorian date. The five markers step by civil
year, month or day. The step controls move the cursor only. They never
advance the lunar or solar month by assumption. Calendar arithmetic clamps
short months at their final day. Opening starts at Singapore's current civil
date, bounded by the available window and the birth date. The day of birth
is included even if birth occurred after noon.

Only charts already calculated in the session contribute. Each BaZi button
opens the corresponding natal year, month or day pillar. Each Zi Wei button
opens the natal palace containing that period's Life palace. No chart data is
persisted by this view. Changing date cancels private requests and ignores old
responses. Closing discards the selection. Unavailable inputs or a failed
lookup on one side leave independent data on the other side visible.

## Personal month calendar

The [month grid](../app/src/personal/TimelineCalendar.tsx), date field,
Today button and five-step strip share the same selected Gregorian date.
The grid starts on Monday. Adjacent-month buttons keep the day number when
possible, clamp short months and respect the active range. Earlier days
in the birth month remain visible but disabled. The active date is the
grid's tab stop. Arrow keys move one day or week, Home and End select the
first and last available day in the month, and Page Up and Page Down move
one month. Focus follows keyboard selection across month boundaries.

Each supported cell shows the [D60 civil day](../app/src/domain/day-cycle.ts).
When a natal day master exists, its relationship to that day's stem uses the
same Ten Gods calculation as the detail cards. The accessible label includes
the date, weekday, stem and branch, romanization and any resolved relationship.
Long relationship labels are omitted visually on narrow screens. The selected
date's detail cards retain them. Civil arithmetic and UTC weekday formatting
preserve the same calendar identity across device time zones.

Month previews run locally without a worker lookup for every day. Only the
selected date uses the existing chart lookups. A civil preview never supplies
a missing noon pillar or an unresolved lunar date to the readings.

## Reading the three periods

Each resolved BaZi card names the elemental relationship between the natal
day master and the selected period's stem. In Ten Gods order, the five pairs
mean same element, natal generates period, natal controls period, period
controls natal and period generates natal. The [localized questions](../app/src/personal/timelineCalendarLabels.ts)
use the full ten-way relationship index. These editorial prompts make no
claims about personality, prospects or likely events.

For each available Zi Wei placement the card lists the major stars already
at the corresponding natal branch. It uses the natal palace ID for the
topic, then asks about a longer-term change, monthly plan or small action
on the selected day. A known position with no major star differs from
an unresolved palace. There is no topic for a missing placement. One
available source can still supply its own reading.

## Inputs and coverage

- Private and mobile previews pass the [on-device lookups](../app/src/personal/birthCalendar.ts).
  Requests use dates from 1900 through 2100 subject to the engine's boundary
  and calendar checks. Reference BaZi uses Singapore civil noon at the
  historical offset for that date, without a longitude correction. Zi Wei uses
  the separate UTC+8 Chinese calendar identity for the selected Gregorian date.
- The examples-only build uses the overlap of the existing 2026–2028
  [solar pilot](../crates/calendar-core/src/tong_sheng/pillars.rs) and the
  Hong Kong Observatory rows in the calendar's [validated local pack](../app/src/domain/chinese-calendar.ts).
  Singapore noon is 04:00 UT in this window. The instant query uses
  `jie-instant-v1`. The recorded lunar year cycle must match the Gregorian year
  or the preceding year. Missing local data, unsupported sources or a cycle
  mismatch yield no lunar placement. See the [HKO conversion tables](https://www.hko.gov.hk/en/gts/time/conversion.htm).
  The timeline initiates no data-pack downloads and sends no chart parameters
  to a server.

## Method and limits

The [projection](../app/src/personal/timelineRules.ts) keeps these two methods separate.

1. **BaZi.** Sample the selected date at noon. The year changes at Li Chun
   and the month at each of twelve jie instants. The day follows the civil
   day cycle. A sample on a transition day describes noon only. No uncertain
   pillar is interpolated. Compare each resolved transit stem with the
   natal day master using the same element and polarity order as
   [the Rust core](../crates/calendar-core/src/personal/bazi.rs). Discard the
   transit chart's own Ten Gods and omit relationships when the natal day
   master is unresolved. See the [transit and Ten Gods procedure, pp. 109–110](https://www.shikongren.com/ebooks/bazi-2021.pdf#page=109).
2. **Zi Wei.** Use the [existing annual Life and sui convention](ZIWEI-LAYERS.md#da-xian-and-liu-nian)
   including the single circuit of twelve decades. From the lunar year's
   branch subtract the natal lunar month minus one and add the natal hour
   branch, counting Zi as zero. This gives Dou Jun, following the Dou Jun
   rule in [Zi Wei Dou Shu Quan Shu, volume 2](https://zh.wikisource.org/w/index.php?oldid=1963110&title=紫微斗數全書/卷二).
   Advance one branch for each lunar month after the first, then one per
   lunar day after day one, modulo twelve. See [the month and day rules](https://docs.iztro.com/learn/setup).
   Locate the actual natal palace by branch. Schools differ on [leap-month treatment](https://www.ziweicn.com/ziweirumen/ziweijichu/3085.html).
   A leap birth month or leap target month leaves only the annual placement.
   The natal Life and Body leap policy is independent.

These are cultural reference calculations. No outcomes, advice, new stars or
time-dependent transformations are inferred. Independent specialist and
translation review remain open.

## Synthetic checks

For Z1, birth month one at Zi makes Dou Jun coincide with the annual branch.
At lunar 2026 month one day one all three placements are Wu, natal Career.
At month two day three the branches are Wu, Wei and You. Gregorian 2026-02-16
and 2026-02-17 straddle lunar New Year, while both dates already follow
Li Chun. Run the [tests](../app/src/personal/timeline.test.ts) locally with
`npm run test:app -- src/personal/timeline.test.ts src/personal/timelineCalendar.test.ts src/domain/day-cycle.test.ts`. They cover calendar steps,
annual boundaries, Ten Gods, leap gaps, chart callbacks, four locales,
out-of-order responses and losing one source. The [grid tests](../app/src/personal/timelineCalendar.test.ts)
also compare the selected day across controls, check keyboard focus, exercise
partial months and leap days, and count lookups. Browser layout, installed
offline operation and screen-reader announcements need separate validation.
