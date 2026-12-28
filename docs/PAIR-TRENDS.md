# Ten lunar years of relationships, work and home

[PairTrends](../app/src/personal/PairTrends.tsx) uses the same start as the
[annual Spouse table](PAIR-DECADE.md). It shows three annual roles per person,
Spouse, Career and Property, for ten consecutive lunar year labels. A reader can choose
any of those ten years without changing the start or the date used elsewhere.
This component has no network, clock or storage dependency.

## How to read the comparison

The [projection](../app/src/personal/pairTrendsRules.ts) uses
[annualPalaces](../app/src/personal/pairZiweiRules.ts) for Spouse, role 2.
Career, role 8, occupies the opposite branch, six places away. The family
topic uses a separate projection of Property, role 9. Here Property refers
specifically to shared living space and household arrangements. The projection
makes no assumptions about ownership, children or family status. All positions
are read on each person's own natal chart. The natal stem, branch and major
stars stay at that position. Unoccupied positions retain the no-major-star
label. A missing chart or unsupported year gives a reason for that person
and no reading.

The [single-chart convention](ZIWEI-LAYERS.md#comparing-palace-roles) gives
each annual role a natal destination. The overview highlights two verifiable
arrangements within the displayed window.

- **Aligned** means Spouse and Career occupy natal positions 2 and 8 respectively.
- **Exchanged** means they occupy natal positions 8 and 2 respectively.

A year with neither pattern still has all three readings if covered. Only
Spouse and Career enter the alignment comparison. These labels
describe the geometry of the chart. They give no rating of a year, partner,
job or financial outcome.

The [interactive chart](../app/src/personal/PairTrendsChart.tsx) plots one
topic at a time. Each column is a lunar year. Rows follow the twelve natal
palace IDs in native order. Their height has no numerical or predictive
meaning. The circle and diamond distinguish the two input slots, including
when their destinations coincide. A separate unknown row preserves gaps.
Each year button names both destinations and their major stars or the reasons
they are unavailable. Narrow screens split the ten columns into two groups
of five with repeated row labels.

Selecting a column or year button updates the same comparison. The screen
compares the selected year with the immediately preceding one.
The preceding label for the first row is used only for this comparison.
If that label is unavailable the current positions still appear without an
arrow. Each resolved annual role uses the same [natal seat
reader](../app/src/personal/pairDecadeReading.ts) as the Spouse table.
The selected role's application follows its natal palace and local star
combination. The screen labels transformations as birth-year marks, with
an explicit caveat if a leap-month target cannot be located. No annual
Si Hua is calculated.

## Relationship timeline

The [timeline](../app/src/personal/PairTrendsTimeline.tsx) appears under the
selected comparison in the Relationship view. Scroll the horizontal strip,
select a year card, or use the previous and next controls. A selection updates
the year buttons and palace plot. Scrolling alone does not change the selected
year. Changing topics preserves the selection within this ten-year window.

Each card follows the same person's annual Spouse destination from the
previous lunar year to the selected one. For the first chart in the example,
2025 to 2026 moves from natal Property to Career. The second chart moves
from Travel to Health. The comparison shows each person's previous and
current star meanings and any birth-year transformations at those positions.
A missing previous position omits the previous reading without inventing a
transition. The current one remains available.

If both placements are resolved, compare the two destination palace IDs
and independently intersect the major star IDs at those positions. An
empty palace stays empty. A missing placement suppresses the joint
statement entirely. These contrasts concern the chart, without predicting
changes in feelings or behaviour.

## Print

The static chapter displays the same ten years in chronological order. Each
column lists annual Spouse, Career and Property in order. The compact chapter
retains the Career application per person per year and omits
the interactive chart, transformation annotations and timeline.
Reading successive rows compares positions year by year. The report owns
the leap-month label, chapter header and page break.

## Checks

In the [synthetic pair](PAIR-ZIWEI.md#synthetic-checks), the first chart in
2026 has Spouse at natal Career, Geng Chen with Tan Lang, and Career at natal
Spouse, Bing Xu with Wu Qu. The two annual roles align with their natal
positions in 2032. The second chart in 2026 has Spouse at Health and Career
at Parents. The Property position in 2026 is You on both charts. The
first places Children with Tian Tong there, the second Life with Tai Yin.

Run `npm run test:app -- src/personal/pairTrends.test.ts src/personal/pairDecade.test.ts`.
The [checks](../app/src/personal/pairTrends.test.ts) compare the opposite
position against a direct role-8 projection and check the adjacent role-9
position for both charts. They swap the two people, exercise overlapping
markers, missing and partial ranges, and compare interactive and static
content in all four locales. These checks do not establish printed page fit,
screen-reader behavior or independent translation review.
