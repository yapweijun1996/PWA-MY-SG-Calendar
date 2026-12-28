# Comparing wedding dates

[PairWeddings](../app/src/personal/PairWeddings.tsx) adds a shortlist to the
[two-person calendar](PAIR-TIMING.md#year-and-month-previews). It compares at
most three civil dates across months in calendar order. An optional local
ceremony time and up to four parents’ zodiac signs add pairwise comparisons.
There is no ranking, score or relationship prediction.

## Selection and coverage

The caller owns `dates`, the two charts, locale and inclusive start and end.
The timing panel starts on the later birth date. The view intersects its range
with 1900-01-01 through 2100-12-31. Invalid dates and repeated entries are
omitted. If input contains more than three distinct valid dates, the first
three are retained before sorting. A message identifies filtered input.

The calendar opens at the detail date, first selected candidate or current
Singapore month, in that order, within the supported interval. The Monday-first
grid uses the shared [civil date helpers](../app/src/domain/civil-date.ts).
Weekdays use UTC formatting of the date-only value. Arrow keys move a day or
week within that month. Home and End focus the first or last available day.
Enter or Space toggles a date. At three selections, remove one using its card
or day button to enable new dates. The calendar has year and month selectors
and adjacent-month navigation.

Marking a date calls `onChange` with the next shortlist. Only the separate
detail button invokes `onPick`, allowing the parent to open the single-date
lookup. Without `onChange` the component renders the static report excerpt and
omits the controls. The component does not write storage or send requests.

## Exploring one month

Open **Search this month** below the calendar. The
[search panel](../app/src/personal/WeddingSearch.tsx) and calendar share
the same month, civil bounds and shortlist. The
[filter rules](../app/src/personal/pairWeddingsSearch.ts) consider only
dates inside that month and the inclusive range. The count covers all
matches, with the first six shown initially. Expand the list for the
remaining dates in chronological order.

- Day choices are all days, Monday through Friday, Saturday and Sunday,
  Friday and Saturday, Saturday alone or Sunday alone. These are weekday
  groups only. They do not assert any region's workweek or public holidays.
- Each household can exclude one recurring weekday. Either exclusion
  removes the day from the search results. A previously chosen date
  remains on the shortlist and shows the affected household. The calendar
  still permits manual selection. Changing or clearing filters never
  edits a shortlist or the independent detail date.
- The optional day-pillar filter can require a link on either side,
  a link on both sides, no links on either known side or one named link
  on at least one side. An unknown side cannot establish a match or the
  absence of one. A confirmed link on the other side remains usable for
  the either-side and named-link filters. Both results are shown even
  when only one matches. Multiple concurrent links remain visible.

The search checks at most 31 civil days locally, using the same D60 code as
the cards. No noon worker lookup runs when browsing or adding a result.
**View day** on a candidate card opens the existing independent lookup.
Each card includes a weekday-specific question for both families about
leave, arrivals, accommodation or return trips. The static report includes
these questions. It omits search preferences and family conflicts. The
controls live only in React state and reset when the view unmounts.

## Ceremony time and parents’ signs

Open **Ceremony time and parents’ signs** below the month search. Both inputs
are optional. The caller supplies [WeddingContext](../app/src/personal/pairWeddingsContext.ts)
and `onWedding`. A change to this context leaves the search, shortlist,
independent noon lookup, natal clocks and selected date unchanged. No worker
request runs for the extra comparisons.

- **Clock.** Enter one venue-local `HH:MM` for all candidates. A blank or
  malformed value produces no time evidence. The entered value is a clock
  label. There is no conversion from a device or birth timezone, apparent
  solar correction or check for historical skipped or repeated wall minutes.
  The [Hong Kong Observatory, tables 3 and 5](https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm)
  give the branch intervals and day-to-hour stem assignments. At minute
  resolution Zi covers 23:00–23:59 and 00:00–00:59. Chou begins at 01:00.
  The [calendar hour helper](../app/src/domain/day-hours.ts) uses the
  selected civil day for the stem until local midnight, irrespective of
  the natal late-Zi policy. For example, 2026-12-23 at 23:59 has hour 戊子.
  The next minute on 2026-12-24 has hour 庚子. See also the alternative
  [late-Zi conventions](TONG-SHENG-RULE-FIELDS.md).
- **People.** The hour branch is common to all selected dates. Compare
  it once with both natal day branches, showing an unresolved natal day
  explicitly. Each date then shows its own hour pillar and the comparison
  of the wedding day and hour branches. No other hour marks are used.
- **Family.** With consent, choose only confirmed signs. Slots in order
  are his father, his mother, her father and her mother. Each slot accepts
  a [branch animal](../app/src/messages/presentation.ts) from Rat at 0
  through Pig at 11, or null. A blank or invalid value produces no row.
  Two people with the same sign retain separate rows. No parent name,
  birth date or year boundary is inferred. Each sign is compared only with
  the candidate's day branch.

These comparison targets are a product choice for exploring the existing
[BZ-LINK-1 rules](BAZI-RELATIONS.md#shared-rules). They do not constitute
a traditional wedding-selection verdict. The [shared renderer](../app/src/personal/WeddingContext.tsx)
lists every applicable branch relation. A pair within a three-branch Xing
group does not establish the complete group. For example, 2026-02-17 is
壬戌. A Dragon sign supplies 辰, six branches from 戌, hence the clash label.
The label does not exclude the date.

**Report privacy.** The default wedding chapter receives only the shortlist.
After choosing that chapter, explicitly select `weddingDetails` to pass the
extra context to the static view. If selected, the time and any supplied
signs are visible in report text and in copies the user chooses to print
or save. The screen's reset button clears the optional inputs together
without removing selected dates. It does not alter saved reports.

## Evidence and checks

Each card shows the date, weekday and two-character day pillar, then the two
natal day pillars and their respective links. The [year preview](../app/src/personal/pairYearRules.ts)
supplies the same D60 day calculation and [pair rules](../app/src/personal/pairRules.ts)
for the screen and print views. Concurrent links remain visible. A missing
natal day is reported separately from a known day without listed links.
Simplified Chinese uses the same plain-language branch and stem descriptions
as the single-date report.

Run `npm run test:app -- src/personal/pairWeddings.test.ts src/personal/pairYear.test.ts src/personal/pairTiming.test.ts src/personal/pairPanels.test.ts src/domain/day-hours.test.ts`.
The [synthetic tests](../app/src/personal/pairWeddings.test.ts) cover the limit,
removal, cross-month selection, boundaries, century leap rules, keyboard navigation,
missing data, combined filters, independent household exclusions, worker
call counts, split Zi, optional sign inputs, concurrent links, default
report omission and print parity across all four locales. These checks do not verify
physical A4 pagination, browser layout or screen-reader announcements.
