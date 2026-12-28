# Couple interpretation review

TKT-20261227-001 · Checks 10 and 15 · 27 December 2026

**Status.** Source review and focused synthetic tests complete for the cases below. The reader trial, independent practitioner review, native-language review and assisted-device checks remain open. No personal records or reader responses were used.

## Reading changes since this review

[R08.27](PRD.md) replaces the original illustrative dialogue. The earlier
test results below describe TKT-20261227-001. The current [couple reading](PAIR-READING.md)
separates the reciprocal day roles from cross-position evidence. The first
page and exports use the same facts. Only explicit responses can speak for
a person in the optional exercises. Practitioner, language and reader
acceptance still require independent evidence.

## What each statement rests on

| Reading | Computed or supplied evidence | Limit on conclusions |
| --- | --- | --- |
| [Day introduction](../app/src/personal/pairSummary.ts) | [Comparison](../app/src/personal/pairRules.ts) cell (2, 2), with all [BZ-LINK-1](BAZI-RELATIONS.md) links. A stem pairing and branch links are evaluated separately. | A label describes the two characters. A second placement can qualify the day reading and must identify both positions. No compatibility rating, event likelihood or cancellation of one link by another. |
| [Highlights](../app/src/personal/PairHighlights.tsx) | Each linked cell retains the position and glyphs of both people. A mixed cell can appear under both cooperation and differences. | The first position in each group sets a reading order. A repeat across headings adds no weight. No comparable cells gives an explicit gap. |
| [Day masters and spouse branches](../app/src/personal/pairReadingRules.ts) | Visible elements use the four stem positions. [The palace reading](PAIR-READING.md) uses the first hidden stem of each person's own day branch relative to that person's day master. The shared branch reading excludes stem-only links. | “Control” is an element relation. It grants neither partner authority. An unresolved day removes its individual image, palace and the joint day inference. A missing hour alone can still leave a known day. Incomplete inventories cannot establish exclusivity. |
| [Zi Wei](../app/src/personal/pairZiweiRules.ts) | Each person's own Life and Spouse palaces and branch offsets 0, 4, 8, 6. [Star tracing](../app/src/personal/pairSpouseRules.ts) looks up the same major-star ID in the other chart. A lunar annual role locates a natal position. | An empty palace differs from an unavailable chart. The opposite palace retains its stars. Unknown hour, unresolved lunar conversion, leap rollover or missing context removes only the affected comparison. The [annual range](PAIR-ZIWEI.md) is per person. |
| [Personal letters](../app/src/personal/pairLettersRules.ts) | Separate chart positions, needs and [explicit responses](../app/src/personal/PairDynamics.tsx) by person. | No inferred request, preselected reply or fabricated dialogue. An unanswered field remains unanswered. |
| [Questionnaire](../app/src/personal/PairSurvey.tsx) and [family exercises](../app/src/personal/PairFamily.tsx) | Each turn must have six valid answers. Both confirmations and an explicit reveal are required. A redo clears both confirmations. The [report](../app/src/personal/PairReport.tsx) separately requires the questionnaire selection for its answers, including inside the family chapter. | Handoff hides the first form on screen. One device cannot verify two identities or free consent. Obtain both people's permission before entry and separately before sharing a file. A report can be identifiable even with dates hidden. |

## Reproduced edge cases and repairs

The [independent literal fixture](../app/src/personal/pairRules.test.ts) enumerates the 60 valid day names in each slot. Each ordered pair is checked against a lookup table transcribed from the project's documented convention. The table avoids the production distance and modular arithmetic. Agreement here validates implementation consistency only.

| Outcome across 3,600 ordered inputs | Count | Example |
| --- | ---: | --- |
| No listed link | 2,240 | 甲子 × 丙寅 |
| Combination only | 460 | 庚辰 × 乙酉 has both stem and branch combinations |
| Clash, Xing or harm without combination | 760 | 甲寅 × 戊申 has a clash and a Xing pair |
| Combination plus another family | 140 | 乙巳 × 庚申 has a stem combination, branch combination and Xing pair |

Twenty ordered inputs have **three** links. For example, 甲寅 × 己巳 has a stem combination, Xing and harm. The Chinese introduction now names every observed link in mixed and tension cases. Pairwise Xing does not establish a full triple. Within a valid pillar the stem and branch indices have the same parity. A stem combination needs opposite parity and a branch clash needs equal parity. A same-cell stem combination plus clash is therefore impossible in this convention. Different cells can exhibit both.

- The [reading tests](../app/src/personal/pairReading.test.ts) now distinguish an empty person's inventory from two disjoint known inventories in all four languages. An invalid cycle pair such as 甲丑 shows missing evidence. A known neutral pair still shows no listed link.
- The [Spouse regression](../app/src/personal/pairSpouse.test.ts) uses the documented synthetic charts. In 2026, tracing Wu Qu from the first chart leads to the second chart's Health palace, also its annual destination. The question appears once. In 2029 the first chart's annual destination is Health. A question about the other person's Health palace must not suppress this one. The check swaps input order in all four languages.
- Rain discussion headings now describe an approach to try. Previously they could present a sample as an established shared trait or tendency to quarrel.

## Verification and reader handoff

Node 24, from the repository root in a shell with brace expansion.

```sh
npm run test:app -- src/personal/pair{Rules,Reading,Advice,Spouse,Ziwei,Overview,Dynamics,Family,Survey,Letters,Relationship,Topics}.test.ts
```

Twelve suites and 90 tests passed. These include swapping perspectives, missing times, unconfirmed questionnaires, redo and reveal. This check did not verify the Rust calculation independently, browser layout, export artifacts, installed devices, screen readers or hosted CI.

A Simplified Chinese facilitator worksheet is staged locally at `target/production-readiness/readers/PAIR-TRIAL-zh-Hans.md`. Use the built-in synthetic pair and invented answers. Ask each volunteer to explain the evidence, uncertainty, effect of withholding consent, and who is making a request. Record confusion separately from observed software failures. Readers should be able to decline a question or stop the exercise. An independent reviewer should check the stated school conventions and wording. No reader sign-off or release authorization is implied.

Three two-page Chinese sample PDFs are available in that same local review
folder. Each was generated offline from the report controls with the cover
off, the reading chapter on and explicit birth details off. No order was
created. Use each with the independent reader worksheet before explaining
the interpretation. These samples have no human acceptance results.

| File | Synthetic setup | Expected opening |
| --- | --- | --- |
| `sample-union.pdf` | Built-in sample couple with the default day rule | 庚辰 × 乙酉, one stem and one branch combination |
| `sample-mixed.pdf` | 1990-06-09 09:30 Singapore and 1993-06-08 16:00 Kuala Lumpur, civil clock | 乙巳 × 庚申, stem and branch combinations plus a Xing link |
| `sample-missing.pdf` | Built-in sample with the second person's time set to unknown and the day advanced at late Zi | The second day and hour are withheld. Other known pillars remain comparable. |
