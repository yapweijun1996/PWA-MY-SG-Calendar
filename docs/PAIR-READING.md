# Reading two BaZi charts together

**R08.11 · TKT-20261227-003 · PAIR-DAY-1.** The [opening](../app/src/personal/PairResult.tsx)
and [guided reading](../app/src/personal/PairReading.tsx) share the
[pair insight](../app/src/personal/pairInsight.ts) and its
[resolved evidence](../app/src/personal/pairInsightFacts.ts). The selected
report uses the same text for the two perspectives, cross-chart evidence,
visible element inventory, day-branch comparison and limits. The host
owns the optional chapters, print, history and EPUB controls.

## What the evidence supports

1. Start with the day cell of the existing [four-by-four comparison](../app/src/personal/pairRules.ts).
   Its summary and the [BZ-LINK-1 links](BAZI-RELATIONS.md) remain authoritative.
   Keep simultaneous links in one cell. An empty resolved list differs from
   an unknown cell. The day branch is the partner palace in this reading.
   Only branch links enter that comparison. A stem combination cannot
   establish a branch combination. Two members of a Xing group cannot
   establish the entire triple.
   The [opening](../app/src/personal/pairFirstLook.ts) names the actual
   matching stems, branches or both, including mixed cases. A match does
   not establish agreement between people. The [day guide](../app/src/personal/pairDayGuide.ts)
   separates character pairings from the control relationship between
   the day stems' elements. Neither rule cancels the other.
2. Use each person's own day master as the reference twice. First compare
   it with the [principal hidden stem](BAZI-DEPTH.md) of that person's day
   branch. Then compare it with the other person's day stem. Both use
   [the engine's Ten Gods order](../app/src/personal/protocol.ts). Reversing
   the charts reverses the viewpoints. Matching actual stems repeat one
   theme. Different stars in one family allow two emphases within that
   family. Different families allow a contrast between the two themes.
   The [distinctions](../app/src/personal/pairInsightLabels.ts) are editorial.
3. Inspect the other 15 cells for context. Prefer a different pair of
   characters over a repetition of a day link. Within that group prefer
   a compound cell, then a counterexample to the day pattern. Break ties
   by position (day, month, hour, year) and character identifiers, treating
   both sides symmetrically. A second distinct cell can show the other
   kind of evidence. Repeated occurrences of the same stem or branch link
   carry no additional weight. The full matrix stays available for inspection.
4. Use each selected position to locate the issue under discussion. Year
   suggests inherited customs, month daily responsibilities, day closeness
   and hour longer-term plans. A combination raises possible common ground.
   A clash concerns timing or priorities, harm unspoken assumptions and
   Xing personal standards. A compound link preserves competing readings.
   These associations are project interpretations, without forecasts,
   personality claims or scoring. If no other cell has a listed link, a
   known month stem, then hour or year when necessary, can still be read
   from the other day master's viewpoint. The text names that position.
5. Compare visible elements independently. Count each distinct element
   once per chart, using only verified visible stems. A missing pillar
   prevents an exclusive claim. With no known stems on either side the
   comparison is unavailable. No hidden stem enters this inventory.

The day-master reference draws on [Zi Ping Zhen Quan commentary](https://www.chenshupaipan.com/books/2/326.html).
The [discussion of the spouse position](https://www.getziwei.biz/library/ziping-zhenquan/22)
provides the traditional background for the day branch. Applying this
position equally to both charts and interpreting cross-chart contacts
in everyday language are project choices.

## Example and limits

With 庚辰 and 乙酉, the stems and branches both combine. From 庚 the
other stem 乙 is Direct Wealth, while the principal 戊 in 辰 is Indirect
Resource. This raises a distinction between sustained practical support
and room to think. From 乙 the other stem 庚 is Direct Officer, while
the principal 辛 in 酉 is Seven Killings. Responding under immediate
pressure differs from keeping an agreement over time. Holding those
days constant, 午 and 子 in the month positions introduce a clash,
whereas 午 and 未 introduce a combination. Only the relevant evidence
and interpretation change.

For a Singapore civil time of 00:40 on 15 February 2000, the day is 癸卯.
Comparing 5 February (癸巳) gives the same day stem and no listed day
link. Comparing 20 February (戊申) gives a 戊癸 pairing and Earth
controlling Water, with no branch pairing. These are separate observations.
The selected cover illustrates the day question. The main chapter then
illustrates a distinct cross-pillar observation only if one exists. Without
a cover the day example moves to the main chapter. A repeated contact
never warrants a second example.

An unresolved hour leaves a confirmed day readable. An unresolved day
suppresses both reciprocal comparisons. A known individual palace remains
visible and any other verified cross-cell is labelled as insufficient to
replace the day comparison. The model receives two computed charts and
copies only stem, branch and element into evidence sites. It neither
requests nor stores birth details, answers, corrections, names or locations.

## Verification

```sh
npm run test:app -- src/personal/pairInsight.test.ts src/personal/pairInsightReport.test.tsx src/personal/pairAdvice.test.ts src/personal/pairReading.test.ts src/personal/pairRules.test.ts src/personal/pairFamily.test.ts src/personal/pairTopics.test.ts src/personal/pairEpub.test.ts --maxWorkers=1 --no-file-parallelism
```

The [contrast checks](../app/src/personal/pairInsight.test.ts) and
[rendering tests](../app/src/personal/pairReading.test.ts) cover four
locales, exchanged roles, partial and invalid pillars, branch-only
interpretation, changing context and repeated evidence. The [book tests](../app/src/personal/pairInsightReport.test.tsx)
check rendered text, the print copy and serialized EPUB chapters with
stubbed cover images. Browser pagination,
screen readers, device reading and independent language review require
separate checks.
