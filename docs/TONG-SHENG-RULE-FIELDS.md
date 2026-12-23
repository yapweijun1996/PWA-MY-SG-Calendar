# Tong Sheng rule-based fields: algorithms, sources and test vectors

**Status (2026-12-23): research only. Nothing is enabled, approved, implemented or cleared by this file.** It extends [the rule register](TONG-SHENG-RULE-RESEARCH.md) and [the interface record](TONG-SHENG-INTERFACES.md) and does not repeat them. Scope: year, month and day pillars, 冲煞, 建除十二神, 黄道黑道 (值神), 二十八宿, 吉时 and 宜忌. 五行, 纳音, 吉神方位, 胎神占方 and 彭祖百忌 are researched separately. No Malaysian or Singaporean printed 通胜 was compared.

Conventions: stems 甲=0 to 癸=9; branches 子=0 to 亥=11; `mod` is non-negative; dates are +08:00 civil dates. "XJ-n" is volume n of 《欽定協紀辨方書》 (四庫全書本).

## Summary matrix

| Field | Already in repo | Added here | Main variants | Confidence | Can ship? |
| --- | --- | --- | --- | --- | --- |
| 年柱 | `JieDate`/`JieInstant`, 立春 only | 正月初一 variant sourced | 立春 vs 正月初一; date vs instant | High arithmetic | Deterministic after owner choice |
| 月柱 | 节 months, 五虎遁 | Printed 节 header; vectors | 节 vs lunar month | High | Deterministic after owner choice |
| 日柱 | D60, midnight | Classical midnight passage | Midnight vs 23:00 | High arithmetic, medium convention | D60 already shipped |
| 冲煞 | Branch 冲, animal, daily 煞 | 正冲 stem rule (comparator only) | Stem in bracket; daily 煞 basis | 冲 high; stem low; 煞 medium | 冲 yes; 煞 and stem need reviewer |
| 建除 | A3 | 淮南子 second source; 29 printed days agree | 节 vs lunar month; 玉匣记 rating | High | Deterministic |
| 值神 | A5 | 星历考原 and 玉匣记; 29 printed days agree | Alternative names | High | Deterministic |
| 二十八宿 | C1 | 玉匣记 吉凶 list; 伏断 table | Unsourced epoch; 27-lodge methods elsewhere | Medium-high label, medium-low rating | Label yes; rating needs reviewer |
| 吉时 | Two-hour intervals only | **Sourced hourly rule and printed 60-day table** | Path only vs composite; late 子 | High for marks, medium for one-word verdict | Deterministic after owner choice |
| 宜忌 | Monthly subset (B2, B3) | **Printed 12-month × 60-day tables as oracle; 2 gaps in B2** | Monthly model vs annual overlays; other editions | Medium | Needs expert reviewer |

## Sources opened

Wikisource revisions were retrieved through the MediaWiki API; scan pages were rendered and read visually. PDF page numbers are one-based viewer pages.

