# BaZi and Zi Wei technical cross-checks

TKT-20261227-001 item 9 · 2026-12-27 · [R08.8 verification](PRD.md#r08-personal-charts)

**Status.** Automated technical comparison complete for the cases below.
Independent practitioner review is open. No personal records were used. These
checks do not validate a reading, prediction or tradition. No confirmed
incorrect pillar or placement was found in these cases. The conservative
withholding in Kuching is recorded below. No production rule changed.

## Reproduce locally

From the repository root, run the [six reference tests](../crates/calendar-core/tests/personal_cross_checks.rs).
Their expected outputs are frozen in the test file. Running the tests does
not download calendars or invoke a second implementation.

```sh
cargo test --offline -p calendar-core --features personal-research --test personal_cross_checks
cargo test --offline -p calendar-core --features personal-research
```

The second command includes the existing [HKO civil-hour examples](../crates/calendar-core/tests/bazi_almanac.rs),
[2,412 jie and 2,412 principal terms](../crates/calendar-core/tests/personal_bazi.rs),
[historical transitions](../crates/calendar-core/tests/personal_time.rs),
[lunar comparisons](../crates/calendar-core/tests/personal_lunar.rs) and
[Zi Wei edge cases](../crates/calendar-core/tests/personal_ziwei.rs).
The new checks use each of Singapore, peninsular Malaysia and East Malaysia.
The counts include repeated civil labels under different regions or policies.

| New assertions by input and policy | Coverage |
| --- | --- |
| 30 BaZi charts | 21 historical and 9 late-Zi cases. 23 have four stable pillars and 7 withhold one or both solar pillars. |
| 486 complete Zi Wei placements | 450 bureau/day cases, 9 historical, 18 leap-policy and 9 lunar-year boundary cases. Each compares the original lunar label and inverse, 12 stem-branch palaces, Body, bureau and 14 principal stars. |
| 54 withheld Zi Wei placements | Six civil dates × three regions × three leap policies. All withhold placement while BaZi day and hour remain available. |

## BaZi inputs and reference boundaries

The [historical clock model](CHART-RANGE.md) follows tzdb 2025b
[asia](https://raw.githubusercontent.com/eggert/tz/2025b/asia) for Singapore
and Kuching including NBorneo, and [backzone](https://raw.githubusercontent.com/eggert/tz/2025b/backzone)
for Kuala Lumpur. The [DE440s reference](../tests/fixtures/solar-terms-jpl-1900-2100.csv)
is independent of the app's approximate solar longitude. To reproduce the
wall labels below, subtract 2440587.5 from the UT Julian day, count that many
days from 1970-01-01 00:00 UT and add the historical offset. Seconds are rounded.

| Event | UT Julian day | Singapore and Kuala Lumpur | Kuching |
| --- | ---: | --- | --- |
| Cold Dew, 1936-10-08 | 2428449.980833 | 18:52:24 (+07:20) | 19:52:24 (+08:20) |
| Li Chun, 1944-02-05 | 2431125.432576 | 07:22:55 (+09) | 07:22:55 (+09) |
| Li Chun, 1970-02-04 | 2440621.740095 | 13:15:44 (+07:30) | 13:45:44 (+08) |

- At 19:16 in 1936 the expected month is 戊戌 in Singapore and Kuala Lumpur
  and 丁酉 in Kuching. The other three pillars agree across the regions.
- **Reproduced difference at 19:22 in Kuching.** The instant-based external
  result is still 丁酉. The local model places Cold Dew about 11.48 minutes
  earlier than DE440s, near 19:40:55. Its ±20 minute screen overlaps the
  input. The test checks the reference and model windows separately and
  requires 丙子 / withheld / 癸亥 / 壬戌 for the present method. This is
  a deliberately unavailable field. Recheck this case if the model changes.
- The 1944 sample crosses midnight between UT and the recorded local date.
  At 07:22 both solar pillars are unresolved. In 1970, 13:16 lies inside
  the Singapore and Kuala Lumpur screens and 13:46 inside Kuching's.
  A point result from another library cannot clear the project's time window.
- For 2025-08-08 23:59, [6tail sects 1 and 2](https://github.com/6tail/lunar-javascript/blob/eecd5d12c8221b82ce574dc2bad2d7aefcb46e56/__tests__/EightChar.test.js)
  give 庚戌 / 丙子 and 己酉 / 丙子 for day and hour respectively. Under the
  civil-day policy, [HKO tables 3 and 5](https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm)
  give 甲子 for Zi on the retained 己 day. The three conventions are separate.

## Zi Wei inputs and limitations

[HKO 2023–25](../tests/fixtures/chinese-hko-2023-2025-2028.csv) and
[HKO 2026–27](../tests/fixtures/chinese-hko-2026-2027.csv) supply modern
lunar labels. Historical lunar samples use the external library below.
All comparisons use the civil clock without true-solar correction. A
historical clock offset affects the BaZi solar instant. Zi Wei retains
the original date label under the project's fixed +08 lunar convention.

1. March 10 through April 8, 2024 covers all 30 days of regular lunar month
   two. The 04:00, 20:00, 12:00, 16:00 and 02:00 samples exercise water,
   wood, metal, earth and fire respectively. For each chart the external
   program provides a complete ordered palace ring and star signature.
   All reference signatures with the same Zi Wei anchor agree, so the test
   stores 12 signatures keyed by the **external** anchor. It never derives
   the expected star positions from Rust's placement offsets.
2. August 8 and 9, 2025 are leap month six days 15 and 16. With [iztro's
   leap switch](https://github.com/SylarLong/iztro/blob/v2.7.1/src/utils/index.ts#L96-L113)
   enabled, only day 16 advances. Disabling it keeps month six. For the
   project's whole-leap advance on day 15 the placement proxy is September 6,
   regular month seven day 15 of the same lunar year. This checks the
   effective-month inputs only. The original date must remain leap six.
3. [iztro's late-Zi setting](https://github.com/SylarLong/iztro/blob/v2.7.1/src/utils/date.ts)
   must use `current`. At 23:00 and 23:59 on February 16, 2026, Life is 丑
   and Zi Wei is 巳. At midnight Life becomes 寅 and Zi Wei becomes 辰.
   The comparator's default `forward` advances early and must not be mixed
   into the civil-midnight comparison.
4. [HKO flags three near-midnight new moons](https://www.hko.gov.hk/en/gts/time/conversion.htm).
   [USNO](../tests/fixtures/moon-phases-usno-1900-2100.csv) gives 2057-09-28
   16:00, 2089-09-04 15:59 and 2097-08-07 16:01 UT. Shifting by +08 puts
   them within a minute of midnight. The app's ±3 minute lunar screen
   withholds the two adjacent civil dates in each example.

## Regenerating the external facts

Optional, with registry access and Node 24. In a fresh temporary directory
outside the repository, install the exact versions below without lifecycle
scripts. Run each JavaScript block with Node in that directory using CommonJS.
No package is required by the app, the Rust code or the offline tests.
The sample sex argument is required by iztro. Sex-specific cycles and
secondary stars are outside the comparison.

```sh
npm install --ignore-scripts --no-save --no-audit --no-fund --package-lock=false iztro@2.7.1 lunar-javascript@1.7.7 dayjs@1.11.23 i18next@26.7.2 lunar-lite@0.2.9 lunar-typescript@1.8.8
```

For 6tail, evaluate the solar year and month at the equivalent +08 time
and the day and hour at the unshifted local label. All chosen conversions
stay inside the same local calendar date. For other examples a date carry
may be necessary. Apply the uncertainty checks above separately.

```js
const { Solar } = require('lunar-javascript')
function chart(ymd, minutes) {
  return Solar.fromYmdHms(...ymd, Math.floor(minutes / 60), minutes % 60, 0)
    .getLunar().getEightChar()
}
for (const [ymd, m, offsets] of [
  [[1936, 10, 8], 19 * 60 + 16, [440, 500]],
  [[1936, 10, 8], 19 * 60 + 22, [440, 500]],
  [[1944, 2, 5], 6 * 60 + 45, [540]],
  [[1944, 2, 5], 7 * 60 + 22, [540]],
  [[1944, 2, 5], 7 * 60 + 55, [540]],
  [[1970, 2, 4], 13 * 60 + 16, [450, 480]],
  [[1970, 2, 4], 13 * 60 + 46, [450, 480]]
]) {
  for (const east of offsets) {
    const local = chart(ymd, m)
    const instant = chart(ymd, m + 480 - east)
    console.log(ymd, m, east, instant.getYear(), instant.getMonth(), local.getDay(), local.getTime())
  }
}
for (const sect of [1, 2]) {
  const c = chart([2025, 8, 8], 1439)
  c.setSect(sect)
  console.log(sect, c.getYear(), c.getMonth(), c.getDay(), c.getTime())
}
```

For iztro the hour argument is the Zi-based interval index, with 12
denoting late Zi. The `仆役` position corresponds to Friends in the app.
The main loop emits one row per bureau and the 12 full signatures. The
additional rows identify historical, leap and lunar-year boundary cases.

```js
const { astro } = require('iztro')
astro.config({ dayDivide: 'current', yearDivide: 'normal' })
const ring = '命宫 兄弟 夫妻 子女 财帛 疾厄 迁移 仆役 官禄 田宅 福德 父母'.split(' ')
const stars = '紫微 天机 太阳 武曲 天同 廉贞 天府 太阴 贪狼 巨门 天相 天梁 七杀 破军'.split(' ')
const signatures = new Map()
function reference(date, hour, split = true) {
  const a = astro.bySolar(date, hour, '女', split, 'zh-CN')
  const at = name => a.palaces.find(p => p.name === name)
  const palaces = ring.map(name => at(name).heavenlyStem + at(name).earthlyBranch).join('')
  const signature = stars.map(name => a.palaces.find(p =>
    p.majorStars.some(s => s.name === name)).earthlyBranch).join('')
  const anchor = signature[0]
  if (signatures.has(anchor) && signatures.get(anchor) !== signature) throw Error(date)
  signatures.set(anchor, signature)
  const ringKey = [palaces, a.earthlyBranchOfBodyPalace, a.fiveElementsClass].join(' ')
  return { ringKey, anchor, lunar: a.lunarDate }
}
for (const hour of [2, 10, 6, 8, 1]) {
  let days = '', key
  for (let i = 0; i < 30; i++) {
    const date = new Date(Date.UTC(2024, 2, 10 + i)).toISOString().slice(0, 10)
    const r = reference(date, hour)
    if (key && key !== r.ringKey) throw Error(date)
    key = r.ringKey
    days += r.anchor
  }
  console.log(hour, key, days)
}
for (const s of signatures.values()) console.log(s)
for (const args of [
  ['1936-10-08', 10], ['1944-02-05', 3], ['1970-02-04', 7],
  ['2025-08-08', 12], ['2025-09-06', 12], ['2025-08-09', 12], ['2025-08-09', 12, false],
  ['2026-02-16', 12], ['2026-02-17', 0]
]) {
  const r = reference(...args)
  console.log(args, r.lunar, r.ringKey, r.anchor)
}
```

## Open review

The two third-party implementations are external technical comparators.
They share traditional conventions and may share astronomical sources.
Software agreement cannot settle the [historical diagram gaps](PERSONAL-CHARTS-RESEARCH.md#five-bureau-cross-check).
Wood days 5 and 9 and metal day 30 give 寅, 辰 and 亥 in both programs.
An independent reader still needs to inspect a legible edition and derive
the placements without these outputs. Historical birthplace assumptions,
leap-month and late-Zi conventions, and interpretation text also remain
open to human review. This exercise covers the native Rust path. It does
not establish browser, WASM, printed-report or practitioner sign-off.
