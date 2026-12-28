# BaZi and Zi Wei Dou Shu method research

Research record · 2026-12-26 · [R08](PRD.md#r08-personal-charts) ·
[PC-02 through PC-05 and PC-08](PERSONAL-CHARTS-PLAN.md).
This record compares documented conventions, arithmetic and software behavior.
No method has been selected for public use. The worked examples use synthetic
inputs. None is a reviewed personal chart or evidence of predictive validity.

## Suggested first experiment

Build two **independent** sets of expected results on paper before implementing
the [private runtime](PERSONAL-CHARTS-ARCHITECTURE.md). Share the resolved civil
birth interval and the provenance of its calendar inputs. A chart must still
work when the other chart lacks a required source.

| Decision | Candidate for the first private comparison | Keep open |
| --- | --- | --- |
| Clock | Confirm the recorded local civil time against a pinned historical zone | Solar time needs a reviewed place, coordinate precision and a separate rule for date rollover |
| BaZi | Li Chun instant for the year, twelve jie instants for months, midnight for the civil day | Check late Zi day and hour bases independently. Withhold disputed fields until reviewed |
| Zi Wei | Lunar-year context, ordinary months first, fourteen principal stars only | Compare three leap policies for locating Life and Body. Do not silently apply the choice to all stars |
| Interpretation | Expose the selected rule, evidence and omissions | Separate review for four transformations, cycles, strength, useful elements and readings |

Use exact editions or configurations in comparisons. A label such as “traditional”
or a software option called “sect 2” cannot identify a lineage or resolve a dispute.

## 1. Time and place in Malaysia and Singapore

A birth record supplies a civil label. Resolve it to an interval of instants before
any chart rule. The initial comparison covered 1982–2025. The [extended range](CHART-RANGE.md)
uses historical transitions. For this comparison use an explicit +08 offset. Never extrapolate
it to an unreviewed date. Test Singapore, peninsular Malaysia and East Malaysia independently.

**Clock experiment.** Use 2024-02-10 09:25 at each illustrative city. With east
longitude in degrees, local mean solar minutes equal civil minutes plus four
times longitude minus the offset in minutes. For apparent solar time add the
equation of time. Using the [NOAA approximation, p. 1](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF),
day 41 of 366 and the fractional local hour gives about −14.14 minutes.
The coordinates come from the [calendar's city examples](../app/src/domain/capitals.ts).
Results below are rounded for reading. Use unrounded bounds in any future rule.

| Example | Civil | Local mean | Apparent, approximate |
| --- | --- | --- | --- |
| Singapore, 103.85° E | 09:25 巳 | 08:20 辰 | 08:06 辰 |
| Kuala Lumpur, 101.69° E | 09:25 巳 | 08:12 辰 | 07:58 辰 |
| Kota Kinabalu, 116.07° E | 09:25 巳 | 09:09 巳 | 08:55 辰 |

The third row discriminates between mean and apparent time. A longitude-only
adjustment cannot be labelled true solar time. A state capital is unsuitable
as a silent birthplace proxy. An optional solar shift changes the local clock
used to classify the hour. Do not shift the physical birth instant a second
time when comparing it with a solar term. If a shift crosses midnight, make
the day convention explicit for each consumer.

## 2. BaZi calculation choices

### Separate year and month from the lunar calendar

[HKO's year explanation](https://www.hko.gov.hk/en/education/astronomy-and-time/time-service/00506-what-year-is-it-today.html)
distinguishes its first-lunar-month boundary from Li Chun usage in fortune
traditions. [HKO tables 2–5](https://www.hko.gov.hk/tc/gts/time/stemsandbranches.htm)
supply the sexagenary sequence, hour ranges and stem mappings. Those tables
do not decide every boundary. Compare the [project's historical sources](TONG-SHENG-RULE-FIELDS.md)
and the [6tail computation](https://github.com/6tail/lunar-javascript/blob/54aca81d313da4a0aa89d8c0f355f3bd2f0cd0bd/lunar.js#L656-L788).

Candidate numeric convention, using nonnegative modulo. Stem 0 is 甲, hour
branch 0 is 子. Solar month index 0 is 寅. The twelve changes start at 315°
and advance 30° each, from 立春 through 小寒. Intervening principal terms
do not advance the month. Use the solar year's stem after resolving its boundary.

| Field | Candidate arithmetic or prerequisite |
| --- | --- |
| Year | Use the most recent reviewed Li Chun. For effective Gregorian year Y, cycle index is (Y − 1984) mod 60, with 甲子 as zero. |
| Month | For solar month m in 0–11, branch is (2 + m) mod 12. Stem is (2 × (yearStem mod 5) + 2 + m) mod 10. |
| Day | Apply the chosen rollover, then use the [civil D60 anchor](../app/src/domain/day-cycle.ts) at 2000-01-07. Avoid converting the date through the device zone. |
| Hour | For local minute t in 0–1439, h = floor((t + 60) / 120) mod 12. Stem is (2 × (basisDayStem mod 5) + h) mod 10. Store the stem basis separately from the displayed day. |

**Counterexample B1.** In the [JPL-derived fixture](../tests/fixtures/solar-terms-jpl-1900-2100.csv)
the 2024 crossing at 315° is JD 2460344.852171 UT1, approximately 16:27
on February 4 at +08. [HKO's February row](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2024e.pdf)
and the [local HKO test rows](../tests/fixtures/chinese-hko-2023-2025-2028.csv)
place lunar New Year on February 10. Both the solar year and month can change
at one crossing while the lunar date stays fixed.

| Local input, 2024 | Year / month under candidate | Lunar context |
| --- | --- | --- |
| Feb 4, 15:30 | 癸卯 / 乙丑 | Previous lunar year, month 12 day 25 |
| Feb 4, 16:27 | Withhold both inside the uncertainty window | Same lunar date |
| Feb 4, 17:30 | 甲辰 / 丙寅 | Same lunar date |
| Feb 4, unknown | Withhold year, month and hour. Midnight convention retains 戊戌 day. | No single Zi Wei placement |
| Feb 10, 00:30 | 甲辰 / 丙寅 | New lunar year, month 1 day 1 |

Do not use a rounded display minute to decide equality. Test immediately before,
at and after the reviewed boundary in a zero-error synthetic model and at both
edges of the error interval in the real model. UT1 and UTC need an explicit
conversion and uncertainty allowance. The existing ±20 minutes is a screening
window. No accuracy guarantee follows from that choice.

### Late Zi is two decisions

[三命通會, 論時刻](https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v6o9bz7lf)
assigns the two halves of 子 to different days. It does not by itself settle
the stem used for the whole hour. In the pinned 6tail source the
[day getter](https://github.com/6tail/lunar-javascript/blob/54aca81d313da4a0aa89d8c0f355f3bd2f0cd0bd/lunar.js#L5658-L5734)
can change the displayed day while the hour calculation retains the advanced
day stem. See the [paired tests](https://github.com/6tail/lunar-javascript/blob/54aca81d313da4a0aa89d8c0f355f3bd2f0cd0bd/__tests__/EightChar.test.js#L12-L51).

**Counterexample B2.** 1988-02-15 23:30 local civil time, no solar correction.

| Comparison | Displayed day | Basis for hour stem | Hour |
| --- | --- | --- | --- |
| Midnight with each half derived from its civil day, project hypothesis | 庚子 | 庚 | 丙子 |
| 6tail default sect 2 | 庚子 | 辛 | 戊子 |
| 6tail sect 1 | 辛丑 | 辛 | 戊子 |

Only the last two rows are 6tail expectations. The first is an independently
derived combination of D60 and HKO table 5. For test coverage repeat at 22:59,
23:00, 23:59, next-day 00:00, 00:59 and 01:00. A different day stem changes
the day master and dependent relationships. A different hour alone does not
change the day master. Under a 23:00 rollover, an unknown time can also make
the day pillar unstable.

### Interpretive traditions need different evidence

These are analytical emphases found in texts. They overlap, and no claim is
made that they exhaust modern schools. Keep an author's text distinct from
a later commentary. The same eight characters can support several readings.

| Lens | What a reviewer must reconstruct | Common implementation error |
| --- | --- | --- |
| 月令格局 · [子平真诠, 论用神](https://www.shicihui.com/books/zipingzhenquan/224505.html) | Determine the month command and relationship to the day stem, then inspect revealed stems, combinations and exceptions such as 建禄 | Reducing the structure to whichever element occurs most often |
| 旺衰扶抑 · [滴天髓阐微, 体用 and 强弱](https://taijige.com/classics/ditiansui-chanwei-03) | Identify what is supported or restrained, roots, seasonal strength, transformations and exceptional cases | Assigning fixed weights to every stem and branch or assuming all extreme cases need opposite treatment |
| 寒暖燥湿 and 调候 · [窮通寶鑑, 三春乙木](https://zh.wikisource.org/zh-hant/窮通寶鑑) | Identify the day stem in its seasonal context, relevant warming and moisture relationships and the author's conditions | Treating the birth city's weather as the text's seasonal model or equating an absent element with a remedy |

For the same synthetic 乙 day in 寅 month, a structure review first asks which
month relationships are effective, a strength review looks for support and
drain across the chart, and a seasonal review asks about residual cold and
moisture. Two inputs alone cannot produce a final recommendation. Store scope,
edition, dependencies and exceptions for each reading. Do not merge the
different meanings of 用神 into a single score or a claim about future events.

## 3. Zi Wei placement, from month and hour to stars

**Text witnesses.** Use [紫微斗數全書, volume 2, revision 1963110](https://zh.wikisource.org/w/index.php?oldid=1963110&title=紫微斗數全書/卷二)
for 安身命例, 安十二宮例, 起五行寅例, the Na Yin sequence and the two star groups.
Read alongside [新鋟希夷陳先生紫微斗數全書, volume 3](https://www.shidianguji.com/zh/book/SDZJ0170/chapter/1jvzooy7dkbhh),
especially the opening, five bureau verses and 安天府圖. The two online
transcriptions may share ancestry. They are not two independently worked charts.
Compare iztro v2.7.1's [palace logic](https://github.com/SylarLong/iztro/blob/v2.7.1/src/astro/palace.ts),
[anchor calculation](https://github.com/SylarLong/iztro/blob/v2.7.1/src/star/location.ts)
and [major star groups](https://github.com/SylarLong/iztro/blob/v2.7.1/src/star/majorStar.ts).
The formulas below describe a candidate, not an edition-independent standard.

### Coordinate system and dependencies

1. **Calendar facts.** Obtain original lunar year, month, leap flag and day,
   plus the selected hour branch. Record any derived effective month separately.
   For this exercise use the lunar year stem. Do not borrow the BaZi solar year.
2. **Palace ring.** Positions 0–11 run 寅卯辰巳午未申酉戌亥子丑. This differs
   from the hour index h, which starts at 子. With effective month M starting
   at 1, Life = (M − 1 − h) mod 12 and Body = (M − 1 + h) mod 12. Starting
   at Life, subtract successive offsets for 命、兄弟、夫妻、子女、财帛、疾厄、
   迁移、交友、官禄、田宅、福德、父母. Body is an additional marker.
3. **Bureau.** Derive the first palace stem at 寅 from the selected year stem
   using the five-tiger correspondence. Advance one stem per position. The Na
   Yin element of the **Life palace stem and branch** gives water 2, wood 3,
   metal 4, earth 5 or fire 6. Never substitute the day's Na Yin or a simple
   element count. Validate the full sixty-pair relationship independently.
4. **Anchors.** For lunar day d and bureau k, take q = ceil(d / k), r = qk − d.
   From 寅 advance q − 1, then add r if it is even or subtract r if odd. Reduce
   modulo 12 to obtain Zi Wei position z. Tian Fu position f = (−z) mod 12.
   These coincide exactly at 寅 and 申 in this convention.
5. **Principal stars.** Apply the following signed offsets in the same ring.
   Each star has one position. Two stars can share a position. An empty position
   is valid only after resolving the entire applicable placement set.

| Anchor | Stars in offset order | Offsets |
| --- | --- | --- |
| z | 紫微, 天机, 太阳, 武曲, 天同, 廉贞 | 0, −1, −3, −4, −5, −8 |
| f | 天府, 太阴, 贪狼, 巨门, 天相, 天梁, 七杀, 破军 | 0, +1, +2, +3, +4, +5, +6, +10 |

**Worked example Z1.** Singapore 2024-02-10 00:30, civil clock, regular lunar
month 1 day 1, 甲辰 year. Under B1 and midnight D60 the BaZi comparison is
甲辰 / 丙寅 / 甲辰 / 甲子. For Zi Wei, M = 1 and h = 0 give Life and Body
at 寅. The Life stem is 丙 and the 丙寅 Na Yin is fire, giving k = 6.
With q = 1 and r = 5, z = 7 (酉) and f = 5 (未). This agrees with the fire
bureau first-day example for Zi Wei in both text witnesses. Using the offsets
above gives the following derived projection.

| Position | Palace | Principal stars |
| --- | --- | --- |
| 寅 | 命, also 身 | None |
| 卯 | 父母 | None |
| 辰 | 福德 | 天同 |
| 巳 | 田宅 | 武曲, 破军 |
| 午 | 官禄 | 太阳 |
| 未 | 交友 | 天府 |
| 申 | 迁移 | 天机, 太阴 |
| 酉 | 疾厄 | 紫微, 贪狼 |
| 戌 | 财帛 | 巨门 |
| 亥 | 子女 | 天相 |
| 子 | 夫妻 | 天梁 |
| 丑 | 兄弟 | 廉贞, 七杀 |

This is a derivation for review, not a reference fixture. It exposes two
legitimate empty palaces. The [visual mockups](../design/personal-charts/README.md)
are separate compositions. In particular, the sample pairing of 紫微 and 天府
cannot be copied to an arbitrary corner of a fixed-branch grid.

### Five-bureau cross-check

On 2026-12-26 a read-only comparison enumerated five bureaus × days 1–30.
For each pair, locate **all** occurrences of its day label in that bureau's
[online transcription of the five diagrams](https://taijige.com/classics/ziwei-doushu-quanshu-juan-2).
Require exactly one occurrence matching the computed branch. Preserve duplicate
entries. Using just the first entry would conceal a conflict.

| Bureau | Unique matches / 30 | Exceptions in that transcription |
| --- | --- | --- |
| Water 2 | 30 | None observed |
| Wood 3 | 28 | Day 5 missing, calculated 寅. Day 9 appears in both 辰 and 寅, calculated 辰. |
| Metal 4 | 29 | Day 30 missing, calculated 亥. |
| Earth 5 | 30 | None observed |
| Fire 6 | 30 | None observed |

Total **147 unique agreements, two missing, one ambiguous**, zero uniquely
different placements. This compares the Zi Wei anchor only. It gives no chart
accuracy percentage. The [other online diagrams](https://zh.wikisource.org/zh-hant/紫微斗數全書/卷二)
show similar gaps in the wood and metal rows. Check a legible independent print
or manuscript and a second human derivation before resolving them. Do not
fill missing historical entries from the formula being evaluated.

### Leap months and transformations

**Counterexample Z2.** [HKO fixture](../tests/fixtures/chinese-hko-2023-2025-2028.csv)
dates 2023-04-05 and 04-06 correspond to leap month 2, days 15 and 16. For
08:30 civil time, h = 4 (辰). Compare the volume 2 and 3 opening examples
with [iztro's leap switch](https://github.com/SylarLong/iztro/blob/v2.7.1/src/utils/index.ts#L96-L113).
The comparison concerns Life and Body only.

| Rule for leap month | Day 15 effective month, Life / Body | Day 16 effective month, Life / Body |
| --- | --- | --- |
| Whole leap month counted as next for these anchors, text witnesses | 3, 子 / 申 | 3, 子 / 申 |
| Split after day 15, fixLeap enabled | 2, 亥 / 未 | 3, 子 / 申 |
| Keep original number, fixLeap disabled | 2, 亥 / 未 | 2, 亥 / 未 |

A policy change can alter the Life stem, bureau and both star groups. Retain
the original lunar date. Establish the effective month for each consumer,
including any year carry, before supporting the affected case. Do not merge
a placement from one method with the palace set of another.

**Counterexample Z3.** In the volume 2 transformation verse for 壬, the third
target (化科) is 天府. In the [iztro v2.7.1 mapping](https://github.com/SylarLong/iztro/blob/v2.7.1/src/data/heavenlyStems.ts#L72-L76)
it is 左辅. Both comparisons have 天梁 for 禄, 紫微 for 权 and 武曲 for 忌.
The software target needs an auxiliary star outside the fourteen. A principal-only
release cannot promise a complete transformation overlay. Record the full table,
required star set and configuration per method and review each of the ten stems.
The textual difference alone does not establish the names or beliefs of whole schools.

## 4. Evidence needed before acceptance

| Gate | Cases to withhold from the implementer as independent checks |
| --- | --- |
| PC-02 time and PC-03 lunar | Distinct locations on both sides of a clock threshold. Ordinary and leap versions of the same month. Lunar New Year before and after Li Chun. Unknown time and calendar coverage edges. |
| PC-04 BaZi | All 528 jie in 1982–2025 with independent uncertainty review, all 60 days and hour transitions, three B2 alternatives, 100 day-stem and comparison-stem pairs before enabling Ten Gods. |
| PC-05 Zi Wei | Independently reconstruct all 150 anchor cases, verify the 12 anchor reflections and both star groups, 12 months × 12 hours and leap variants, empty palaces, coincident Life and Body, and unknown-hour refusal. |
| PC-08 sources | Record edition, section or image page, transcriber, permissions, rule version, expected intermediate values and independent reviewer. Keep unresolved readings separate. Do not copy an online table into a release pack. |

Recompute with a second reviewer who has not seen these derived answers.
The traditional texts document conventions. The astronomy and lunar fixtures
test calendar inputs. Software comparisons identify implementation choices.
None of these substitutes for the other two or validates predictions.