| ID | Work and section | URL |
| --- | --- | --- |
| XJ-07 | 义例五: 黄道黑道, 起例 of hour gods, 五不遇时, 旬空, 路空 | [rev 787345](https://zh.wikisource.org/w/index.php?oldid=787345) |
| XJ-10 | 宜忌, 宜忌等第表, 铺注条例 | [rev 787351](https://zh.wikisource.org/w/index.php?oldid=787351) |
| XJ-30 | 月表, 十一月 (子月). In the scan item for vols 29–30 | [PDF p.72–133](https://archive.org/download/06056522.cn/06056522.cn.pdf#page=72) |
| XJ-32 | 日表, 六十日时辰定局. In the scan item for vols 31–32 | [PDF p.70 onward](https://archive.org/download/06056523.cn/06056523.cn.pdf#page=70), [rev 787378](https://zh.wikisource.org/w/index.php?oldid=787378) |
| XJ-34 | 利用: 用时法, 立春 and year gods | [rev 787382](https://zh.wikisource.org/w/index.php?oldid=787382) |
| XJ-36 | 辨讹: 伏断日 and 伏断时 | [rev 627179](https://zh.wikisource.org/w/index.php?oldid=627179) |
| KY-1, KY-5 | 《御定星历考原》 卷1 (五虎遁, 五鼠遁), 卷5 (黄黑二道, 二十八宿配日) | [rev 781228](https://zh.wikisource.org/w/index.php?oldid=781228), [rev 781237](https://zh.wikisource.org/w/index.php?oldid=781237) |
| SM-2 | 《三命通会》 卷2: 论遁月时, 论时刻, 论冲击 | [rev 761691](https://zh.wikisource.org/w/index.php?oldid=761691) |
| HNZ | 《淮南子·天文训》, 寅为建 passage | [rev 7909148](https://zh.wikisource.org/w/index.php?oldid=7909148) |
| YXJ | 《玉匣记》: 诸日起吉时歌, 二十八宿值日吉凶歌, 伏断日 | [rev 2637999](https://zh.wikisource.org/w/index.php?oldid=2637999) |
| HKO | 天文台: 今夕是何年? | [page](https://www.hko.gov.hk/tc/education/astronomy-and-time/time-service/00506-what-year-is-it-today.html) |
| HKO-SB | 天文台: 干支 tables 3–5 | [page](https://www.hko.gov.hk/tc/gts/time/stemsandbranches.htm) |
| HK01 | Popular article on 立春 as zodiac boundary (not an authority) | [page](https://global.hk01.com/大国小事/60319052/) |
| CMP | **Regression comparator only:** `lunar-javascript` 1.7.9, MIT, installed outside the repo | [npm](https://registry.npmjs.org/lunar-javascript/-/lunar-javascript-1.7.9.tgz) |

XJ and KY are not independent of each other: both are Qing imperial compilations and XJ quotes KY. SM, HNZ and YXJ are separate lineages.

**Rights.** The works are old; Wikisource marks the 四库 transcriptions `PD-old`. That does not clear every scan, punctuation, modern preface (the YXJ page carries one) or annotated edition, and the Internet Archive scan items state no separate licence that was checked here. Use facts and original code; make an own transcription from scan images if table data is ever bundled; keep attribution. `lunar-javascript` MIT covers its code, not the provenance of its encoded 宜忌 data ([audit](YI-JI-SOURCES.md)). Not legal clearance.

## 1. Year, month and day pillars

**Repo already has:** [A1 day](TONG-SHENG-INTERFACES.md#a1-native-contract) (2000-01-07 = 甲子, midnight) and [A2 year/month](TONG-SHENG-INTERFACES.md#a2-native-solar-contract) (立春 year, 12 节 months, date and instant methods).

**Algorithm.**

```
day:    i = (JDN - 2451551) mod 60; stem = i mod 10; branch = i mod 12
year:   Y = Gregorian year of the governing boundary (立春 or 正月初一)
        j = (Y - 1984) mod 60
month:  k = index of the governing 节 from 立春 (0..11)
        branch = (2 + k) mod 12; stem = (2*yearStem + 2 + k) mod 10
hour:   h = floor((minute + 60) / 120) mod 12
        stem = (2*(dayStem mod 5) + h) mod 10
```

Month and hour stems: 五虎遁 and 五鼠遁 in KY-1 and SM-2; HKO-SB tables 4 and 5 agree. 节 months: XJ-30 opens 十一月 with 大雪 as 十一月节 and lists the 子 month stem per year-stem group; SM-2 pairs 正月寅 with 立春 and 雨水.

**Worked, 2026-12-23.** Year: after 立春 2026 and 正月初一 (02-17), j=42, **丙午** under both conventions. Month: after 大雪 (12-07), k=10, stem (4+2+10) mod 10 = 6, **庚子**. Day: i=7, **辛未**.

**Variants.**

| Choice | Evidence |
| --- | --- |
| Year at 立春 | XJ-34 treats year gods as settled only after 立春 (before it is 岁官交承); SM-2 discusses a birth after 立春 in the 12th lunar month taking the next year's 气; HK01 states it for zodiac signs. Used by 择日 and 八字. |
| Year at 正月初一 | HKO uses 00:00 Hong Kong time on lunar new year day for the civil 农历 year. |
| Month at lunar month | HKO-SB names 寅月 as the first month without stating a 节 rule; `cnlunar` offers both ([audit](YI-JI-SOURCES.md)). No classical source for lunar-month pillars was found. |
| Day at midnight | SM-2 论时刻: the first half of 子时 is before midnight and belongs to the previous day, the second half to the current day. |
| Day at 23:00 | Used by library options (`lunar-javascript` `getDayInGanZhiExact`, `cnlunar`, `lunisolar`). **No classical passage supporting it was found.** |

Which convention a Malaysian or Singaporean print edition uses: **not found**.

**Late 子, three behaviours** for 2026-12-23 23:30: (a) day 辛未, hour 戊子; (b) day 辛未, hour 庚子 (next day's stem); (c) day 壬申, hour 庚子. CMP returns (b) and also exposes 壬申. This changes 吉时 too (section 6).

**Ship:** deterministic once the owner picks. Recommendation: 立春 and 节 by local date for the almanac, midnight day, and show 正月初一 only where a lunar-year label is meant.

**Test vectors** (year 立春 / year 正月初一 / month / day). Derivable from HKO dates, term tables and the formulas; CMP agrees on all.

| Date | Result | Checks |
| --- | --- | --- |
| 2026-02-03 | 乙巳 / 乙巳 / 己丑 / 戊申 | before 立春 |
| 2026-02-10 | 丙午 / 乙巳 / 庚寅 / 乙卯 | conventions differ |
| 2027-02-05 | 丁未 / 丙午 / 壬寅 / 乙卯 | 立春 before new year |
| 2028-01-30 | 丁未 / 戊申 / 癸丑 / 甲寅 | new year before 立春 |
| 2026-12-06 | 丙午 / 丙午 / 己亥 / 甲寅 | before 大雪 |
| 2026-12-07 | 丙午 / 丙午 / 庚子 / 乙卯 | 大雪 date method |
| 2027-01-05 | 丙午 / 丙午 / 辛丑 / 甲申 | 小寒 |

## 2. 冲煞

**Repo already has:** [A4](TONG-SHENG-INTERFACES.md#a4-native-clash-contract): 冲 branch `(dayBranch+6) mod 12`, animal, and daily 煞 `[南,东,北,西][dayBranch mod 4]`. No stem.

**Added.** The 冲 rule has two text witnesses: SM-2 论冲击 (seven positions) and XJ-34 用时法 (a day branch breaking an hour branch, 子日午时). The common display "冲牛(乙丑)" adds 正冲 stem `(dayStem+4) mod 10` in CMP (table `CHONG_GAN`): the stem the day stem controls. A second popular convention pairs 甲庚, 乙辛, 丙壬, 丁癸 instead; it differs for day stems 甲 to 丁. **No classical source for either bracket stem was found.**

煞: XJ-03 gives 三煞 for the year, XJ-34 and YXJ repeat the trine-to-direction mapping for building work. All are annual or construction contexts. **No source applying it to a day was found**, which confirms the existing caveat.

**Worked, 2026-12-23:** 辛未 → 冲 branch 丑 (牛), 煞 西 (亥卯未). Comparator stem 乙, so 冲牛(乙丑)煞西.

**Test vectors** (branch rule derivable from XJ-34/YXJ; stem column comparator only):

| Date, day | 冲 | 煞 | Stem (CMP) |
| --- | --- | --- | --- |
| 2026-12-22 庚午 | 鼠 | 北 | 甲子 |
| 2026-12-23 辛未 | 牛 | 西 | 乙丑 |
| 2026-12-24 壬申 | 虎 | 南 | 丙寅 |
| 2026-12-26 甲戌 | 龙 | 北 | 戊辰 |
| 2027-01-20 己亥 | 蛇 | 西 | 癸巳 |

**Ship:** 冲 branch and animal are deterministic. 煞 needs a reviewer to accept the daily convention. Omit the bracket stem unless a reviewer supplies a source.

## 3. 建除十二神

**Repo already has:** [A3](TONG-SHENG-INTERFACES.md#a3-native-officer-contract), `(dayBranch - monthBranch) mod 12` over 建除满平定执破危成收开闭, from XJ-04.

**Added:** HNZ gives the same sequence for a 寅 month (independent, early). XJ-30's day headers print the officer. **Variant:** YXJ 逐月出行 rates 建满平收 black, 除危定执 yellow, 成开 usable, 闭破 unfit; this is a rating, not a different rotation, and differs from 值神.

**Worked, 2026-12-23:** (7 - 0) mod 12 = 7, **危**. XJ-30 p.81 prints 辛未…危日.

**Test vectors** (printed in XJ-30, 子月): 2026-12-16 甲子 建, 12-17 乙丑 除, 12-18 丙寅 满, 12-22 庚午 破, 12-23 辛未 危, 12-24 壬申 成, 12-26 甲戌 开, 12-27 乙亥 闭. All 29 dates 12-07 to 2027-01-04 match the Rust output.

**Ship:** deterministic (date-of-节 convention).

## 4. 值神 (黄道黑道十二神, daily)

**Repo already has:** [A5](TONG-SHENG-INTERFACES.md#a5-native-deity-contract), 青龙 at `(2*monthBranch+8) mod 12`, XJ-07 only.

**Added:** KY-5 黄黑二道 and YXJ 诸日起吉时歌 give the same anchors (寅申子, 卯酉寅, 辰戌辰, 巳亥午, 子午申, 丑未戌). YXJ is a separate popular lineage. XJ-30 lists the god among each day's 吉神 or 凶神. Names: 天德 = 宝光, 元武 = 玄武; XJ-36 also records 明星/黑星 aliases.

**Worked, 2026-12-23:** anchor (2×0+8) mod 12 = 申; (7-8) mod 12 = 11, **勾陈**, 黑道. XJ-30 p.81 lists 勾陈.

**Test vectors** (XJ-30): 12-16 金匮, 12-17 天德(宝光), 12-18 白虎, 12-19 玉堂, 12-21 玄武, 12-22 司命, 12-23 勾陈, 12-24 青龙, 12-25 明堂.

**Ship:** deterministic.

## 5. 二十八宿 (daily)

**Repo already has:** [C1](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract), 420-day seven-元 rotation from XJ-01, phase chosen by matching 日曜 to Sunday; no rating.

**Added:** KY-5 二十八宿配日 gives the same seven 甲子 starts (虚奎毕鬼翼氐箕) and also says the first 元 cannot be dated. So the phase remains an inference confirmed by agreement, not by a classical epoch. For daily use the result is a plain 28-day cycle:

```
mansion(date) = (13 + JDN(date) - JDN(2026-12-23)) mod 28      # 角=0, 13=壁
```

CMP agrees on every date sampled.

**Rating (not in repo).** YXJ 二十八宿值日吉凶歌 marks: 吉 = 角房尾箕斗室壁娄胃毕参井张轸; 凶 = 亢氐心牛女虚危奎昴觜鬼柳星翼. This is one popular text with verses per activity that sometimes contradict its own one-word mark; 协纪 does not use it as a general day verdict, and XJ-36 rejects several mansion-based customs. Do not merge it with 宜忌.

**伏断** (mansion with day branch; YXJ and XJ-36 use the same pairing): 子虚 丑斗 寅室 卯女 辰箕 巳房 午角 未张 申鬼 酉觜 戌胃 亥壁. XJ-36 advises against using the hourly form.

**Worked, 2026-12-23:** **壁** (壁水貐); YXJ mark 吉. Wednesday and 水 luminary agree with the phase. 未日 needs 张 for 伏断, so none.

**Test vectors** (arithmetic from the stated phase; the phase itself is not independently proven): 2026-01-01 井, 01-08 角, 02-05 角, 12-18 牛, 12-22 室, 12-23 壁, 12-24 奎, 2028-02-29 翼.

**Ship:** label is deterministic; rating needs a reviewer and clear attribution to YXJ.

## 6. 吉时 (hourly)

**Repo already has:** [local two-hour intervals with split 子](TONG-SHENG-INTERFACES.md#c2-local-hour-interval-contract); explicitly no stem and no verdict. The [engine plan](TONG-SHENG-ENGINE-PLAN.md) records hourly verdicts as unsourced. **That gap can now be closed.**

**Core rule.** XJ-07 (quoting 考原), KY-5 and YXJ: take 青龙 from the **day** branch with the same anchor function; example 子日 starts 青龙 at 申时.

```
god(h) = (h - (2*dayBranch + 8)) mod 12        # 0 青龙 ... 11 勾陈
yellow = god in {0,1,4,5,7,10}
```

**Verdict.** XJ-10 (note after 六黄道) says that in hour selection the six yellow gods suit all matters without a specific list, and the six black gods (note after them) make all matters taboo. YXJ says the six yellow are 吉时 and the others unusable. CMP's hour 吉/凶 equals this rule for all 12 hours of 辛未.

**Additional marks** printed per hour in XJ-32 (rules from XJ-07 and XJ-32; `ds`, `db` = day stem and branch):

| Mark | Rule for hour branch `h` |
| --- | --- |
| 日建 / 日破 | h = db / h = db+6 |
| 日合 / 日害 | h+db ≡ 1 / h+db ≡ 7 (mod 12) |
| 日刑 | h = `[卯,戌,巳,子,辰,申,午,丑,寅,酉,未,亥][db]` |
| 日马 | `[寅,亥,申,巳][db mod 4]` |
| 日禄 (甲..癸) | 寅卯巳午巳午申酉亥子 |
| 天乙贵人 | 甲戊庚: 丑未; 乙己: 子申; 丙丁: 亥酉; 壬癸: 巳卯; 辛: 寅午 |
| 天官贵人 (甲..癸) | 酉, 申, 子, 亥, 卯, 寅, 午, 巳, 丑未, 辰戌 |
| 福星贵人 (甲..癸) | 寅; 丑亥; 子戌; 酉; 申; 未; 午; 巳; 辰; 卯 |
| 喜神 | `[寅,戌,申,午,辰][ds mod 5]` |
| 五不遇 | hour stem = (ds+6) mod 10 |
| 路空 | hour stem is 壬 or 癸 |
| 旬空 | h in {(db-ds+10) mod 12, (db-ds+11) mod 12} |

XJ-07 questions the reasoning behind some of these, and XJ-34 用时法 weighs them instead of counting: 时破 worst, 时刑 and 五不遇 next, 贵人/禄/马 good, 旬空/路空 matter for travel only, and harmony with the day branch can suffice. **No source gives a numeric combination.**

**Variants.** (1) Yellow/black only: sourced, simplest, matches CMP. (2) Yellow/black plus the marks shown beside it, no score: faithful to XJ-32. (3) A composite 吉/凶 score: no source; do not build. (4) 贵登天门 and 四大吉时 depend on 中气 and 六壬 and are left out. The local print practice is **not found**.

**Late 子:** XJ-32 has one 子 row per day. For 2026-12-23 23:30, keeping 辛未 gives 天刑 (凶); rolling to 壬申 gives 青龙 (吉). The owner must choose; show the two 子 halves separately if in doubt.

**Worked, 2026-12-23 (辛未)**, computed and then matched cell by cell against [XJ-32 PDF p.78–79](https://archive.org/download/06056523.cn/06056523.cn.pdf#page=78):

| Hour (stem, midnight convention) | God, path | Marks |
| --- | --- | --- |
| 子 戊子 | 天刑 黑 | 日害 |
| 丑 己丑 | 朱雀 黑 | 日破 日刑 |
| 寅 庚寅 | 金匮 黄 | 天乙贵人 |
| 卯 辛卯 | 宝光 黄 | none |
| 辰 壬辰 | 白虎 黑 | 路空 |
| 巳 癸巳 | 玉堂 黄 | 日马 天官 福星 路空 |
| 午 甲午 | 天牢 黑 | 日合 天乙贵人 |
| 未 乙未 | 玄武 黑 | 日建 |
| 申 丙申 | 司命 黄 | 喜神 |
| 酉 丁酉 | 勾陈 黑 | 日禄 五不遇 |
| 戌 戊戌 | 青龙 黄 | 旬空 |
| 亥 己亥 | 明堂 黄 | 旬空 |

**Test vectors** (printed in XJ-32; yellow hours):

| Day | Yellow branches | One distinctive cell | PDF |
| --- | --- | --- | --- |
| 庚午 (2026-12-22) | 子丑卯午申酉 | 午: 天官 福星 日建 司命 路空 日刑 | p.77–78 |
| 辛未 (2026-12-23) | 寅卯巳申戌亥 | 酉: 日禄 五不遇 勾陈 | p.78–79 |
| 壬申 (2026-12-24) | 子丑辰巳未戌 | 申: 日建 五不遇 天牢 | p.79 |
| 甲子 (2026-12-16) | 子丑卯午申酉 | 午: 司命 日破 五不遇 | transcription only |
| 乙丑 (2026-12-17) | 寅卯巳申戌亥 | 子: 天乙贵人 日合 天刑 | transcription only |

A token count over the whole XJ-32 Wikisource transcription never exceeds the computed count for any mark and falls short by a few, consistent with fragmented transcription; only the three scan-checked days are confirmed. **One source anomaly:** 庚午日 寅时 prints 日马 although the rule (and the same day's 申时) puts the horse at 申. Treat it as a fixture exception, not a rule.

**Ship:** deterministic after the owner picks variant 1 or 2 and the late 子 behaviour. High confidence that this is the classical method; no evidence about local print wording.

## 7. 宜忌

**Repo already has:** [B1–B3](TONG-SHENG-INTERFACES.md#b1-native-marker-contract) rule engine for 嫁娶, six linked and nine further IDs on the monthly model; 入宅 unavailable; annual overlays omitted.

**Added: the classical answer table exists.** XJ-20 to XJ-31 (月表) print, for each of the 12 solar months × 60 day pillars, the officer, 吉神, 凶神, 宜 and 忌 (720 rows, about 60 activity names). The Wikisource text for these volumes contains only the headers; the rows are in the scans. The repo register treats XJ-20 as a text lead only; these pages are a full regression oracle, and the only way found to get a complete list without third-party data.

**Algorithm for the monthly model:** `key = (month branch by 节, day pillar)` → printed row. A generative alternative derives it through XJ-04/05/06 markers, XJ-10 grades, 铺注条例 and XJ-11 vocabulary, which is what the repo does for a subset.

**Not included in the table (annual overlays, XJ-09/10):** 四离, 四绝, 上朔, 晦, 朔弦望, 月忌, 气往亡, 土王用事, 反支, 长星/短星, 无禄 exceptions. Examples in this month: 12-21 is 四离 before 冬至, and 12-27 乙亥 is 上朔 in a 丙 year; XJ-10 then allows only ritual, cleaning, repair and felling items, so the monthly row overstates what is suitable.

**Worked, 2026-12-23 (子月 辛未), [XJ-30 PDF p.81](https://archive.org/download/06056522.cn/06056522.cn.pdf#page=81):** 吉神 要安; 凶神 月煞 月虚 月害 四击 勾陈; 宜 伐木, 畋猎; 忌 includes 祈福, 出行, 结婚姻, 嫁娶, 移徙, 安床, 修造, 动土, 开市, 安葬; 祭祀 is listed on neither side.

**Comparison of the Rust engine with XJ-30** (engine run from a scratch crate; one reader, not blinded): 29 dates, 2026-12-07 to 2027-01-04, 16 IDs each excluding 入宅. All agree (favour, avoid, not listed or blanket) **except 4 cells**:

| Date | Pillar | Activity | Rust | Printed |
| --- | --- | --- | --- | --- |
| 2026-12-18 | 丙寅 | 结婚姻, 纳采问名 | `Conflict` (policy `NoGrade`) | listed under 忌 (p.76) |
| 2026-12-30 | 戊寅 | 结婚姻, 纳采问名 | `Conflict` (policy `NoGrade`) | listed under 忌 (p.88) |

The engine fails safe, but its statement that no documented tie-break exists is incomplete for this case. The rule that produces the printed 忌 was **not** identified; do not add a date-specific patch.

**Comparator:** CMP's 宜 for 2026-12-23 includes 出行, 安床 and 破土, which XJ-30 lists under 忌, and its 忌 is a different short list. It is not a substitute for this method.

**Test vectors** (XJ-30, 子月):

| Date | Pillar | Printed |
| --- | --- | --- |
| 2026-12-17 | 乙丑 | 宜 includes 祈福 嫁娶 移徙 动土 安葬; 忌 冠带 栽种 |
| 2026-12-18 | 丙寅 | 宜 includes 出行 开市 动土; 忌 includes 祭祀 结婚姻 移徙 |
| 2026-12-20 | 戊辰 | 宜 includes 祭祀 嫁娶 动土; 忌 includes 解除 栽种 |
| 2026-12-22 | 庚午 | 诸事不宜 |
| 2026-12-23 | 辛未 | as above |
| 2026-12-24 | 壬申 | 宜 includes 嫁娶 开市 安葬; 忌 includes 安床 动土 破土 |
| 2026-12-28 | 丙子 | 诸事不宜 |

**Ship:** not without a practitioner and a rights decision. A transcribed table is deterministic and simple but must be labelled as the 协纪 monthly model, carry the overlay caveat and have two independent readings. Other 通书 lineages (董公, 通胜 house tables) differ and no local edition was matched.

**Status 2026-12-23:** the owner chose the transcribed table. All 720 rows are [published](TONG-SHENG.md#monthly-table-宜忌) by the owner's decision, still without an outside reviewer.

## Open decisions for the owner

1. Year label: 立春 (recommended for the almanac) or 正月初一; never both unlabelled.
2. Day and late 子: keep midnight (recommended, SM-2) and choose the late 子 hour stem and god, or show it as uncertain.
3. 吉时: yellow/black only, or yellow/black with printed marks. No composite score.
4. 冲煞: accept the daily 煞 convention after review; omit the 正冲 stem until sourced.
5. 宜忌: extend the rule engine (B-series) with XJ-20..31 as oracle (recommended), or transcribe the 720 rows as data. Either way decide on annual overlays first.
6. 二十八宿: label only (recommended) or also the YXJ mark with attribution.
7. Reviewer: a Malaysian practitioner to name the local edition and conventions; rights review for any bundled table.

## Not verified

- Any Malaysian or Singaporean print 通胜 convention; no newspaper column or publisher page with method detail was retrieved.
- A classical source for 23:00 day change, the 正冲 stem, or a daily 煞.
- The mansion epoch; the rule behind the four `Conflict` cells.
- `cnlunar` and `sxtwl` were not run.
- Month tables other than 子月 were not compared; 吉神/凶神 lists were not checked marker by marker.
- 四库 transcriptions were not collated with their scans except for the pages cited.
