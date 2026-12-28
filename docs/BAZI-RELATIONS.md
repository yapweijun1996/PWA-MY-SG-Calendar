# BaZi pillar relations and month-pattern evidence

**R08.7 · BZ-LINK-1 · opt-in cultural study.** The
[depth panel](../app/src/personal/BaziDepth.tsx) and its opt-in report use
[one summary](../app/src/personal/baziRelationsSummary.ts). Each match names
the actual year, month, day or hour positions. The result is a comparison of
characters. It supplies no prediction, compatibility score or advice.

## Shared rules

The [pure functions](../app/src/personal/baziRelationsRules.ts) take zero-based
stem or branch IDs. Their scope follows these chapters of *San Ming Tong Hui*,
volume 2. The links point to transcriptions. The app needs no external lookup.

| Reference | Matching convention |
| --- | --- |
| [Five stem associations](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/025/) | 甲己 Earth, 乙庚 Metal, 丙辛 Water, 丁壬 Wood, 戊癸 Fire |
| [Six combinations](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/026/) | 子丑, 寅亥, 卯戌, 辰酉, 巳申, 午未 |
| [Three-branch groups](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/027/) | 申子辰 Water, 亥卯未 Wood, 寅午戌 Fire, 巳酉丑 Metal |
| [Six harms](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/030/) | 子未, 丑午, 寅巳, 卯辰, 申亥, 酉戌 |
| [Xing](https://www.qj.hk/jingdian/book/443/13118.html) | 子卯, the pairs within 寅巳申 and 丑戌未, and repetitions of 辰, 午, 酉 or 亥 across distinct positions |
| [Six clashes](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/032/) | Branches six steps apart, e.g. 子午 |

- `stemCombination(a, b)` gives the associated element in Wood, Fire, Earth,
  Metal, Water order or `null`. Wood is zero. Test explicitly against `null`.
  An association never changes a stem or its element.
- `branchRelations(a, b)` returns all applicable IDs in the order `combine`,
  `clash`, `punish`, `harm`. Both functions are symmetric. An invalid index
  yields no match. Always pass **different positions**, even for repeated
  branch values. The annual, monthly, daily and hourly positions give at
  most six unordered comparisons, including nonadjacent ones.
- `trines` supplies the four triples and their element IDs.
  `punishmentGroups` supplies two triples. The app compares membership,
  leaving directional readings and the competing names of the two Xing
  groups aside. For example, 巳申 is both a combination and a Xing pair.
  It cannot establish the full 寅巳申 group without 寅. The 子卯 pair and
  repeated-branch cases have separate labels.
- A complete group requires three **distinct** members. Repeated witnesses
  retain their pillar names but create no extra group. With two distinct
  members of a trine, the view identifies the absent member. Missing birth
  data makes that group unresolved. No partial transformation is inferred.

## Evidence and limits

The [month-pattern screen](../app/src/personal/baziDepthRules.ts) retains
[BZ-MONTH-1](BAZI-DEPTH.md). It lists each exposed month stem with every
year, month or hour position where it appears and its relationship to the
day master. Repeated appearances of one stem count once for the candidate
gate. A peer month, an unexposed principal or multiple distinct exposures
still withhold a single pattern. The day stem is the reference and cannot
supply its own exposure.

[Zi Ping Zhen Quan, On changes of the useful god](https://www.chenshupaipan.com/books/5/3879.html)
discusses other exposures and branch combinations that can change a reading.
The screen identifies links involving the month branch and adds a review
notice when that branch participates in a full trine. It retains the original
month command. No automatic transformation, cancellation, pattern override,
hidden-stem pairing, stem clash or strength adjustment is applied. These
choices are a limited project convention. Practitioner review remains open.

A missing or uncertain hour stays absent. Known positions can still supply
a pair or all three members of a group. The UI lists skipped positions and
reasons. Fewer than two usable positions produce an explicit insufficient-data
message. The chart needs all four valid pillars and consistent Ten Gods for
pattern, strength and balancing candidates. Replacing the result closes the
depth panel. Report notes require separate consent. No new storage, profile
fields, tracking or network requests are introduced.

## Verification

Run the focused suites at the repository root.

```sh
npm run test:app -- src/personal/baziRelations.test.ts src/personal/baziDepth.test.ts src/personal/baziStrength.test.ts src/personal/report.test.ts
node scripts/check-chart-design.mjs
```

[Tests](../app/src/personal/baziRelations.test.ts) compare all 100 ordered
stem inputs and 144 ordered branch inputs with explicit tables. Additional
cases cover all four trines, both three-way Xing groups, overlap, repeated
positions, incomplete evidence, month-pattern review, consent reset and
report parity across four locales. Browser, device, language and assistive
technology reviews are separate.
