# Dating and married life

[PairOverview](../app/src/personal/PairOverview.tsx) keeps chart analysis
and the two exercises separate.

## How the summary is chosen

- The [opening](../app/src/personal/pairOverviewRules.ts) starts with the day
  evidence when there are no entries. Otherwise it compares explicit
  responses and support requests separately. An unanswered prompt is marked
  as such even when a day pillar is known.
- A speaker's chosen action and the other person's requested support may
  provide a suggested follow-up. Neither fills the other.
- A [support plan](../app/src/personal/pairNeedsPlans.ts) uses actual requests.
  A [practice example](../app/src/personal/pairDynamicsScenes.ts) requires two
  explicit responses. Without either input the optional activity is absent.
- The [day comparison](../app/src/personal/pairAdviceRules.ts) preserves
  simultaneous links. A missing day is distinct from two known days with
  no listed links.

## Finding the original pillars

The [guided reading](PAIR-READING.md) separates both directions of the
day-stem comparison, each natal spouse palace and the additional cross-pillar
links. [Highlights](../app/src/personal/PairHighlights.tsx) index real
cells in the four-by-four [comparison](../app/src/personal/pairRules.ts).
[Explanations](../app/src/personal/pairContacts.ts) use the selected stems,
branches, positions and link types. A cell showing both agreement and
friction may appear in both groups. Jumping to its source selects and
focuses the exact matrix cell. Cycling through cells changes neither the
answers nor the export.

## Verification

The [tests](../app/src/personal/pairOverview.test.ts) cover no automatic
answers, missing days, reversals, differing day evidence, all 25 combinations
of speaker responses and requests, four languages and static output.
The [host tests](../app/src/personal/pairPanels.test.ts) also extract the
EPUB chapters and check that the selected comparisons survive without
unrequested birth details.
