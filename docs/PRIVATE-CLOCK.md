# Private chart clock

Status: experimental, loopback and origin-bound mobile previews. The [BaZi clock](../crates/calendar-core/src/personal/bazi/solar.rs)
can optionally classify day and hour by approximate local apparent solar time.
Regular calendar dates, solar term instants and Zi Wei Dou Shu keep their
existing clocks. This option does not establish a preferred school.

## Input and isolation

Use a Gregorian date in 1900–2100 or a resolved lunar equivalent and a region
supported by the [time resolver](../crates/calendar-core/src/personal/time.rs).
The [historical offset](CHART-RANGE.md) includes seconds. An unknown time can be used with the civil method. Apparent
time needs a known local minute and an east longitude from 99° to 120°
inclusive. The [form](../app/src/personal/PrivateEntry.tsx) uses the
[coordinates](../app/src/domain/capitals.ts) of the explicitly selected city.
They approximate that city only. They do not establish an exact birthplace or
represent all locations in a state. No device location is requested.

The [private build](../scripts/build-private-wasm.mjs) compiles the
[separate Rust example](../crates/calendar-wasm/examples/private.rs) with
`private-research`. Its ABI 2 exports `private_abi`, `private_offset_seconds`,
`private_lunar`, `private_gregorian`, `private_calculate` and
`private_field`. The synthetic example still accepts only fixture choices.
No private entry point is added to the synthetic or ordinary WASM module.

Both [adapter](../app/src/personal/privateAdapter.ts) and
[worker](../app/src/personal/private.worker.ts) check for HTTP(S) loopback
(`127.0.0.1`, `localhost`, `[::1]`) in local mode. In [mobile mode](MOBILE-CHARTS.md)
both require the exact configured HTTPS origin. Both validate the request. The worker fetches
only its fixed same-origin WASM asset. Birth details pass by message and
numeric arguments, outside request URLs, network payloads, logs and worker
storage. Explicit [encrypted saves](CHART-VAULT.md) are separate. The adapter terminates its dedicated worker on completion, failure,
cancellation or timeout. This limits retention without guaranteeing forensic
erasure. Keep the local build on loopback. A hostname check cannot prevent someone
with a copy of the binary from executing it elsewhere.

## Calculation

Method `noaa-fractional-year-local/v1` follows page 1 of NOAA GML's
[General Solar Position Calculations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF).
The fractional year uses the local day number, local fractional hour and
365 or 366 days. Evaluate the equation of time at the start of the supplied
minute. Longitude is positive east. Use fractional minutes until classification.

```text
correction = equation_of_time + 4 × longitude_degrees − offset_seconds / 60
apparent = civil_minute + correction
```

The display minute is the floor of the nominal value, wrapped at 1,440 minutes.
Return the signed day shift separately. For example, synthetic 2024-02-10
00:30 at 103.8° E shifts by about −78.92 minutes to 23:11 on February 9.
Civil mode returns null for the apparent minute and correction, with zero
day shift.

For classification, expand the full entered minute by two minutes on each side.
This project-defined sensitivity check uses the half-open interval
`[apparent − 2, apparent + 3)`. The correction stays fixed over this short
interval. The two endpoint minutes suffice because distinct calendar-day and
hour-branch changes are at least an hour apart. Test the selected
[late-Zi convention](PERSONAL-CHARTS-RESEARCH.md#2-bazi-calculation-choices)
at both ends, including a possible preceding or following date. Use adjacent
dates only for day arithmetic. The original birth range stays fixed.

- Withhold the day if its stem or branch changes. Without a stable day master,
  omit all Ten God relationships.
- Withhold the hour if its branch or stem basis changes. At midnight the branch
  can remain Zi while its basis changes.
- Always use the unshifted birth interval for year and month boundaries. Their
  stem and branch stay independent of the apparent clock. Their relationships
  to the day master can change.

NOAA's [calculation notes](https://gml.noaa.gov/grad/solcalc/calcdetails.html)
describe limitations of its solar calculator. No accuracy guarantee is assumed
for this approximation or for the two-minute screen. That screen cannot cover
an arbitrary birthplace error, a rounded birth record or differences between
traditions. Each degree of longitude error alone moves the estimate by four
minutes.

## Local checks

- `cargo test -p calendar-core --features personal-research --lib personal::bazi::solar`
  checks analytical angles, the [three city examples](PERSONAL-CHARTS-RESEARCH.md#1-time-and-place-in-malaysia-and-singapore),
  rollover, unchanged term boundaries and partial results.
- `cargo test -p calendar-wasm --features private-research --example private --example personal`
  checks invalid inputs and both isolated interfaces.
- Build both example modules before the browser-side unit checks with
  `node scripts/build-personal-wasm.mjs` and `node scripts/build-private-wasm.mjs`.
  Run `npm run test:app -- src/personal/runtime.test.ts src/personal/privateRuntime.test.ts`.
  The real module cases skip when their artifacts are missing. These Node tests
  exercise worker logic with synthetic events. Browser and device verification
  remain separate.
