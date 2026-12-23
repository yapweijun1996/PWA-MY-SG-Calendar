# Tong Sheng: daily method and separate proposals

## Shipped in the local app: D60 v1

Malaysia Heritage → Red tear-off, in the lunar box and as 日柱 in the almanac block. Settings hides both independently. The name and position belong to the selected Gregorian day, not the lunar year, animal, month, holiday jurisdiction, solar term or a person's chart. Chinese names are printed with Mandarin pinyin in all four locales. Translation and Malaysian cultural review are outstanding. No image, web lookup, external runtime or additional pack is used.

[HKO, Heavenly Stems and Earthly Branches](https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm), table 2, describes the sequence, **not its date anchor**. For the latter see Reingold and Dershowitz, *Calendrical Calculations*, and [Calendrica 4.0](https://github.com/EdReingold/calendar-code2/blob/9afc1f3277b839db1a70c2350d6c708ac83df78f/calendar.l#L5558-L5567) (source header Apache-2.0). With Gregorian 0001-01-01 = fixed day 1, take fixed day minus 45 in a one-based cycle. Thus 2000-01-07 (730126) is position 1, 甲子. [Our implementation](../app/src/domain/day-cycle.ts) counts whole dates from that anchor, normalizes negative offsets modulo 60, and indexes 10 stems and 12 branches. Original arithmetic, not a port or copied table. Midnight changes the selected civil day; 23:00 does not. UTC arithmetic is not conversion of a birth instant. Range 1900-01-01 through 2100-12-31; malformed or unsupported dates return null. Lunar coverage can be unavailable independently.

[Tests](../app/src/domain/day-cycle.test.ts) enumerate Gregorian month lengths and compare all 73,414 positions to the fixed-day rule. This is an algorithm cross-check, not 73,414 separately sourced observations. Independent daytime checkpoints: 2012-12-27 壬戌 (6tail `Lunar.test.js` test22), 2019-01-29 丙寅 (cnlunar `get_day8Char` anchor), 2022-03-12 甲子 (lunisolar `SB0_DATE`). These do not establish consensus at 23:00.

## Sheet fields

The sheet always lists the same 19 fields, so a gap is visible instead of missing. The layout follows the owner's reference picture of 2026-12-23; its sample values were not used.

**Owner decision, 2026-12-23:** every field is published, 宜 and 忌 included, although no expert has reviewed them. The block always carries "传统参考，未经审核". The recommendation had been to keep the good-or-bad fields local. Before that day only 日柱 was published.

| Field | Shown |
| --- | --- |
| 日柱 | D60 v1 |
| 年柱, 月柱, 冲煞, 建除十二神, 值神 | A2–A5 results by civil date, 2026–2028; 暂无资料 outside it |
| 吉时, with hour notes | Yellow-path hours, clock times and traditional marks, 1900–2100 |
| 福神方位 | Direction by day stem, 1900–2100 |
| 喜神方位 | Table by day stem, 1900–2100 |
| 纳音 | Day 1900–2100; year and month from the 年柱 and 月柱 pillars, 2026–2028 |
| 二十八星宿 | Daily lodge, luminary and animal, 2026–2028 |
| 五行, 财神方位, 胎神占方, 彭祖百忌 | Tables by day stem, branch or sixty-day position, 1900–2100 |
| 宜, 忌, 吉神, 凶神 | Printed monthly table of 協紀 volumes 20–31, 2026–2028 |

The lunar box adds the sixty-day position, which is D60 v1 itself, with 阴 or 阳 (even or odd position). While two year names are printed, 纳音 lists both years in the same order.

Clock times on the sheet (solar term, sunrise, sunset, moonrise, moonset) and the lit part of the Moon are computed facts, not almanac rules: [method and checks](DATA-SOURCES.md#clock-times-of-the-sun-and-moon).

Three more values are plain calendar arithmetic: the day of the year, the ISO 8601 week (Monday start, so 2027-01-01 is in week 53 whatever the week-start setting) and the length of the lunar month, 大 (30) or 小 (29), read from the [lunar pack](DATA-CONTRACT.md#calendar-adapter-contract). The length is left out for a month that runs past the pack.

Owner decisions of 2026-12-23. They choose a convention; they are not an independent review.

- **年柱:** 立春 by civil date. When the lunar year name differs, between 立春 and 正月初一, both are printed.
- **Day change:** midnight. 23:00–24:00 keeps the same day's 子 hour and stem.
- **吉时:** the six yellow hours of the day branch, plus all marks printed in 協紀 volume 32. There is no combined score. The sheet shows all twelve hours, 吉 for yellow and 凶 for black; an hour that is also 日破 has a 破 beside it. Rules: [research, section 6](TONG-SHENG-RULE-FIELDS.md#6-吉时-hourly).
- **福神:** the scheme common in modern calendar software. No classical source was found, and 玉匣記 differs for nine of ten stems: [comparison](TONG-SHENG-TABLE-FIELDS.md#福神方位).
- **五行:** all three elements of the day, each named: 干, 支 and 纳音.
- **财神:** the only complete scheme found. One classical-style source, 玉匣記; two libraries agree: [comparison](TONG-SHENG-TABLE-FIELDS.md#財神方位).
- **胎神:** place and direction as in modern tables. Texts support the places; the directions come from passages about 日遊神 and 鶴神: [research](TONG-SHENG-TABLE-FIELDS.md#胎神占方).
- **彭祖百忌:** the two short lines of 協紀 volume 35 with a plain description in the reader's language, Chinese included. No second clauses.

胎神 and 彭祖百忌 touch on pregnancy and medicine. Wherever they show, the block also prints "非医疗建议" (not medical advice), and the descriptions never tell the reader to do or skip anything.

- **宜, 忌:** the whole printed table, not a selection. On 四离, 四绝, 上朔 and 晦 days the printed row stays and a line above it names the day and the book's own limit. On phones a list of more than 12 opens with six to nine names and one tap shows the rest (owner decision, 2026-12-23). The everyday matters shown first (嫁娶, 出行, 移徙, 开市, 求医疗病, 剃头, 修造动土, 立券, 安床) are this app's choice, not the book's, and the box says so.

### Monthly table 宜忌

[Table](../data/curated/xieji-month-table.psv) · [names and misprints](../data/curated/xieji-month-names.json) · [build](../scripts/build-day-advice.mjs) · [lookup](../app/src/domain/day-advice.ts) · [tests](../app/src/domain/day-advice.test.ts). Key: the month branch by 节 and the day pillar, so 12 × 60 = 720 rows. Method: 欽定協紀辨方書 (1741, public domain), read from page scans; the scan items are listed in the table header.

Evidence, 2026-12-23:

- Two separate AI readings of every page agreed on 716 of 720 rows. The other four were misprints or unclear characters, settled on the scan. Both readers use the same model, so this is not a human review.
- The build stops unless every pillar and officer is in sequence, every name is in the dictionary, and no activity is on both sides.
- Spirits that must fall on five days a month appear 59–61 times in the year after correction.
- The older [B2–B3 rules](#native-b2-monthly-marriage-research), written before the table existed, agree on 97.8% of 7,824 cells (489 rows of 2026–2028). Twelve pages with differences were read again: the copy matched the scan every time. The rules are not corrected to fit.
- 21 misprints are corrected for display. Each one is listed with its printed and read form.

Not included: other yearly overlays of volumes 9–10 (气往亡, 土王用事, 反支, 朔, 望, 月忌, 长星, 短星, 无禄). Other almanac houses use other tables, and no Malaysian or Singaporean print edition was compared. The table loads in its own chunk, about 100 kB, which the service worker keeps for offline use.

喜神, 纳音 and 二十八星宿 need no choice of tradition; 纳音 uses one spelling set (路旁土, 井泉水, 沙中金). On 2026-12-23 all 1,096 days of 2026–2028 matched the [native C1 lodge](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract). lunar-javascript also agreed, apart from its animal characters for 壁 and 胃 and its 纳音 spelling 泉中水.

[Hours](../app/src/domain/day-hours.ts), [lookups](../app/src/domain/day-lookups.ts) and tests: [hours](../app/src/domain/day-hours.test.ts), [lookups](../app/src/domain/day-lookups.test.ts). The lookup test holds all sixty 胎神 cells and the worked days of the table research. The tests hold the printed cells of 2026-12-22 to 24 and part of 12-16 and 12-17. On 2026-12-23 a one-off comparison of 120 days with lunar-javascript 1.7.9 found no difference in hour stem, deity, path, 旬空 or 福神. That is a regression check, not proof of the tradition.

暂无资料 (unavailable) means the rule does not cover the date or the engine failed. `heritage.spec.ts` checks the fields in both builds and `test-pwa.mjs` checks them offline. The review in the [engine plan](TONG-SHENG-ENGINE-PLAN.md) is still outstanding; it now decides when the "not reviewed" note may go, not whether the fields show.

## Native A1: internal arithmetic only

[calendar_core::tong_sheng::day_facts](../crates/calendar-core/src/tong_sheng.rs) implements `chinese-day-name/d60-v1` for 1900–2100. It takes a validated Gregorian `CivilDate`, uses 2000-01-07 = JDN 2451551 as its anchor and returns a one-based position plus zero-based stem and branch indices. [Rust tests](../crates/calendar-core/tests/tong_sheng.rs) cover every supported date, impossible inputs and both range edges. The [worker](TONG-SHENG-INTERFACES.md#abi-migration-and-worker-transport) retains the numeric position lookup introduced in ABI 3. The tear-off still uses the independent TypeScript implementation; neither path computes advice.

## Native A2: solar year and month research

The [Rust pilot](TONG-SHENG-INTERFACES.md#a2-native-solar-contract) compares Li Chun and jie transitions by local date versus UT instant for 2026–2028 (+08:00). These are alternative hypotheses, not an approved MY or SG convention. Neither lunar month numbering nor Lunar New Year controls them. The [ABI 4 research record](TONG-SHENG-INTERFACES.md#abi-4-research-record) exposes A2–A4 internally only; ABI 5 adds A5 through a separate record.

## Native A3: twelve officers

The [candidate rotation](TONG-SHENG-INTERFACES.md#a3-native-officer-contract) uses the A1 day branch and A2 solar month builder. For example, under the date convention, both 2026-02-03 and 2026-02-04 yield 危 because both branches advance. Under the instant convention the officer changes within February 4. Neither convention has been approved for local advice. No UI exposure.

## Native A4: day opposition and sha

The [internal 2026–2028 pilot](TONG-SHENG-INTERFACES.md#a4-native-clash-contract) derives the opposite branch and its animal from the civil day. A separate research hypothesis uses the original day's trine for a cardinal sha direction. The [historical references](TONG-SHENG-RULE-RESEARCH.md#candidate-a4-opposition-animal-and-daily-direction) do not establish a local daily rule. No opposing stem, personal judgment, advice or UI.

## Native A5: daily deity and path

The [daily rotation](TONG-SHENG-INTERFACES.md#a5-native-deity-contract) uses the solar month to locate 青龙, then the day branch to select one of twelve deities and its 黄道 or 黑道 class. [Worked examples](TONG-SHENG-RULE-RESEARCH.md#candidate-a5-daily-deity-rotation) show why the path can change even when the officer repeats. This 2026–2028 research method does not rate activities or hours. Available internally through [ABI 5](TONG-SHENG-INTERFACES.md#abi-5-daily-deity-record); no UI or advice.

## Native B1: marriage markers

The [candidate register](TONG-SHENG-RULE-RESEARCH.md#b1-candidate-register) models the 嫁娶 entry separately from engagement, registration and banquets. [B1](TONG-SHENG-INTERFACES.md#b1-native-marker-contract) preserves each match, miss, explicit exception and unavailable reason. Opposing markers can coexist. It does not say whether a day is suitable for a wedding. No UI or WASM export.

## Native B2: monthly marriage research

The [monthly resolver](TONG-SHENG-INTERFACES.md#b2-native-marriage-contract) compares the B1 markers, six grades, specific exceptions and linked omissions for 嫁娶. [Scope and interpretation](TONG-SHENG-RULE-RESEARCH.md#b2-monthly-marriage-hypothesis) are provisional. A missing annotation is not permission. This is not an annually adjusted almanac, personal selection or released recommendation.

## Native B3: additional activity candidates

The [monthly subset](TONG-SHENG-INTERFACES.md#b3-native-activity-subset) distinguishes ten [activity IDs](TONG-SHENG-RULE-RESEARCH.md#b3-activity-dictionary-and-evidence). Nine have research paths. Construction and renovation share a source rule, not an identity. Home entry has no independent monthly entry and does not inherit moving. No public advice or annual adjustment.

## Native C1: daily mansions

The [daily mansion](TONG-SHENG-INTERFACES.md#c1-native-mansion-contract) advances at civil midnight. The [seven-block hypothesis](TONG-SHENG-RULE-RESEARCH.md#c1-daily-mansion-hypothesis) identifies a traditional label, quadrant, luminary and animal emblem, not an observed position or a good/bad day. No public display.

## Package assessment (2026-12-19)

Inspected published archives, README, source, licence files and repository metadata; no third-party package installed or redistributed. Dates below are release dates (UTC); all three repositories were unarchived with last push on the respective release date. This is activity evidence, not a support guarantee. Bytes are archive or raw file sizes, not production bundle deltas.

| Candidate | Rights and maintenance | Method, provenance and offline cost |
| --- | --- | --- |
| [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) [1.7.9](https://registry.npmjs.org/lunar-javascript/-/lunar-javascript-1.7.9.tgz) | MIT, Copyright (c) 2018 6tail, 2026-12-09 | Standalone JS, 436,868 B `lunar.js`, 124,694 B tgz. Astronomical calculations; civil and late-Zi variants, day advice can use exact vs date-based month. No verified field-specific range or edition/rights chain found for encoded `DAY_YI_JI` and `TIME_YI_JI`. Broad date acceptance is not validation. |
| [OPN48/cnlunar](https://github.com/OPN48/cnlunar) [0.2.5](https://pypi.org/project/cnlunar/0.2.5/) | MIT, Copyright (c) 2025 OPN48, 2026-10-09 | Python; 91,160 B source tgz, 49,973 B wheel, not browser JS. Could precompute offline, subject to output rights. HKO-derived 1901–2100 tables; 23:00 rollover, pillar-month vs lunar-month rule options; cites *Qinding Xieji Bianfang Shu* and other commentaries. |
| [waterbeside/lunisolar](https://github.com/waterbeside/lunisolar) [2.6.0](https://registry.npmjs.org/lunisolar/-/lunisolar-2.6.0.tgz) | Package author Natron Kan, `GPL-3.0`, GNU GPL version 3 text, 2025-08-01. No assumption of a later-version grant. | Offline JS 45,967 B core + 80,175 B `theGods` before extra locales. HKO crawler tables 1901–2100; day-resolution terms, 23:00 rollover; plugin cites *Xieji Bianfang Shu*. |

For either MIT implementation retain the respective copyright and full permission/disclaimer notice in copies or substantial portions. GPLv3 is not a drop-in for MIT-only combined distribution: preserve notices, provide licence and corresponding source and comply with copyleft for a combined work; no bundling proposed. No conclusion that historic texts, modern annotations, scraped HKO pages, compressed tables or generated outputs share a code licence. Table year spans do not certify edge lookups. No package was used to replace existing lunar or astronomy methods.

**Unavailable, not empty:** 宜/忌 needs an approved edition, activity vocabulary, month rule and conflict precedence. 冲煞 needs agreement on opposite branch vs full stem/animal and directional scheme. 吉时 needs a chosen auspice rule, location/time basis and split-Zi treatment; shichen names alone do not establish luck. The [native C2 interval foundation](TONG-SHENG-INTERFACES.md#c2-local-hour-interval-contract) now defines fixed +08:00 two-hour boundaries and split 子 across civil midnight, without stems or verdicts. Before enabling any: record edition/page, redistribution permission and attribution per input, method ID/range, independent annotated Malaysian reference days including contradictions, leap months, term and Zi boundaries, plus reviewer sign-off. Keep results out of regional events and planning.

See the [daily 宜忌 source audit, sample comparison and proposed offline contract](YI-JI-SOURCES.md) for the 2345 table provenance, publisher questionnaire and release gates. No advice source has been cleared.

## Proposed in-house Rust/WASM engine

See the [detailed implementation plan](TONG-SHENG-ENGINE-PLAN.md) for the full A–D4 work breakdown, single-activity pilot, personal-data boundaries and [release evidence](TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover).

**Preferred direction, not shipped.** We can develop and maintain our own daily 宜忌 method without buying annual outputs or depending on a remote API. Missing publisher access blocks claims about matching that edition, not independent engineering. The engine would express a named interpretation, not universal advice or a Malaysian or Singaporean official standard.

1. **Specify the method.** Start with a rights-reviewed edition of *Qinding Xieji Bianfang Shu* as a research candidate. Register each rule’s ID, edition/page, input rights, interpretation, precedence, exceptions and counterexamples. Write original rules and vocabulary; do not reconstruct a vendor’s tables. Decide day rollover, zone, month and leap-month treatment, jie date vs instant and handling of intraday changes before computing daily lists.
2. **Implement in Rust.** Use pure functions in `calendar-core` for date inputs, month and day cycles and the rules required by the selected method. Include 十二建除, 吉神/凶煞, 二十八宿 or 黄黑道 only where an accepted rule requires them. Resolve competing activities by documented precedence, retaining rule IDs for explanation. 冲煞, 吉时 and personal charts need separate specifications and approval.
3. **Expose through WASM.** Pass a civil date, explicit locality and method version through `calendar-wasm`. Return stable activity IDs, supporting rule IDs, qualifiers, source/version and coverage, or a typed unavailable reason. Never guess through missing inputs, uncertain term boundaries or unresolved conflicts. React renders reviewed labels in the four locales. A missing module must not hide D60 or affect holidays, astronomy or observances.
4. **Validate before display.** Target 2026–2028 for research only, including leap month 5. Test native Rust against independently worked rule fixtures, then require WASM parity, offline relaunch and device-timezone invariance. Parity is not independent validation. Require rights review and Malaysian practitioner sign-off; use authorized print comparisons for edition claims and assess SG separately. Publish only the reviewed method, scope and dates. Keep advice unavailable until these gates pass.

The [P0 review](TONG-SHENG-P0.md) records engineering checks and limits. The [historical rule register](TONG-SHENG-RULE-RESEARCH.md) and [Rust/WASM boundary design](TONG-SHENG-INTERFACES.md) document research and implementation boundaries, not validated local almanac outputs.

## Option D: optional personal four pillars (planned, not shipped)

The owner selected the [A → B → C → D roadmap](TONG-SHENG-ENGINE-PLAN.md#option-d-roadmap). The personal engine is separate from general daily advice. The following conventions remain proposals, not approved rules.

No birth form, persisted fields, network calls or chart now. Proposed first scope: Gregorian births 1982–2025 inclusive, Singapore, peninsular Malaysia and East Malaysia only. Choose birthplace from an offline reviewed locality list mapped to `Asia/Singapore`, `Asia/Kuala_Lumpur` or `Asia/Kuching`; confirm the zone. Request local date and HH:mm with precision or explicit **unknown**, not a default noon. Use a pinned [IANA tzdb](https://www.iana.org/time-zones) release and record its version and resolved offset. Never use the device zone or extrapolate +08 backwards: [Asia transitions](https://github.com/eggert/tz/blob/main/asia) include Singapore's +07:30 → +08 at 1981-12-31 16:00 UTC. Reject earlier dates, unreviewed localities and nonexistent times; ambiguous times need explicit offset selection. No longitude or apparent-solar-time correction proposed.

Candidate conventions requiring approval: year at the instant of Li Chun (315°), months at the twelve jie (315° then 30° increments, not lunar month starts), new side inclusive. Use HKO tables 3–5 for two-hour branches, month and hour stem derivation. Day changes at civil midnight; propose deriving both halves of Zi from their respective civil day. Require independent review of this split, not silent adoption of one library. Compare UTC instants, not formatted term dates. Existing term errors reach 14.65 minutes versus DE440s (see [PRD](PRD.md)); treat ±20 minutes as a screening envelope, not a precision guarantee. Require reviewed ephemeris fixtures and an approved error budget before enabling. If the input interval overlaps a boundary plus uncertainty, suppress affected pillars and explain why. Unknown time spans the full local day: omit hour; show only invariant, independently verified pillars. No chart for unsupported inputs.

Fixture plan (synthetic local times, not user records):

- Independent package checkpoints from 6tail `EightChar.test.js` tests 1–4: 2005-12-23 08:37 → 乙酉 / 戊子 / 辛巳 / 壬辰; 1988-02-02 22:30 → 丁卯 / 癸丑 / 丁亥 / 辛亥 versus Feb 15 22:30 → 戊辰 / 甲寅 / 庚子 / 丁亥. At Feb 15 23:30 the two sects disagree on 庚子 vs 辛丑. These are candidate comparisons, not verified local birth fixtures.
- Obtain second, independently worked charts for those times, 22:59/23:00/23:59/00:00/00:59/01:00 and every branch boundary. Pair JPL reference instants with independently annotated year/month expectations immediately before, at and after all twelve jie, including Li Chun; test inside/outside uncertainty and a leap lunar month. Unknown time on Li Chun must hide year/month/hour, ordinary unknown time must hide hour. Check 1981 gap rejection, first/last supported minutes, bad zones and device-zone independence. Exact boundary charts and unknown-time tests are **not verified**; no runtime to test yet.
- Default ephemeral in memory, clear on close. Separate opt-in save in an app-owned IndexedDB store, visible saved status, edit, delete one/all and verify deletion after offline restart. No names required, no URLs, logs, analytics, service-worker caches or exports containing birth inputs; no transmission. Explain shared-device access and eviction. Test declined storage, deletion and network isolation before release.

## Proposal only: cultural interpretation

Separate switches, off by default. General daily cards never depend on a chart. Personal cards require an explicit request and only verified, unambiguous chart inputs. Keep both outside calendar facts and holiday lists. Each deterministic rule needs a stable ID, tradition, edition/page, rights record, required inputs, precedence, counterexamples, version and reviewed original text per locale. Display the rule and why it matched, with a cultural-not-predictive label. Suppress conflicting or unsupported readings; never imply guaranteed outcomes, medical or financial direction, or generated prose as calculation. No approved corpus, content rights or reference interpretations yet; no fortune engine or generated readings shipped.
