# BaZi depth · BZ-MONTH-1

**R08.7 · opt-in research implementation.** This version compares hidden stems,
month structure, day-master support and one narrow balancing hypothesis. Its
decision rules are a project convention awaiting independent review. They do
not establish a person's character, future events or recommended actions.

## Sources and limits

- [Hakka Affairs Council research report, p. 47](https://cloud.hakka.gov.tw/site/hakka/public/Attachment/322010382571.pdf#page=47)
  records hidden-stem membership. [Gengxu Academy, section 2.3](https://academy.gengxutang.cn/learn-bazi-2-3)
  distinguishes the principal stem and other constituents. Secondary order
  varies, including the [6tail comparator for Si](https://github.com/6tail/lunar-javascript/blob/54aca81d313da4a0aa89d8c0f355f3bd2f0cd0bd/lunar.js#L4791-L4804).
  Only the first entry has priority in this study. No strengths are assigned.
- [Zi Ping Zhen Quan, On the Useful God](https://zhuanyunpan.com/library/zi-ping-zhen-quan/lun-yong-shen)
  relates the day stem and month command to structure. [On gaining or losing the season](https://www.zhaosir.online/Books/BookChapterDetail.aspx?did=263)
  discusses roots and counterexamples to a purely seasonal judgment.
- [Di Tian Sui Chan Wei, Body and Function](https://luckclub.cn/pdf/bazi/007.pdf#page=58)
  discusses support and restraint, including exceptions at extremes. The
  balancing candidates below are conditional illustrations. This use of
  Yong Shen differs from the month-command usage in the structure discussion.

The sources establish concepts. They do not validate the exact gates below.
The interface includes original brief descriptions. No source text, downloaded
tables, third-party library or remote lookup is needed at runtime.

## Rules and refusal cases

The [shared calculation](../app/src/personal/baziDepthRules.ts) supplies both
the [interactive view](../app/src/personal/BaziDepth.tsx) and the plain-text
report projection. It consumes the existing Rust pillar and Ten Gods IDs.
It never recomputes birth time or changes an underlying pillar.

1. Expand known branches in year, month, day, hour order. Mark an unresolved
   pillar explicitly. If any pillar or required visible relationship is
   missing, stop after this partial inventory. No hidden stem counts as
   an extra visible pillar.
2. Compare distinct stems hidden in the month branch with the exposed
   **year, month and hour** stems. A single exposed principal gives its
   existing Ten Gods relationship as an ordinary pattern candidate.
   Withhold that candidate for a peer month, a hidden principal or multiple
   distinct exposures. Repeated exposure of the same stem counts once.
3. Run a separate, unweighted support screen. A month supports when its
   principal element equals or generates the day element. A root here
   means any stem in a branch shares the day element. Only non-day visible
   stems count as external support, using the same element or its generator.
   A stronger tendency needs month support, at least one root and one or
   two external supports. A weaker tendency needs an unsupported month, no
   root and exactly one external support. Otherwise withhold the tendency.
4. For the stronger case, consider a **visible** output element as Yong Shen.
   Consider the element it generates as Xi Shen only if present. For the
   weaker case, consider a **visible** resource as Yong Shen. Peer support
   would require additional evidence beyond the day stem. The current
   weak gate and single resource leave that companion unresolved.
   Never fill a missing element by assumption. An unresolved tendency or
   absent required visible element withholds both candidates.

These are independent observations. Withholding a conventional structure can
coexist with a conditional support observation. No transformation, clash
override, exceptional pattern, seasonal remedy, compatibility score or
whole-chart verdict is implemented. The choices are not universal school rules.

## Interaction and verification

The layer begins closed and drops consent when the chart is replaced.
The report consumer must obtain its own opt-in before including any reading.
All explanations use the app's four locales, shared chart colors and existing
stem, element and Ten Gods names. No profile or opt-in is persisted.

Run `npm run test:app -- src/personal/baziDepth.test.ts` for the
[focused cases](../app/src/personal/baziDepth.test.ts). They cover all twelve
branch inventories, a peer month, exposed and competing stems, ambiguous
support, invalid or partial inputs, four-language fallback, report parity
and renewed consent. The Z1 example leaves the peer structure open and
shows Fire and Earth as conditional candidates under this screen only.
Synthetic tests establish software behavior. Independent practitioner,
language, device and screen-reader reviews remain separate.

## Reading the visible stems

The [plain-language reading](../app/src/personal/BaziReading.tsx) and
[combined chapter](../app/src/personal/ChartSynthesis.tsx) share the
[day and relationship checks](../app/src/personal/baziReadingRules.ts).
These apply before any optional depth analysis. A valid day pillar carries
no Ten God for itself. With an unresolved day, readers can still identify
stable pairs. Other missing pillars or contradictory relationships leave
local gaps. The five element directions and the two polarity cases follow
the [existing protocol](../app/src/personal/protocol.ts).

## Chart-specific interpretation

The [evidence projection](../app/src/personal/baziInsightFacts.ts) reads
validated known pillars only. The day is the reference. A non-day row with
a contradictory visible relationship or an hour inconsistent with its declared
basis contributes no hidden stems, roots or links. The verified hour basis
may legitimately differ from the day under a late Zi convention. The month
and day principals follow the first entry in the shared hidden-stem table.
Hidden relationships use the same stem comparison as visible relationships.
An elemental root can have the opposite polarity. In particular, a root in
the month branch does not by itself make that element the month command.

The [reading](../app/src/personal/baziInsight.ts) shares its factual output
and interpretation in all four locales with report consumers.
The [work analysis](../app/src/personal/baziInsightWork.ts)
first looks for an actual visible controller and a supporting stem. It can
then describe both restraint and the indirect generation path through the
supporting stem. A third visible output or wealth stem can change that
interpretation. In its absence, the seasonal relationship and roots
distinguish support in the day branch, support elsewhere and no known root.
Other combinations consider output, resources, responsibility, learning
and peers in relation to one another. The display order selects one
interaction for discussion. No classical pattern follows from a path alone.

The [everyday illustrations](../app/src/personal/baziEveryday.ts) use the
same interaction as the work reading. With only one distinct verified
non-day role in the visible stems, the reading keeps its locations, theme
and known roots but omits the work example and follow-up check. Repeating
one role does not add another. When the only roles are Seven Killings and
Direct Officer, the example compares urgent cover with ongoing duties.
The budget and approval example requires visible wealth and authority.

The relationship paragraph compares the month and day branches. A clash
or combination gets an explicit explanation. Otherwise the two principal
elements supply the direction. An incomplete Xing group stays partial.
The resources paragraph distinguishes visible markers from elements
present only in verified branches. An unresolved hour cannot prove that an
element is absent from a complete chart. Illustrations of workload, joint
decisions and control of resources are interpretive possibilities. They
are neither calculations of personality nor guidance on money or outcomes.

For a Ji Chou day with Yi Hai year and Bing Xu month, Yi Wood restrains
Ji Earth and generates Bing Fire, which generates Ji Earth. Both Xu and
Chou contain Earth. Ding Fire inside Xu supplies a Fire root, while Wu
Earth is the month principal. Without an hour this leaves the Chou, Xu,
Wei group incomplete. At 11:30 and 13:30 Singapore civil time on 1995-10-25,
both Geng Wu and Xin Wei add Metal that restrains Yi Wood. Geng (Hurting
Officer) invites a check for gaps in the standard versus missed steps. Xin
(Eating God) invites a check that a learned method still works under
different conditions. Wei also completes the branch group, but that fact
does not select an illustration or predict an event. A Ren Shen hour
supplies visible wealth and a competing restraint on Bing instead. No
hour is inferred from the other pillars.

The same component appears in the single-person report and each on-screen
partner disclosure. It creates no new export choice or storage.
Run `npm run test:app -- src/personal/baziReading.test.ts src/personal/report.test.ts`
for [focused contrasts](../app/src/personal/baziReading.test.ts),
four-language checks, missing data, repeated evidence and report rendering.
