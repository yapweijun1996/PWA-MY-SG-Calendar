# Zi Wei layers

Status · local research, 2026-12-27 · method `ziwei-layers/v2` · [R08](PRD.md#r08-personal-charts).

The [Zi Wei view](../app/src/personal/Ziwei.tsx) offers four independent switches in
`charts`, `mobile-charts` and `private-charts` modes. All start off. A complete [native chart](../crates/calendar-core/src/personal/ziwei.rs)
is a prerequisite. Unresolved birth time, uncertain lunar data or an unresolved
year rollover leaves the chart and its layers unavailable. The ordinary calendar
has no chart entry or layer controls.

The [pure TypeScript projection](../app/src/personal/ziweiLayers.ts) consumes the
decoded lunar year, original month and leap flag, hour branch, bureau, palaces and
major stars. It leaves every natal placement intact. Grid, list and inspector
project the same branch assignments. Layer selections are local React state.
No new birth fields, profile, network request, persistent storage or device-clock
input are involved. There is no predictive reading or expert approval.

## Natal stars and transformations

The five relevant passages in [Zi Wei Dou Shu Quan Shu, volume 2, revision 1963110](https://zh.wikisource.org/w/index.php?oldid=1963110&title=紫微斗數全書/卷二)
are the rules for Wen Chang and Wen Qu, Zuo Fu and You Bi, Tian Kui and Tian Yue,
the four transformations, and annual Tai Sui. Compare [Xin Qin Xi Yi Chen Xian Sheng
Zi Wei Dou Shu Quan Shu, volume 3](https://www.shidianguji.com/zh/book/SDZJ0170/chapter/1jvzooy7dkbhh)
at the corresponding headings. The witnesses differ. These are specific choices
for reproducible calculation, not claims of agreement between schools.

Branches run from Zi = 0 through Hai = 11, with positive modulo 12. The year
cycle starts at Jia Zi in lunar year 1984. It changes on lunar New Year.

- For ordinary lunar month M, Zuo Fu advances M − 1 positions from Chen.
  You Bi retreats M − 1 from Xu. Leap months leave both positions unavailable.
  The Life and Body policy does not determine these two positions.
- With hour branch h, Wen Chang retreats h positions from Xu. Wen Qu advances
  h positions from Chen. Both halves of Zi have h = 0.
- Tian Kui and Tian Yue use the lunar birth stem. Volume 3 and the [ordered
  correspondence under 安天魁天钺诀](https://www.ziweicn.com/ziweirumen/ziweijichu/3142.html)
  support the chosen Xin pair Wu/Yin and Bing and Ding pair Hai/You.
  The volume 2 transcription reverses the Xin animals and prints dog instead
  of rooster for Bing and Ding. Assigning the first member to Kui is a convention.
- Si Hua follows the birth **stem** in the volume 2 transformation verse.
  Each transformation marks the target star's existing branch. The four roles
  are Lu, Quan, Ke and Ji, in that order. Geng uses Tai Yang, Wu Qu, Tai Yin
  and Tian Tong. Volume 3 differs in the last two positions. Ren uses Tian Fu
  for Ke. A [different mapping](PERSONAL-CHARTS-RESEARCH.md#leap-months-and-transformations)
  uses Zuo Fu. For Wu, Ke depends on You Bi and is withheld on leap months.
  Hour-based and other independently resolved transformations remain visible.

## Da Xian and Liu Nian

For the decade start we select the [Life-first convention](https://www.aizhanxing.com/wiki/eastern/ziwei-timing.html)
and use the [lunar New Year boundary and nominal age](https://13th.wedopr.com/guide/daxian-liunian/).
Volume 3, 安大限訣, describes a different start in a palace adjacent to Life.
The selected convention is a documented alternative. No comparison with
actual outcomes follows from choosing it.

- Birth is sui age 1. Each lunar New Year increments it, independent of the
  birthday, Li Chun or January 1. The year selector takes a **lunar year label**.
  No Gregorian date or instant is inferred, including for future labels.
- For bureau k, start Life at sui age k. The twelve ten-year periods have
  inclusive sui range k + 10i through k + 10i + 9, for i = 0 through 11.
  Move i branches forward or backward from natal Life. The traditional grouping
  assigns forward to yang-year men and yin-year women, reverse to yin-year
  men and yang-year women. Direction is an explicit comparison choice. The app
  neither collects nor infers gender. Until a direction is selected, no decade is drawn.
- For selected lunar year Y and birth lunar year B, sui age is Y − B + 1.
  Selectable years run from B through B + k + 118, covering the years before
  the first decade and one full circuit. Before age k no active period is shown.
  This is an arithmetic view of year labels, independent of supported birth dates.
- Annual Life follows the year's Tai Sui branch. The remaining eleven annual
  roles follow the [reverse natal palace sequence](PERSONAL-CHARTS-RESEARCH.md#coordinate-system-and-dependencies).
  A missing year leaves annual roles and active-decade marking unset. Natal
  transformations stay fixed. Annual transformations, childhood limits,
  monthly cycles and alternative calendar boundaries are outside this layer.

## Comparing palace roles

The [branch comparison](../app/src/personal/ZiweiCompare.tsx) uses the same
selected lunar year for the decade and annual layers. Turning on either
layer exposes the year selector. A direction by itself displays the twelve
age ranges, one per natal position. A selected year and direction together
identify the active decade, provided the first decade has begun.

Take the selected decade's natal position as decade Life. The [decade
rotation example](https://vlee0610.pixnet.net/blog/posts/3036345968) starts
at Chen and places Siblings at Mao, Spouse at Yin and Parents at Si. See also
the [three-layer arrangement](https://ziwei-tw.com/learn/twelve-palaces/).
These are documented conventions rather than independent historical proof.
For a Life branch L and a fixed branch b, the role index is (L − b) modulo
12 in the existing Life-to-Parents sequence. This order holds for both
directions of decade travel. The annual calculation uses its own Life branch.

Each row compares one fixed branch. The buttons above the table select
natal, decade and annual Life when available. The compact view includes the
selection and available Life positions. Opening the [path inspector](ZIWEI-DEPTH.md#following-a-path)
instead focuses it on the four related positions and any additional highlighted
flight endpoint. The full view lists all twelve. Unavailable layers have no
column. The age ranges on the chart show when each position hosts decade Life.
The decade role badge gives its role in the selected period. No stars rotate,
and these role labels do not introduce decade or annual transformations.

## Checks and limits

[Synthetic arithmetic tests](../app/src/personal/ziweiLayers.test.ts) compare all ten
birth stems, leap-month suppression, all five bureau starts, both directions,
every age in each circuit, invalid selections and pre-1984 wraparound.
[View tests](../app/src/personal/Ziwei.test.tsx) cover build isolation, selection
and removal, grid/list agreement, four locales and overlaps. Run locally with
`npm run test:app -- src/personal/Ziwei.test.tsx src/personal/ziweiLayers.test.ts`.

For [Z1](PERSONAL-CHARTS-RESEARCH.md#coordinate-system-and-dependencies), Life is
at Yin and the first decade covers ages 6 to 15. Lunar year 2039 is age 16.
The next decade falls at Mao (Parents) forward and Chou (Siblings) in reverse.
Annual Life falls independently at Wei (Friends). The Yin row reads Life,
Siblings and Health in the forward comparison. Reverse direction changes
only the middle role to Parents. These are reproducible
synthetic examples. Independent chart review, local convention review and
translation review are still open.
