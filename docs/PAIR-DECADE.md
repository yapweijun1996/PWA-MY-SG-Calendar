# Ten lunar years for two Zi Wei charts

Status · working preview · 2026-12-27 · [R08](PRD.md#r08-personal-charts)

[PairDecade](../app/src/personal/PairDecade.tsx) presents ten consecutive annual
Spouse projections for two independently decoded charts. It uses the
[single-year comparison](PAIR-ZIWEI.md#optional-annual-comparison) for every
row. The ten-year window is a reading aid and is independent of traditional
[Da Xian periods](ZIWEI-LAYERS.md#da-xian-and-liu-nian). It has no travel
direction or inferred starting age.

## Inputs and interpretation

- The caller supplies the first **lunar year label**, the highlighted year or
  null, both charts and the language. The range is inclusive from the first
  label through that label plus nine. For example, 2026 gives 2026–2035.
  The parent owns any conversion of a civil date to a lunar year. This component
  never reads the device clock or substitutes January 1 for lunar New Year.
  Invalid starting values leave the list unavailable.
- Each row calls [annualPalaces](../app/src/personal/pairZiweiRules.ts)
  for Spouse, role 2. The date cell gives the year and its cycle when at least
  one side resolves. Each person’s column identifies the natal palace occupying
  that annual position, the natal stem and branch, and any major stars there.
  Stars stay on their original branches.
- The [seat reader](../app/src/personal/pairDecadeReading.ts) reads the
  actual local star combination on that person's natal chart. The
  [application](PAIR-ZIWEI.md#reading-the-evidence) is shared with the
  single-year report. For example, 2026 points to Career with Tan Lang
  on the first example chart and Health with Wu Qu on the second. The
  readings distinguish a changed work process from the time set aside
  for routine breaks. These are editorial examples, without predictions,
  diagnoses or ratings.
- Any [natal Si Hua](ZIWEI-LAYERS.md#natal-stars-and-transformations)
  in that position retain their birth-year attribution. The annual role
  moves across fixed natal marks. The table does not calculate annual
  transformations. A leap-month-dependent mark without a resolved target
  stays absent, with a notice identifying the affected chart.
- The two sides keep independent coverage. A missing birth hour, uncertain
  lunar conversion, leap-month rollover, missing context, year before birth
  or year beyond the supported periods replaces that side's entry with a
  reason. No interpretation is attached to a missing placement. A resolved
  empty palace retains its name. Its opposite stars supply context only.
- A year button requests that year via `onYear`. Highlighting follows `year`
  and leaves the start unchanged. A year with two unavailable charts stays in
  the list with its button disabled. Printing uses the same ten rows without
  controls. The embedding report owns page breaks and the page heading.
  The component makes no network requests and writes no storage.

## Checks

Run `npm run test:app -- src/personal/pairDecade.test.ts`. The
[synthetic checks](../app/src/personal/pairDecade.test.ts) cover inclusive
bounds, controlled selection, individual gaps, changed stars on a fixed seat,
leap-month withholding, slot reversal, all four locales and matching
screen and print row content. They do not establish browser pagination, visual
contrast, screen-reader behavior or language review by native speakers.
