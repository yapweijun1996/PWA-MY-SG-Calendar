# T24 research register — from historical rules to a testable method

**A2–A5, B1–B3 and C1 research, not release data.** [Option D](TONG-SHENG-ENGINE-PLAN.md) selects an in-house implementation, not a school. The evidence supports testing candidate rotations. It does not establish complete daily advice, modern Malaysian practice, or any personal reading. No supplier contact, purchased data, publisher artwork, OCR dump or copied calendar table is included.

## Witnesses and rights decisions

The [Siku catalogue and preface, revision 627189](https://zh.wikisource.org/w/index.php?oldid=627189) identify a Qing court compilation in 36 volumes, ordered in Qianlong year 4. The [CADAL record](https://archive.org/metadata/06056510.cn) credits 允祿, 梅瑴成 and 何國宗, Zhejiang University Library as contributor and CADAL as sponsor. These are historical and digitization credits, not a chain of Malaysian publication rights. Volume numbers below identify this recension, not every book marketed as 通胜.

| Source ID and stable evidence | Inspection and allowed project use at this stage |
| --- | --- |
| XJ-04 [scan PDF](https://archive.org/download/06056505.cn/06056505.cn.pdf#page=8) · [Commons record](https://commons.wikimedia.org/w/index.php?oldid=1104189990) · [Wikisource](https://zh.wikisource.org/w/index.php?oldid=787340) | Vol. 4, PDF p.8, 建除十二神. Visual check of the sequence, anchor and repeat at a change of month. Research reference only. |
| XJ-10 [scan PDF](https://archive.org/download/06056510.cn/06056510.cn.pdf#page=221) · [Commons record](https://commons.wikimedia.org/w/index.php?oldid=1104190002) · [Wikisource](https://zh.wikisource.org/w/index.php?oldid=787351) | Vols. 9–10, PDF pp.220–226. Vol. 10 grade table **is visible on pp.221–222**. In the revision's raw wikitext the heading at line 469 is followed by 16 blank lines, then 鋪註條例 at 486. A text-only extraction would omit the decision table. Do not fill this gap from a library. |
| XJ-11 [scan PDF](https://archive.org/download/06056511.cn/06056511.cn.pdf#page=29) · [Commons record](https://commons.wikimedia.org/w/index.php?oldid=1104190008) · [Wikisource](https://zh.wikisource.org/w/index.php?oldid=787353) | Vols. 11–12, PDF pp.27–29, vol. 11 用事. Visually checked distinct headings and the 嫁娶 entry. Wikitext lines 155–163 are a finding aid. |
| XJ-09 [vol. 9](https://zh.wikisource.org/w/index.php?oldid=787349), XJ-20 [vol. 20](https://zh.wikisource.org/w/index.php?oldid=787361), XJ-32 [vol. 32](https://zh.wikisource.org/w/index.php?oldid=787378), XJ-36 [vol. 36](https://zh.wikisource.org/w/index.php?oldid=627179) | Text leads only: marker derivation, monthly worked arrangements, hourly entries and critiques respectively. No complete table audit. A mentioned belief in 辨訛 is not necessarily endorsed. Do not treat an hourly rule as a daily one. |

**Rights assessment, not legal clearance.** The catalogue flags the historical work as public domain. The three Commons descriptions use `PD-old` for corresponding CADAL DjVu items. That is useful evidence for the old work, not a warranty about every digital edition, or a separate grant for IA PDF files, logos or modern additions. The IA metadata inspected for [9–10](https://archive.org/metadata/06056510.cn) and [11–12](https://archive.org/metadata/06056511.cn) did not establish a separate redistribution licence. Wikisource also links [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en) for site text, subject to applicable terms. For covered contributions that licence permits commercial sharing/adaptation with attribution, licence reference, indicated changes, share-alike for adaptations and no additional restrictions; it is not an MIT grant. Whether any particular transcription adds protected content is unresolved. Avoid importing editorial text, tables or markup. Do not infer an obligation to apply share-alike to independent code solely from reading a reference.

**Disposition:** retain bibliographic references, fingerprints and original rule hypotheses. Before production have a rights reviewer document jurisdiction, public-domain basis or permission for each actual input, intended uses, notices, offline distribution and derivative translations. No clearance yet for third-party digital content, compiled activity tables or MY/SG print fixtures. HKO conversion, local ephemeris fixtures and [software comparators](YI-JI-SOURCES.md) remain separate inputs; none licenses a traditional advice corpus. No approved edition for D2–D4. Use no protected material for testing beyond permitted evaluation.

PDF page numbers are one-based viewer indices, not printed folios. SHA-256 of PDFs examined in temporary storage, in order XJ-04, XJ-10, XJ-11:

```text
4e46a724dbd0a806f7c66a1dc101433038cd9800462b9e3078a96eebe0c99a7f
939d8301dbc6804083cbcd718910bdfefe7277c6e12dc72b76c33eae306f48f4
cd08365afdaf01983d121dcf88ae8d9c8e435ea7e46ce92c274e714aeb63ff75
```

## Candidate A3: separate the rotation from choosing the month

[`XJ04-OFFICER/v1`](TONG-SHENG-INTERFACES.md#a3-native-officer-contract) (native research only): with 子 = 0 through 亥 = 11 for both branches, use `(dayBranch − monthBuilder) mod 12`, normalized to 0–11. Index zero is 建; subsequent positions follow the conventional order through 閉. This is our arithmetic interpretation of XJ-04, not an extracted output table. When the day and month advance one position together, the index repeats. Do **not** separately add a correction day for that repeat. A lunar leap flag alone does not select a new builder.

| Conditional fixture | Input and expected diagnostic | What it tests |
| --- | --- | --- |
| Anchor / wrap | 寅 month, 寅 day → 0; 寅 month, 丑 day → 11 | Same-branch anchor and non-negative modulo |
| 2026-02-03 | D60 position 45, 戊申 day; assume 丑 month → 7 (危) | Day before Li Chun |
| 2026-02-04 | Position 46, 己酉 day; 丑 month → 8 (成), 寅 month → 7 (危) | The day-resolution convention repeats 7; instant resolution can change the label during the day |
| 2026-02-05 | Position 47, 庚戌 day; 寅 month → 8 (成) | Ordinary progression resumes |

The [local DE440s reference](../tests/fixtures/solar-terms-jpl-1900-2100.csv) puts the 315° crossing at about 04:02 local on Feb 4. That tests the time boundary, **not** which convention to adopt. Keep `jie-date`, `jie-instant` and lunar-month hypotheses distinct. For a daily display, unresolved intraday changes mean unavailable unless a reviewer approves a civil-day interpretation. Test all 144 branch pairs, all 12 transitions with and without simultaneous day advance, uncertain time, leap-month start/end and missing prior-year context. These derived examples are not independent gold fixtures.

## Candidate A4: opposition, animal and daily direction

These are separate research claims. The references below are historical text leads, not cleared display copy or evidence of current MY/SG practice. Only the mathematical interpretation and stable identities are implemented; no text, scans or annual lookup tables are bundled.

| Field | Evidence and limits |
| --- | --- |
| Opposing branch | [San Ming Tong Hui, Siku edition, vol. 2, revision 761691](https://zh.wikisource.org/w/index.php?oldid=761691) describes opposition by counting seven positions inclusively, with Zi/Wu as an example. Thus the cyclic offset is six. This does not select an opposing stem, personal interpretation or local daily edition. |
| Branch animal | [Xie Ji Bian Fang Shu, vol. 1, revision 787334](https://zh.wikisource.org/w/index.php?oldid=787334), 十二辰禽象, provides the branch-animal order. Use the **opposing** branch, not the year's animal. English identifiers are internal; animal names and variants still need locale review. |
| Daily sha | [Vol. 3, revision 787338](https://zh.wikisource.org/w/index.php?oldid=787338) discusses trines and opposite sectors in an **annual** context. [Vol. 33, revision 787380](https://zh.wikisource.org/w/index.php?oldid=787380) also distinguishes annual and monthly contexts. Neither establishes the daily rule. Our daily hypothesis groups the **original day branch** and takes the cardinal opposite of its trine centre: 申子辰 → south, 巳酉丑 → east, 寅午戌 → north, 亥卯未 → west. This is not a three-sector construction, a physical bearing or a prescription. |

[Implementation and tests](TONG-SHENG-INTERFACES.md#a4-native-clash-contract) use A1 civil days. A separate [software comparison](TESTING.md) checks the daily hypothesis, not historical authority. A direct daily source, rights review, independent local samples and reviewer decisions per field are still required. Do not infer a personal conflict, activity result or full opposing pillar.

## Candidate A5: daily deity rotation

[XJ-07, Siku edition, vol. 7, revision 787345](https://zh.wikisource.org/w/index.php?oldid=787345), 黄黑道十二神: the 神樞經 passage groups six identities per path. The 考原 passage gives the order, six paired anchors and distinct examples for month → day and day → hour. The editorial note disputes equating this cycle with 建除. This is a text witness, not an independently checked scan or MY/SG edition. Use the arithmetic and internal identities for research only; no transcription, translation or advice is distributed.

For [`XJ07-DAY-DEITY/v1`](TONG-SHENG-INTERFACES.md#a5-native-deity-contract) the **month** determines the day branch of 青龙: 寅申 → 子, 卯酉 → 寅, 辰戌 → 辰, 巳亥 → 午, 午子 → 申, 未丑 → 戌. Walk forward by day branch from that anchor. 元武 in this witness and 玄武 refer to one position. The choice of A2 solar boundary remains a separate hypothesis.

| Worked case (+08:00) | Daily result | Contrast |
| --- | --- | --- |
| 2026-02-03, 丑 month, 申 day | 戌 anchor, ten steps → 司命, yellow | A3 危 |
| 2026-02-04, 寅 month by date, 酉 day | 子 anchor, nine steps → 玄武, black | A3 still 危 |
| 2026-02-04, before Li Chun by instant, 酉 day | 戌 anchor, eleven steps → 勾陈, black | Same day branch, different anchor; no result inside the uncertainty window |
| 2026-02-07 through 19, 寅 month | 子 through 亥 and back to 子: one [complete worked cycle](../crates/calendar-core/tests/deities.rs) | Lunar New Year does not reset this rotation |

These are derived tests, not independent print fixtures. Neither path settles an activity or an hourly verdict. Local convention, source rights and independent validation remain open.

## B1 candidate register

The [native registry](../crates/calendar-core/src/tong_sheng/markers/rules.rs) gives each marker a stable ID, source section, executable predicate, dependency, polarity and exception. Shared scope for **every** entry: `XJ11-MARRIAGE/v1`, MY research only, 2026–2028, fixed +08:00, `MY-XJ-MARKERS/v1`. The polarity comes from [vol. 11, 嫁娶](https://zh.wikisource.org/w/index.php?oldid=787353), not the intrinsic meaning of a name. Ten favourable and twenty adverse candidates include officer and day conditions. They do not cover other activities or linked annotation rules.

**Sources and use (2026-12-19):** Siku edition of 欽定協紀辨方書, historical credits and evaluation-only disposition [above](#witnesses-and-rights-decisions). IDs below locate text witnesses by volume and pinned revision; the suffix in each rule identifies the section, normalized to simplified characters. Research use here is original arithmetic and factual references only, not copied prose, scans, encoded output tables, modern labels or licensed print data. No marker has independent MY/SG review, source clearance for publication or approval for advice. A new edition or interpretation requires a new revision and review.

| Witness | Interpretation and alternatives |
| --- | --- |
| [XJ04](https://zh.wikisource.org/w/index.php?oldid=787340) | Use A3 for 平、收、闭、破 and the 成 interpretation of 天喜, not the seasonal variant. 月厌 starts at 戌 in 寅 and moves back one per month. 厌对 is its opposite, not the negation of its hit. |
| [XJ05](https://zh.wikisource.org/w/index.php?oldid=787341) | 天德 uses stems only; the four cardinal months name directions, not day stems, so neither 天德 nor its stem partner has a daily match there. No branch substitution. 月德 follows the trine's yang stem. Both 合 predicates advance the **target** stem by five, reading 己 as a stem, not the similar 巳 branch. For 天愿 use the editorial correction beginning with 乙亥, not the preceding 甲午 variant. 天赦、四废、四忌、四穷 use seasons beginning at the four solar starts. 五墓 uses 戊辰 in the last month of each season. 八专 uses the five pairs discussed in the text, not eight inferred days. |
| [XJ06](https://zh.wikisource.org/w/index.php?oldid=787343) and [XJ03](https://zh.wikisource.org/w/index.php?oldid=787338) | 三合 excludes the builder itself. 六合 and 月害 move backward one branch per month. 劫煞、灾煞、月煞、大时、天吏 move backward three from their individual starts; use the editorial reverse reading for 灾煞. 月刑 follows the explicit cross-reference to 岁刑, including self-punishments. 往亡 uses the monthly branch scheme, not 气往亡 counted from term dates. |
| [XJ11](https://zh.wikisource.org/w/index.php?oldid=787353) | 亥日 is the civil day branch alone. The separate 八专 condition also survives an uncertain solar month. |

**Precedence:** retain simultaneous hits, with no cross-marker priority. One explicit marker-level exception: XJ04 阴阳不将 uses the five branches strictly between 月厌 and 厌对, and stems on the other half of the compass. Lodge 己 in spring/winter and 戊 in summer/autumn. The editorial note excludes 戊午 in the sixth (未) month. Record `WeiMonthWuWu` as suppression of a raw 不将 match only, not the broader 逐阵 list. On 2028-08-01 this does not erase 天愿. On 2026-03-02 favourable 六合 and adverse 亥日 both match. [Worked cases](../crates/calendar-core/tests/markers.rs) are internal hypotheses, not independent verdicts. B2 still needs the grade and annotation evidence below.

## Candidate B: why one displayed activity needs a larger rule graph

1. **Seed candidates (`XJ11-MARRIAGE`).** XJ-11 distinguishes 結婚姻, 納采問名 and 嫁娶. The last entry has 10 favourable and 20 adverse tokens under a provisional segmentation, including a day-branch condition. A second reader must check segmentation and resolve variants such as 德/徳. Keep the three IDs independent; neither civil registration nor a banquet is an automatic synonym.
2. **Derive facts (`XJ09-MARKER`).** For each token record the originating volume, definition, required month/day inputs, applicability, counterexample and whether omission means absent or unknown. For example 不將 is a positive candidate for 嫁娶 (vol. 10 lines 230–232); it is not a final verdict. Validate all definitions before using a negative test for absence.
3. **Resolve grade (`XJ10-GRADE`).** The scan shows six graded rows, not a scalar count of good versus bad markers. The columns concern different named conditions and combinations. Research interpretation of the header below; the body-to-grade mapping, exceptional combinations and competing grades have **not** been independently transcribed or approved. A missing cell is not a default grade.
4. **Apply annotation exceptions (`XJ10-ANNOTATE`).** Vol. 10 pp.223–226 distinguishes candidate collection from publication. Some adverse conditions survive even an otherwise favourable or balanced result. Page 226 links omission decisions across marriage, betrothal, household and related activities, with explicit exceptions. Evaluate the dependency closure even when showing just one activity. Keep immutable intermediate decisions for each pass; do not let the order of iterating activities settle mutually dependent omissions. An unresolved cycle blocks the affected group.
5. **Render only after review.** A suppression is not positive advice. Retain matched, suppressed and overriding rule IDs, plus blanket scope. Do not expand universal statements to every vocabulary entry or present incomplete data as a neutral day.

## B2 monthly marriage hypothesis

**Provisional six-level reading of XJ-10 pp.221–222**, expressed as outcomes for overlapping positive and negative candidates before explicit exceptions. `德` is a restricted predicate, not any favourable marker. This is research, not production data.

| Relative grade | Without qualifying 德 | With qualifying 德 |
| --- | --- | --- |
| Highest | Prefer positive | Prefer positive |
| Second | Suppress both | Prefer positive |
| Third | Prefer negative | Prefer positive |
| Fourth | Prefer negative | Suppress both |
| Fifth | Blanket restriction | Prefer negative |
| Lowest | Blanket restriction | Blanket restriction |

**Scope.** `MY-XJ-MARRIAGE-MONTH/v1` interprets the [vol. 20 monthly model](https://zh.wikisource.org/w/index.php?oldid=787361) (a solar month × a sexagenary day) using B1's A2 date or point hypothesis. This is not the annually adjusted selection method. In [vol. 10](https://zh.wikisource.org/w/index.php?oldid=787351) lines 437 and 441 distinguish annually varying rules. Do not project this as a day recommendation: annual/lunar overlays including 無祿、上朔、四離、四絕、晦 and 月忌 are not evaluated. The fixed 亥日 restriction is included separately by XJ-11. No birth, SG, publisher or activity outside the linked group is implied.

**Evidence and choices.** The [pinned scan](https://archive.org/download/06056510.cn/06056510.cn.pdf#page=221) supplies the six comparisons missing from the text extraction. Cross-read the named sections in [revision 787351](https://zh.wikisource.org/w/index.php?oldid=787351&action=raw) lines 269–341 against the rows, and pp.223–230 against 鋪註條例. Apply the same research-only rights disposition as B1. No third-party implementation, encoded output corpus or publisher advice is bundled.

- [Grade](../crates/calendar-core/src/tong_sheng/marriage/grade.rs): derive the comparison from the active officer or monthly marker and builder. The companion branches are determined by that pair. Follow the heavier clause where sections refer to one another (月害, 天吏); preserve ties. No applicable trigger means no grade, not the highest grade. Use 天德、月德、天德合、月德合、天赦、天愿 as the candidate virtue family, narrowed to 天赦 for the 子午 double builder and the two direct virtues for the specified 月害 cases. No numerical score.
- [Candidates](../crates/calendar-core/src/tong_sheng/marriage/candidates.rs): XJ-11 headings 冠帶、結婚姻、納采問名、嫁娶、進人口、般移、安牀. Use XJ-04 officer identities (死神 co-located with 平), XJ-05 月恩、四相、時德、民日、五合、五離、九空 and XJ-06 天倉、驛馬、天馬、歸忌. The same marker can change polarity by activity; 收日 is favourable for 進人口 and adverse for 嫁娶.
- [Exceptions](../crates/calendar-core/src/tong_sheng/marriage/exceptions.rs): lines 272, 278, 322, 363 and the lowest comparisons give scoped prohibitions. Check the named relief days and conjunction of virtue/partner with pardon/wish on p.230 independently. A collision blocks the result. Relief deletes taboos; it does not add a positive. Apply specific exemptions (e.g. 天愿 with 八专 or the first month's 乙亥 with 四穷) before persistent taboos. 月厌 can still restrict marriage even where a virtue relieves other activities. 歲薄 and 逐陣 remove positives without manufacturing a negative.
- [Linked pass](../crates/calendar-core/src/tong_sheng/marriage.rs): pp.226–227. Treat 相抵 as a balanced overlap, not an empty list. A balanced 結婚姻 can remove an ordinary wedding taboo; a balanced 嫁娶 can remove linked taboos unless its omission involves 不将. Preserve independently persistent restrictions. Read 搬移 and 安床 from the same pre-link snapshot; never chase reciprocal edits. These precedence choices, including the scope of 不将, need a second reader.

**Worked reversals, not gold labels.** In 寅 month, 辛酉 (2026-02-16) is distinct from the 立春 date 己酉. On Feb 5 庚戌 and Feb 17 壬戌, 三合 and 天喜 coexist with 月厌. 壬 meets 天德合, changing the comparison, but the explicit wedding exception survives. On Feb 12 丁巳 the balanced marriage group can omit the crown taboo without adding a favourable entry. The [software disagreements](YI-JI-SOURCES.md) are test inputs, not targets. Independent readings, authorized monthly fixtures, practitioner adjudication and release rights remain open.

## B3 activity dictionary and evidence

`MY-XJ-ACTIVITIES-MONTH/v1` is a **subset** of the same MY monthly hypothesis: nine evaluable candidate IDs out of ten, eight distinct paths because two IDs share one rule. No activities approved for release. The following are original draft glosses for scope comparison, not reviewed interface strings or regional language approval. IDs do not change with language. Source lines refer to [XJ-11 raw revision 787353](https://zh.wikisource.org/w/index.php?oldid=787353&action=raw).

| ID | en | zh-Hans | ms | ta | Scope and evidence |
| --- | --- | --- | --- | --- | --- |
| 1 OpenMarket | Open for business | 开市 | Memulakan perniagaan | வணிகத்தைத் தொடங்குதல் | Opening, not individual sales. Lines 228–236; contracts and receipts are linked dependencies. |
| 2 HomeEntry | First occupancy of a home | 入宅 | Mula menduduki rumah baharu | புதிய வீட்டில் குடிபுகுதல் | Unavailable. No separate XJ-11 heading. [XJ-33](https://zh.wikisource.org/w/index.php?oldid=787380) distinguishes moving out for repairs from entry after completion. Neither direction nor personal rules supply a daily mapping. |
| 3 Relocate | Move residence | 移徙 | Berpindah rumah | வசிப்பிடத்தை மாற்றுதல் | Lines 167–169 equate 般移 with 移徙, not 入宅. B2 moving trace. |
| 4 BreakGround | Start construction earthworks | 动土 | Memulakan kerja tanah binaan | கட்டுமானத்துக்காக மண் தோண்டத் தொடங்குதல் | Lines 209–211. Not grave excavation (破土, lines 289–291). |
| 5 Journey | Set out on a journey | 出行 | Memulakan perjalanan | பயணத்தைத் தொடங்குதல் | 行幸遣使 explicitly includes 出行. Not a return journey or water crossing. |
| 6 MakeOffering | Make ritual offerings | 祭祀 | Membuat persembahan upacara | சடங்கில் படையலிடுதல் | Lines 81–83. Not prayer or funeral arrangements. |
| 7 SeekBlessing | Pray for blessings | 祈福 | Berdoa memohon berkat | அருள் வேண்டுதல் | Lines 84–86. Not 求嗣. The same positive list as offerings, not the same prohibitions. |
| 8 InstallBed | Set up a bed | 安床 | Memasang katil | படுக்கையை அமைத்தல் | Lines 172–174. B2 bed trace, not moving residence. |
| 9 Renovate | Build or renovate | 修造 | Membina atau mengubah suai | கட்டுதல் அல்லது புதுப்பித்தல் | 修造同 explicitly shares the construction rule with ID 4. Not demolition. |
| 10 Inter | Bury the deceased | 安葬 | Mengebumikan jenazah | உடலை அடக்கம் செய்தல் | Lines 292–296. Split the single 宜…忌 line. Not grave opening, exhumation or all funeral rites. |

**Predicates.** [Native rules](../crates/calendar-core/src/tong_sheng/activities/rules.rs) use the B1/B2 witnesses and the same evaluation-only rights disposition. The following section names locate the additional hypotheses. No annual 土王用事 overlay (including its change to 母倉), personalised direction, death-time or lunar-day selection. Explicit noncoverage is not evidence of a safe date.

- [XJ-04](https://zh.wikisource.org/w/index.php?oldid=787340): 吉期 on 除, 天巫 on 滿, 小耗 on 執, 土府 on 建. Use the editorial restriction of 天狗 to 戌 on 滿, not all 滿 days. 大耗 shares 月破; 成 shares the B1 天喜 condition. XJ-11 寅日 and 巳日 are day branches, not months.
- [XJ-05](https://zh.wikisource.org/w/index.php?oldid=787341): annual seasons for 母倉, 四耗 and the corrected cardinal 王日. 復日 repeats the builder's stem; read 重日 as the two branches 巳 and 亥 from the explanatory text rather than only 己亥. Cross-check 鳴吠 and 鳴吠對 exclusions against [XJ-09](https://zh.wikisource.org/w/index.php?oldid=787349).
- [XJ-06](https://zh.wikisource.org/w/index.php?oldid=787343): 五富 and 遊禍 progress in opposite directions by three branches. 天賊 descends from 丑. 普護、福生、聖心、益後、續世 follow paired months with opposite branches. 土符 advances by four inside each season. Use the editorial 地囊 corrections, e.g. second-month 乙未, not 癸未.
- [XJ-10](https://zh.wikisource.org/w/index.php?oldid=787351&action=raw): lines 269–273, 322, 334–360, 391–393, 412–418, 468, 490–515. 土府 survives relief of 月建. A 祭祀 ban removes prayer favour only. Commerce omissions read the original three decisions, not the output of an earlier omission. Distinguish relief for 小耗 and 四耗; neither vote counts nor a favourable marker alone decide the outcome. On 開 days withhold burial favour, retaining independent prohibitions. A relieved 重/復 does not restore favour. Evaluate 啓攢 separately before reciprocal omissions.
- [B3 tests](../crates/calendar-core/tests/activities.rs) are internal regression and scope checks, not blinded fixtures. Freeze external holdouts and review each translation, the omitted overlays, edition variants and Malaysia-specific mapping before any approval. SG has no inferred coverage.

## C1 daily mansion hypothesis

`MY-XJ01-DAY-MANSION/v1` is a conventional daily label for the MY +08:00 research window. It does not compute where the Moon is, measure a constellation, predict an event or determine an activity. Unequal sky divisions and orbital motion cannot be inferred from an equal one-day step.

**Evidence.** [XJ-01, revision 787334](https://zh.wikisource.org/w/index.php?oldid=787334&action=raw), lines 251–253 (十二辰二十八宿星象, 二十八宿配日), gives the animal imagery, luminaries and seven successive 甲子 starts: 虚、奎、毕、鬼、翼、氐、箕. It explicitly leaves the historical epoch undated. [XJ-36](https://zh.wikisource.org/w/index.php?oldid=627179) discusses why the proposed hourly extension does not follow the daily cycle. The National Astronomical Observatory of Japan distinguishes [the continuous 28-lodge notation from a lunar-month-based 27-lodge method](https://eco.mtk.nao.ac.jp/koyomi/wiki/C6F3BDBDC8ACBDC9.html) and identifies [the weekday luminaries](https://eco.mtk.nao.ac.jp/koyomi/wiki/CDD7C1C72F1BDB5B4D6A4C8A4CFA1A92FCDCBC6FCA4CECCBEC1B0.html). This checks ordering and terminology, not Malaysian use.

**Phase choice.** Align 日曜 with Sunday. Of the seven 甲子 starting lodges, only 虚 has that luminary. A1's [2000-01-07 甲子](TONG-SHENG.md) is Friday. Adding four 60-day blocks gives Sunday 2000-09-03, therefore a first-block 虚 under this hypothesis, not a claim to have recovered the original epoch. The code does not store a second absolute date anchor. Subtract the zero-based D60 offset from the weekday modulo seven to obtain the preceding or current 甲子 weekday `w`. Each block advances four weekdays and four lodges. The zero-based block is `2w mod 7`, and the lodge is `(10 + 4 × block + offset) mod 28` from 角. Seven blocks return both cycles to their origins after 420 days.

**Classification.** Successive groups of seven are east/青龙, north/玄武, west/白虎 and south/朱雀. Within each, 木、金、土、日、月、火、水 denote the seven luminaries, not a five-element score. The [emblem mapping](../crates/calendar-core/src/tong_sheng/mansions.rs) follows XJ-01, including 斗/獬, 壁/㺄 and 井/犴; `Xie`, `Yu` and `An` avoid speculative species translations. Animal imagery is separate from A4's zodiac and A5's deity names. No daily auspice class, personal reading, hourly continuation, lunar reset, omitted 牛, leap adjustment or exceptional repeat is asserted.

**Worked control.** From the above Sunday to 2026-01-01 count `26 × 365 + 7 − 246 = 9,251` days, or 22 complete joint cycles plus 11 days. Thus 虚 advances to 井. Jan 8 starts 角, Feb 4 ends at 轸, and Feb 5 returns to 角. The next 甲子 (Feb 19) is 奎, not 虚. Both Dec 31 transitions advance by one; the 2028 leap day and leap lunar month count like any other civil dates. [Tests](../crates/calendar-core/tests/mansions.rs) use independent Gregorian counting, not independent historical verification.

**Disposition.** Same historical-work and digital-edition limits as the [witness register](#witnesses-and-rights-decisions). The NAOJ references are copyright, used for factual comparison only. No external calendar output, diagram, translation or prose is imported. Separate practitioner checks of the phase, variant names and local conventions, rights review and display approval are outstanding. No SG coverage or permission for publication follows.

## Remaining review and locality gates

- Confirm the exact edition, pagination and variants against a second witness. The Wikisource text and CADAL scan are representations of the same tradition, not independent local agreement. The inspected PDFs are not Malaysian editions.
- Have an independent practitioner work held-out dates without consulting code or this example table. Preserve a private discrepancy log with permission references. Resolve all disagreements before enabling any applicable rule. Distinguish matching the historical method from matching a named publisher.
- MY print matches measured: **none**. SG review: **not run**. No permission to claim print equivalence, no practitioner sign-off, no cleared modern translations. A4, A5, C and personal systems each require further method-specific evidence. See the [source audit and draft questionnaire](YI-JI-SOURCES.md); owner approval is required before outreach.
