# Five-element comparison for two people

**R08.13 · PAIR-RADAR-1.** The [interactive chart](../app/src/personal/PairRadar.tsx)
takes two existing BaZi results in [pair editor order](PAIR-CHARTS.md).
Selecting an element lists the contributing pillars on each side. The
explanations on both mode buttons stay visible. Switching either way keeps
the selected element while updating all five pairs of numbers, markers,
outlines and the selected sources (UX-06). The view stores only this selection
and mode in React state and has no storage, telemetry or network access.

## Reading the axes

Wood, Fire, Earth, Metal and Water run clockwise from the top. The center
is zero and each ring adds one occurrence. The outer ring is four for both
people, even with unknown birth times. The legend shows counted pillars
out of four. For example, 4/4 means year, month, day and hour all contributed.
The guidance beside the axes distinguishes this coverage from individual
element counts. Neither area nor overlap rates the relationship (UX-07).
The chart makes no claims about strength, balance or future outcomes.

The [counting function](../app/src/personal/pairRadarRules.ts) reuses the
[validated pillars and branch table](../app/src/personal/baziStrengthRules.ts).

- **Visible stems** count each known year, month, day and hour stem once.
  Unlike the [set comparison](PAIR-READING.md), repeated occurrences remain
  visible. Each occurrence points to a pillar and its stem.
- **Hidden stems** replace the visible layer. Count each [listed stem](BAZI-DEPTH.md)
  in each known branch once. No principal-stem preference or seasonal
  weight applies. A branch has one to three entries with distinct elements.
  Four known pillars can therefore yield up to twelve occurrences overall
  and at most four per axis. Each occurrence shows pillar, branch and stem.
- **Unknown or invalid pillars** are identified by person and position and
  excluded. Counts on a partial chart describe only the known pillars.
  With no known pillars, that series is omitted and its numbers are dashes.

For example, 庚午 辛巳 庚辰 己卯 gives visible counts **0, 0, 1, 3, 0**
and hidden counts **2, 2, 3, 1, 1**. Its two hidden Fire occurrences are
丁 in the year branch 午 and 丙 in the month branch 巳. The source row
shows the complete pair. The underline identifies the first character in
visible mode and the second in hidden mode. For instance, the same 辛巳
month supplies 辛 (Metal) in visible mode and, through 巳, 丙 (Fire),
戊 (Earth) and 庚 (Metal) in hidden mode.

## Display and checks

One series uses a solid line with hollow circles, the other a dashed line
with diamonds. The circles surround the diamonds when counts coincide.
Native buttons expose the numbers and selected element, and a status
region announces the evidence. The SVG is decorative for assistive
technology. Motion is enabled only under the no-preference setting.

The report always uses visible stems, independent of the live selection.
Its static plot is paired with a localized numeric table, coverage for
both sides and a compact explanation of the counting method and limits. The host owns report consent, preview and printing.

The [focused tests](../app/src/personal/pairRadar.test.ts) cover every
branch, repeat counts, incomplete inputs, coincident points, layer
switching in both directions, source highlighting, all five axis distances,
four locales and the fixed report layer. Run
`npm run test:app -- src/personal/pairRadar.test.ts src/personal/pairEpub.test.ts --maxWorkers=1 --no-file-parallelism`
from the repository root. These DOM checks do not measure reader comprehension
or substitute for assistive technology testing.
