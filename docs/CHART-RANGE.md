# Personal chart dates and historical clocks

Implemented for [R08](PRD.md#r08-personal-charts) in the opt-in Rust engine
and the isolated [private WASM module](../crates/calendar-wasm/examples/private.rs).
Private ABI 2 accepts Gregorian birth dates from **1900-01-01 through 2100-12-31**
inclusive. The synthetic module keeps ABI 1 and accepts only its fixed examples.
Ordinary calendar data, public astronomy limits, the public lunar table builder
and the 2026–2028 almanac pilot retain their separate coverage.

## Civil clock

[Birth](../crates/calendar-core/src/personal/time.rs) resolves a local wall
minute or an entire unknown-time day. The static model uses IANA tzdb 2025b
[asia](https://raw.githubusercontent.com/eggert/tz/2025b/asia) for Singapore
and Kuching, including the NBorneo seasonal rules. For Kuala Lumpur it uses
[backzone](https://raw.githubusercontent.com/eggert/tz/2025b/backzone).
The standard [backward](https://raw.githubusercontent.com/eggert/tz/2025b/backward)
link to Singapore would lose the distinct Kuala Lumpur offset in 1900.
A host timezone or a browser's time zone database never chooses the result.

| Region ID | Representative zone | Offset at the start of 1900 | 1944 | 1970 | From 1982 |
| --- | --- | --- | --- | --- | --- |
| 0 | Asia/Singapore | +06:55:25 | +09:00 | +07:30 | +08:00 |
| 1 | Asia/Kuala_Lumpur | +06:46:46 | +09:00 | +07:30 | +08:00 |
| 2 | Asia/Kuching | +07:21:20 | +09:00 | +08:00 | +08:00 |

The model retains seconds. A known minute represents the half-open interval
from its start to the next minute. Any overlap with a skipped or repeated
wall interval blocks that input, including partial minutes at early mean-time
changes. An unknown time is withheld if any part of that day is affected.
For example, the Singapore and peninsula clocks advanced from 23:30 on
1981-12-31 to 00:00 on 1982-01-01. In Kuching the seasonal rollback at
midnight on December 14 repeated 23:40–23:59 on **December 13** in 1935–1941.

The resolved offset converts the birth interval to UT for BaZi solar pillars.
Allow one second of additional separation around the input when comparing with
the model's ±20 minute term windows. Optional [apparent solar time](PRIVATE-CLOCK.md)
uses the offset in fractional minutes, including historical seconds. Only the
day and hour clock move. The adjacent winter, term and day contexts allow the
first and last birth dates to use the same rules as interior dates. The
[Espenak–Meeus polynomial](https://eclipse.gsfc.nasa.gov/SEhelp/deltatpoly2004.html)
for 1860–1900 supplies the earlier context.

## Calendar conversion

The [lunar resolver](../crates/calendar-core/src/personal/lunar.rs) matches the
entered civil **date label** to a computed Chinese calendar at fixed +08.
This also governs Zi Wei. A historical wall offset never shifts this calendar
label to another date. The clock is checked separately after lunar input has
been converted back to Gregorian. The lunar year changes on regular month 1,
day 1. The original leap flag survives conversion and any subsequent palace
placement policy.

The [calendar builder](../crates/calendar-core/src/chinese.rs) repeats the
winter-solstice and principal-term rules after shifting solar terms by ±20
minutes and new moons by ±3 minutes in separate passes. A changed lunar
label is withheld. Inverse lookup uses the exact lunar year, month, leap
flag and day, followed by the same forward check. Labels present only in
sensitivity passes also return uncertainty. Impossible leap months or day 30
of a short month never roll into the next month.

- The first Gregorian date is lunar 1899-12-01. The last is lunar 2100-12-01,
  also shown in the [HKO 2100 table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2100e.pdf).
  A lunar date outside those bounds cannot extend the Gregorian input range.
- Regular 2023-02-15 maps to March 6. Leap 2023-02-15 maps to April 5, as in
  the [HKO 2023 table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2023e.pdf).
- The [HKO 1984 table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/1984e.pdf)
  records leap month 10 beginning on November 23. This model withholds that
  conversion because its winter solstice is sensitive to the day boundary.
  A Gregorian BaZi calculation can still use independent solar evidence.

## Private ABI 2

All scalar arguments and return values below are signed 32-bit integers.
A date is packed as YYYYMMDD. The time is a local minute from 0 to 1439 or
−1 for unknown. The existing calculation row lengths and field IDs are unchanged.

| Export | Successful return |
| --- | --- |
| `private_offset_seconds(date, minute, region)` | Seconds east of UT |
| `private_lunar(gregorian)` | Lunar YYYYMMDD plus 100000000 for a leap month |
| `private_gregorian(lunar, leap)` | Gregorian YYYYMMDD. Pass the unmarked lunar number and a separate 0 or 1 |
| `private_calculate(method, date, minute, region, policy, longitude)` | Existing chart field count. Invalid requests clear the result and return zero |

The three new scalar functions report −1 for invalid input, −2 for uncertain
or unavailable lunar conversion, −3 for a range error, −4 for a skipped wall
minute, −5 for a repeated wall minute and −6 for unknown time on an affected
day. Only the astronomical table and its alternative labels are memoized.
Discard the per-request WASM instance after reading the result.

## Evidence and remaining limits

- [Time tests](../crates/calendar-core/tests/personal_time.rs) exercise all 31
  modeled offset changes across the three representatives. [BaZi tests](../crates/calendar-core/tests/personal_bazi.rs)
  check all 2,412 jie and 2,412 principal terms against the JPL fixture in the
  Singapore clock, plus the 1900 Li Chun crossing in all three zones.
- [Lunar tests](../crates/calendar-core/tests/personal_lunar.rs) visit 73,414
  Gregorian days. Of these, 72,909 convert both ways, including 2,050 leap-month
  days. The remaining 505 are explicitly uncertain. All 72,523 stable dates in
  200 complete winter-to-winter spans agree with an independent reconstruction
  from [USNO moon phases](../tests/fixtures/moon-phases-usno-1900-2100.csv) and
  [JPL solar terms](../tests/fixtures/solar-terms-jpl-1900-2100.csv).
  The two partial spans at the edges lack a full pair of reference winters.
- [IANA's historical limitations](https://data.iana.org/time-zones/tzdb-2025b/theory.html)
  matter especially before 1970. Representative city histories, early mean
  times, seasonal changes and wartime transitions can differ from local
  records. Future dates continue the pinned rules. The model has no way to
  select the earlier or later occurrence of a repeated minute.
- The fixed +08 calendar is a research convention. Historical local almanacs,
  future clock legislation and actual future Earth rotation can differ from
  the model. [HKO also flags near-midnight uncertainty](https://www.hko.gov.hk/en/gts/time/conversion.htm).
  The sensitivity passes provide a reproducible screen without guaranteeing
  an error bound or certifying historical records.

Run locally from the repository root.

```sh
cargo test --workspace --features private-research
cargo test -p calendar-wasm --features private-research --example private --example personal
cargo clippy --workspace --all-targets --features private-research -- -D warnings
```
