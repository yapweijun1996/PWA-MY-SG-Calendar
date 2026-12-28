# Zi Wei palace relationships and flying transformations

Status · research preview · method `ziwei-depth/v2` · [R08](PRD.md#r08-personal-charts).

The [inspector](../app/src/personal/Ziwei.tsx) adds one collapsed section in the
chart previews. Its summary and the Flight paths control above the chart open
the same view. Closing either clears the highlight and restores the natal
display. Grid and list show the same four related palaces and path endpoints.
The ordinary calendar has no inspector. All choices are local to the view.

## Following a path

The [projection](../app/src/personal/ziweiDepth.ts) computes four transformations
for **each** of the twelve natal palace stems. A source palace and a transformation
index identify one of 48 entries. Two palace stems can be identical. Keep both
sources even if they reach the same star.

- **Outgoing** shows the selected source's four entries in Lu, Quan, Ke, Ji order.
- **Incoming** checks all twelve sources for resolved entries ending in the
  selected palace. No table is reversed and no reciprocal path is inferred.
- **Self** restricts the first two views to their intersection. Source and
  destination coincide. Such paths are present in both other views.

[Path controls](../app/src/personal/ZiweiFlights.tsx) highlight one entry at a
time. The grid draws a directed curve or a loop in its centre. Text, endpoint
labels and the selected row also identify the path without colour or graphics.
The arrows above the chart cycle through resolved entries only. A row's separate
navigation button moves to the other endpoint, keeping the highlighted entry
and changing direction. The target's opposite is six branches from the target.
This is a navigation link. The opposite under San Fang Si Zheng always refers
to the selected palace. Neither interaction adds another transformation.

The grid connects the selected palace and both trines with a dashed triangle
and joins the selected palace to its opposite. This geometry remains visible
without a resolved flight. Text labels serve the same purpose in list view.
The [role table](ZIWEI-LAYERS.md#comparing-palace-roles) and the four
related rows use the same decade and annual names when enabled.

**Continue from** moves to a resolved outgoing destination and opens its
outgoing paths. Navigation remains manual. A user may revisit an earlier
position. The trail marks that return, retains the last twelve moves and
never interprets a loop. Choosing an earlier step or going back one step
restores the selected natal palace, direction filter and transformation
key. Period controls remain at their current settings. The trail is in
memory only. Clearing it keeps the current palace. Closing the inspector
discards the trail and resets the direction to outgoing.

The report still lists the selected palace's four outgoing entries. Direction,
highlight and chart navigation are transient controls, independent of report
selection, annual and decade layers. No additional birth data or storage is required.

## Convention

- **San Fang Si Zheng.** Use the [palace relations convention](https://ziwei.vip/academy/lessons/palace-relations).
  Count on the branch ring, with Zi at 0 and Hai at 11. From branch b, display
  b, b + 4, b + 8 and b + 6 modulo 12 in that order. These are the selected
  palace, both trines and the opposite. Resolve the palace ID by branch. An
  empty palace remains empty even when its opposite contains major stars.
- **Major star grades.** Use the 12 rows immediately after the four-transformations
  diagram and before the Life palace section in [Zi Wei Dou Shu Quan Shu, volume 2,
  revision 1963110](https://zh.wikisource.org/w/index.php?oldid=1963110&title=紫微斗數全書/卷二).
  For each of the 14 major stars at each branch, keep the seven traditional
  categories separate. The internal keys 0–6 denote Miao, Wang, De Di, Li Yi,
  Ping He, Bu De Di and Luo Xian, respectively. The UI shortens several names.
  These are textual classifications with no numerical weighting, astronomical
  brightness measurement or predictive interpretation. The reference is a
  transcription. Other editions and schools can differ.
- **Flying Si Hua.** Apply the [palace-stem convention](https://github.com/x-haose/x-iztro/blob/main/docs/content/docs/guide/concepts/mutagen.mdx)
  to the selected natal palace. The stem selects Lu, Quan, Ke and Ji from the
  existing [volume 2 mapping](ZIWEI-LAYERS.md#natal-stars-and-transformations),
  including its Geng and Ren variants. Find each target star's existing natal
  branch. A return to the source is labelled self-transformation. Applying
  the verse to a palace stem is a modern convention. The birth-year overlay
  still uses the birth stem. Neither annual nor decade roles feed this lookup.
  The [flying-star example](https://docs.iztro.com/zh_TW/learn/mutagen) describes
  a source palace stem acting on a star in the target palace. The UI uses
  outgoing and incoming solely as path directions. Some [other terminology](https://www.ez-fate.com/ziwei/learn/zh-tw/sihua/)
  classifies transformations by groups of receiving palaces. That distinction
  and interpretive effects on opposite palaces are outside this calculation.
  The app never follows paths automatically or assesses fortune.

## Boundaries and checks

The calculation consumes a decoded native chart. Unavailable charts have no
projection. An invalid selection or incomplete ring yields no report lines.
For leap months, You Bi has no resolved branch under the current rules. Wu
stem Ke therefore has no destination link. The remaining three transformations
can still be shown. An unresolved entry is excluded from incoming and self
results. The warning remains visible in those views, including when the
confirmed list is empty.

In synthetic chart Z1, Life at Bing Yin has no major star. The two trines
are Career at Wu and Wealth at Xu. Travel at Shen is opposite. Bing targets
Tian Tong, Tian Ji, Wen Chang and Lian Zhen in Fortune, Travel, Wealth and
Siblings. Switching to Career at Geng Wu gives Tai Yang transforming to Lu
in Career itself. Both Life and Spouse have Bing stems and send Tian Tong Lu
to Fortune at Chen. Fortune's incoming view shows both paths. Their target's
opposite is Wealth at Xu. The [tests](../app/src/personal/Ziwei.test.tsx) check these
placements, all 48 entries in both directions, self links, the opposite
jump, 168 grade lookups, missing data, four locales and grid/list updates.
The table tests check transcription consistency. Independent expert validation
remains open.

## Reading a natal palace

The [natal inspector](../app/src/personal/ZiweiReading.tsx) and report consumers
share [ziweiInsight](../app/src/personal/ziweiInsight.ts). This is an offline,
deterministic editorial interpretation of computed positions. No narrative
comes from saved personal events, a network service or a questionnaire.

- `ziweiFacts(chart, selected)` groups the fourteen native star IDs by branch.
  It resolves Life by palace ID 0, Body by its supplied branch, the opposite
  by +6 and the two trines by +4 and +8 modulo twelve. A selected decade or
  annual role never replaces the underlying natal placement. Each returned
  seat carries its ID, native branch, stem, major stars and resolved natal
  transformations. Unavailable charts and incomplete star rings are withheld.
- `ziweiInsight(chart, locale, selected)` reads those facts. Its `summary`
  uses [one meaning per single star or supported pair](../app/src/personal/ziweiInsightStars.ts).
  A pair has a distinct tension or dependency. For example, Zi Wei with Tian
  Fu asks what sustains a priority over time, while Zi Wei with Po Jun
  separates a goal from the method that may need replacing. Two stars do
  not imply a stronger or better outcome.
- Four editorial distinctions (decision rights, sustained effort, agreement
  and adaptation) connect each meaning to a [palace-specific consequence](../app/src/personal/ziweiInsightPalaces.ts).
  For example, the same question of authority concerns staffing in Career
  and consent in Spouse. These distinctions are writing aids, not a new
  school, strength grade or score. Health is limited to routines and time.
- Each [everyday illustration](../app/src/personal/ziweiEveryday.ts) starts
  with a situation drawn from the palace and emphasis. The complete local
  pattern (14 individual stars and 24 supported pairs) determines the
  follow-up question. A change of visiting hours between siblings can test
  whether the time commitment is sustainable for Wu Qu and Tan Lang, or
  whether the original goal is preserved for Zi Wei and Po Jun.
  The [reader](../app/src/personal/ZiweiReading.tsx) explains the source
  before the example. An empty seat can illustrate its named opposite,
  without moving its stars or repeating the interpretation. If neither
  seat has a major star, there is no example.
- `axis` explains the actual opposite placement and how the two emphases
  reinforce or qualify each other. An empty natal seat stays empty. Its
  opposite supplies context only. An empty opposite cannot confirm or
  contradict a local reading. The two `trines` retain their own names, stars
  and applications. `context` distinguishes Life and Body together, directly
  present, opposite, in a trine or outside the four seats.
- `changes` includes only [natal transformations](ZIWEI-LAYERS.md) falling
  in these four seats, plus an explicit caveat for unresolved leap-month
  targets. No palace-stem flight substitutes for a birth-year transformation.
  The inspector shows this detail with the natal Si Hua switch. Lu, Quan,
  Ke and Ji raise different considerations about support, authority,
  verifiability and recurring effort. None predicts an event.

The cited sources above support placements and tables. The everyday
interpretations are original commentary, not quotations, diagnoses or
personality findings. Human comprehension and independent specialist
validation remain open.

Run `npm run test:app -- src/personal/Ziwei.test.tsx src/personal/ziweiInsight.test.ts src/personal/ziweiReading.test.ts src/personal/ziweiLayers.test.ts`
for all twelve star-ring rotations across the twelve palaces in four
locales, controlled changes to one side of an axis, empty and withheld
evidence, birth-year transformations and inspector selection. Synthetic
rotations exercise interpretation independently of date conversion.
