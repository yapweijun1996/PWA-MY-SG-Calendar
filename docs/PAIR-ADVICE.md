# What stands out in a couple reading

The [cover](../app/src/personal/PairAdvice.tsx) uses the same chart facts as
the [opening](PAIR-READING.md). Without cover artwork this section moves to
the main chapter. Neither route adds birth dates, saved names or survey answers.

## Choosing an exercise

The previous day-only exercise has been retired. The [selection rules](../app/src/personal/pairAdviceRules.ts)
preserve all day links, including simultaneous links and explicit gaps.
Each person's relationship to the other's stem supplies a labelled emphasis.
Where those differ, compare the two emphases with the first verified
cross-pillar detail. A repeated role cannot supply a second perspective.
No day comparison is attempted until both days are known.

Other tools can still offer exercises. Only actual entries can populate
the [communication comparison](PAIR-OVERVIEW.md). No chart value supplies an
answer, no missing time is estimated and no compatibility score is computed.

## Verification

The [tests](../app/src/personal/pairAdvice.test.ts) cover all relation classes,
both orientations, unchanged day evidence with a changing hour, unknown and
invalid positions, all four locales and identical print content. Test opening
and closing the chapter selector and recheck privacy before each export.
