# BZ-THEME-1 specification

**Status: used by the [BaZi reading](BAZI-LIFE.md), 2026-12-28. Project
convention, not a classical rule. Not reviewed by a practitioner.** This page is sufficient to write an independent
implementation.

## Input

Four pillars in year, month, day, hour order. Stems 0 to 9 are 甲 to 癸.
Branches 0 to 11 are 子 to 亥. The element of a stem is `floor(stem / 2)`: Wood,
Fire, Earth, Metal, Water. Return nothing if the year, month or day pillar is
unknown. An unknown hour is allowed. `policy` is the late-Zi rule, 0, 1 or 2.

## Points

- The year, month and hour stems count 10 each. The day stem counts nothing.
- Each branch shares 10 points over its hidden stems, in this order:

| Branch | Hidden | Branch | Hidden | Branch | Hidden |
| --- | --- | --- | --- | --- | --- |
| 子 | 癸 | 辰 | 戊乙癸 | 申 | 庚壬戊 |
| 丑 | 己癸辛 | 巳 | 丙戊庚 | 酉 | 辛 |
| 寅 | 甲丙戊 | 午 | 丁己 | 戌 | 戊辛丁 |
| 卯 | 乙 | 未 | 己丁乙 | 亥 | 壬甲 |

- One hidden stem gets 10. Two get 7 and 3. Three get 6, 3 and 1.
- The month branch is multiplied by the month weight. The main weight is 2.
- Theme index = `(element of the counted stem - element of the day stem + 5) % 5`,
  in the order peers, expression, wealth, work, support.
- Share = 100 × theme points / all points.

## Band and state

Low is a share below 13. High is a share above 25. Everything else is mid, so
exactly 13 and exactly 25 are mid. Compare `100 × points` with `13 × total` and
`25 × total` to avoid rounding.

**Known hour.** The state is the band at weight 2, or `absent` with zero points.
`borderline` is true when the bands at weights 1, 1.5 and 2 are not all equal.
An absent theme is never borderline. Both ends of `share` are equal.

**Unknown hour.** Try each candidate hour pillar:

- For every hour branch `b`, the stem is `((day stem % 5) × 2 + b) % 10`.
- With policy 1 only, also try 子 with the stem of the following day:
  `(((day stem + 1) % 5) × 2) % 10`.

`share` holds the lowest and highest share at weight 2 over the candidates. The
state is the common band when all candidates at weights 1, 1.5 and 2 agree. It is
`absent` only when every candidate has zero points. A single candidate with zero
points counts as low in this comparison. Otherwise the state is `open`.
`borderline` is always false.

## Leading theme

Known hour only. A theme leads when it alone has the most points at each of the
weights 1, 1.5 and 2. Otherwise there is no leading theme.

## Why these numbers

Over all 518,400 valid combinations of year, month, day and two-hour period, each
theme averages 20.0%. One third of shares fall below 13% and two thirds below 25%.
81.7% of themes keep their band at all three month weights. 75.8% of charts have a
leading theme.

## Evidence and relations

Evidence lists every counted stem in the known pillars with its points at weight
2, in pillar order, the visible stem before the hidden ones. Evidence never
includes candidate hours.

Relations list every pair of known branches with `a < b`, ordered by `a`, then
`b`, then combine, clash, punish, harm. The pairs come from
[BZ-LINK-1](BAZI-RELATIONS.md). Relations never change points.

## Worked example

丙子 乙未 丙午, hour unknown: peers 23, expression 15, wealth 0, work 10,
support 12 before the hour is considered, 60 in total.

## Independent check

`node scripts/check-bazi-themes.mjs` holds a second implementation written from
this page alone. It compares all 518,400 known-hour charts and 86,400 charts with
an unknown hour. Result on 2026-12-28: no difference. With an unknown hour, a given
theme stays `open` in 87% of three-pillar sets.
