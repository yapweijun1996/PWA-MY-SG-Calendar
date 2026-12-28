# Two-person Zi Wei comparison

Status · working preview · 2026-12-27 · `pair-ziwei/v2` · [R08](PRD.md#r08-personal-charts).

The [two-person view](../app/src/personal/PairZiwei.tsx) receives two independently
decoded [Zi Wei results](../app/src/personal/protocol.ts). The [parent panel](../app/src/personal/PairPanels.tsx)
owns the request, leap-month choice and result lifetime. The view retains the
selected palace ID and, when uncontrolled, a manual lunar year in component state.
It makes no requests and writes no storage. A locale change preserves both choices.

## What is compared

A short Spouse contrast precedes both Life and Spouse placements. Select any of the twelve palaces
to see its stem and branch, major stars, Body marker where applicable, and three
related positions on each chart. The [comparison](../app/src/personal/pairZiweiRules.ts)
uses identical rules for both positions. The man and woman labels identify the
input slots. They do not affect calculation.

- Compare the **same palace ID** on both charts. The physical branches can
  differ. For each person the selected branch is offset zero. Its trines are
  four and eight branches ahead and its opposite is six ahead, modulo twelve.
  These positions come from the [single-chart projection](ZIWEI-DEPTH.md#convention).
- Use the fourteen [native major star placements](../crates/calendar-core/src/personal/ziwei.rs).
  The displayed common stars are the intersection of the star IDs in the two
  selected natal palaces only. No stars are borrowed from an opposite palace.
  The [placement references](PERSONAL-CHARTS-RESEARCH.md#coordinate-system-and-dependencies)
  concern individual charts. Comparing matching palace names is a display
  convention. It provides no compatibility score or relationship prediction.
- An empty palace is a known placement with no major star. Unknown hour,
  uncertain lunar conversion, unresolved leap-year rollover and missing
  context have separate messages. A missing chart prevents any common-star
  claim and leaves the other chart available. Two missing charts hide the
  palace picker. The method section shows the original lunar date, effective
  month, hour branch and bureau for each resolved result.
- A complete natal report has eight lines with both people's Life and Spouse
  positions, trines, opposite, method and limits. The Simplified Chinese
  excerpt introduces Life through decision-making habits and Spouse through
  sharing time. It keeps each person's stem, branch, stars and three related
  positions on one line per palace. A missing chart gets a single explanation
  for both palaces, leaving seven lines for one resolved chart and six for none.
  Other locales add the same contrast to their compact tables. The palace
  picker never changes the report excerpt.

## Reading the evidence

The [comparison logic](../app/src/personal/pairZiweiInsight.ts) and the
[natal inspector](ZIWEI-DEPTH.md#reading-a-natal-palace) share the same
facts, native ID ordering, co-located meanings and applications. Select
any palace to see both people's actual local combinations and their
individual opposite placements. The natal interpretation stays separate
from the annual rows.

The short contrast distinguishes exact agreement, partially shared
combinations, different stars with a similar emphasis and different
emphases. Identical stars prompt a comparison of the two opposite
placements. A partial match retains the other stars in each grouping.
Different emphases explain the practical link, for example how a change
of plan affects an ongoing commitment. Life focuses on a person's
choices. Spouse considers shared arrangements. These are editorial
readings of the placements, not inferences about what either person does.
An empty palace cannot acquire its opposite stars. A missing chart
suppresses the two-person conclusion without removing the resolved side.

## Optional annual comparison

The [annual panel](../app/src/personal/PairAnnual.tsx) accepts a lunar year label.
The parent can supply `year` and `onYear` to coordinate the annual layer with a
civil date. The [parent hook](../app/src/personal/usePairYear.ts) owns conversion.
The comparison never assumes the year digits on a civil date are the lunar year.
An omitted `year` allows local selection. A null year clears the layer.

The selector uses the union of the two [annual ranges](ZIWEI-LAYERS.md#da-xian-and-liu-nian).
For each chart with lunar birth year B and bureau k the inclusive range is B
through B + k + 118. These are arithmetic year labels, independent of the date
conversion range. Sui age is Y − B + 1 and increases at lunar New Year. Each
chart reports an earlier year, later year or unavailable birth data separately.
Out-of-range years from the parent remain visible without clamping.

Annual Life takes the year branch L. For [role](ZIWEI-LAYERS.md#comparing-palace-roles)
r, find the natal position at branch (L − r) modulo twelve. Spouse has role 2.
Project the same four offsets from each selected role in the natal and annual
layers independently. Stems and major stars stay at their original natal positions.
The annual card links directly to Spouse. The picker supports all twelve roles
and keeps an explicit choice across year changes. Selecting a year adds three
report lines with the annual Spouse heading and each person's natal placement
and stars or the corresponding reason for missing data.

All four excerpts explain the selected natal position using its actual
star combination. A vacant position names the opposite stars only as
context. An unsupported interpretation is withheld. The annual position
does not supply a new star, a compatibility judgment or a prediction.
The same natal reading supports the [Spouse chapter](PAIR-SPOUSE.md).

## Synthetic checks

With the built-in Singapore and Kuala Lumpur [example pair](PAIR-CHARTS.md#reproduction),
the default rule treats the second chart's leap third month as month four.
The first chart places Life at Wu Zi with Po Jun, Spouse at Bing Xu with
Wu Qu. The second places Life at Xin You with Tai Yin, Spouse at Ji Wei
with Tian Ji. Keeping month three instead moves the latter Spouse to Wu Wu
(戊午) with Po Jun.

In lunar year 2026, annual Life occupies Wu (午), so annual Spouse occupies
Chen (辰) on both charts. At sui age 37 the first chart has Career at Geng Chen
with Tan Lang. At sui age 34 the second has Health at Bing Chen with Wu Qu.
The two trines are Shen and Zi, the opposite is Xu.

Run `npm run test:app -- src/personal/pairZiwei.test.ts`. The [tests](../app/src/personal/pairZiwei.test.ts)
use synthetic private ABI 2 outputs, exercise all twelve selections and the
four language packs, check symmetry on swapping slots and distinguish
missing data from a resolved empty palace. They check all twelve annual positions
and a 48-character Chinese line budget for the synthetic pair. This character
count does not verify the final layout of a printed page.
Independent specialist, translation, screen-reader and installed-device
validation remain open.
