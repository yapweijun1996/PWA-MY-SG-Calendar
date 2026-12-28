# A closer look at two Spouse palaces

[PairSpouse](../app/src/personal/PairSpouse.tsx) reads the two existing Zi Wei
charts and an optional lunar year label. The parent owns the birth data,
leap-month policy and report selection. The component keeps only the active
related position, makes no requests and stores no birth data.

## Evidence

- The [projection](../app/src/personal/pairSpouseRules.ts) uses the existing
  [two-person comparison](PAIR-ZIWEI.md#what-is-compared) for Spouse, palace
  ID 2. Each card shows its natal stem and branch, all major stars there,
  the two trines and the opposite palace. A Body label marks an overlapping
  natal Body position. The same-star summary uses only the two natal Spouse
  palaces. A resolved empty palace has no major star there. The opposite
  palace keeps its own stars.
- For every major star in a person's natal Spouse palace, find the same
  native star ID in the other chart. Read its branch and locate the natal
  palace at that branch **on the other chart**. The arrow points to this
  lookup result. It implies no transfer of stars, transformation or causal
  influence. The native chart uses fourteen distinct star IDs even when
  several stars share one palace.
- A missing chart suppresses the cross-chart lookup and shared-star statement.
  The available chart retains its own placements. A missing hour, unresolved
  lunar date, leap-month rollover or inadequate chart data has its own message.
- If a year is supplied, the [annual Spouse projection](PAIR-ZIWEI.md#optional-annual-comparison)
  identifies the natal position on each chart independently. Compare its
  natal palace ID with the four positions above. Offset 0 means the same
  position, 4 and 8 are the trines, and 6 is opposite. Other positions fall
  outside the four. Missing annual coverage does not remove natal evidence.

## Reading and report

The opening compares the two [natal groupings](PAIR-ZIWEI.md#reading-the-evidence).
Each side includes its own natal interpretation. In a star trace, the
receiving person's local combination supplies the palace application.
Two stars arriving in the same destination share one application. An
annual position that repeats an incoming trace on that same chart keeps
the annual facts without repeating the application. The same palace on
the other chart is independent. All readings are editorial commentary.
No placement establishes personality, health, compatibility or a future
event.

Selecting a trine or the opposite highlights both available charts and
updates the interpretation under each set of controls. The separate
comparison at the end follows that selection and requires both charts.
The static chapter keeps the default opposite, Career, and contains
no controls. The parent provides the chapter heading, leap-month policy
and year source.

For the built-in [example pair](PAIR-ZIWEI.md#synthetic-checks), Wu Qu in the
first Spouse palace also appears at the second chart's Health palace, Bing
Chen. This reading concerns time available in an ordinary routine.
Tian Ji in the second Spouse palace appears at the first chart's Parents
palace, Ji Chou. Lunar year 2026 places annual Spouse opposite natal Spouse
on the first chart and outside its four positions on the second chart.

Run `npm run test:app -- src/personal/pairSpouse.test.ts src/personal/pairZiwei.test.ts`.
The [synthetic checks](../app/src/personal/pairSpouse.test.ts) cover both
lookup directions, swapping people, shared stars, missing and empty
placements, year coverage, linked selections and static content in all four
locales. They do not establish physical pagination, native-language review
or assistive technology behavior.
