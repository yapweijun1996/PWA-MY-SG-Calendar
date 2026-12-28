# Work, money and life stages

**R08.7 · PERSONAL-PATH-1.** This optional chapter in the
[single-person report](CHART-REPORT.md) is off by default. Open a BaZi or
Zi Wei result, open the report and select **Work, money and life stages**.
Both charts can contribute if already calculated for this record. Choosing
this chapter never requests a calculation, enables advanced notes, infers
a decade direction or changes the record.

## Evidence and questions

The [chapter](../app/src/personal/PersonalPath.tsx) uses the same results
as the main report. The [questions](../app/src/personal/personalPathLabels.ts)
are writing prompts for personal reflection. They cannot establish
aptitude, promotion, income, investment returns or significant events.

When the relevant Zi Wei palace resolves, the topic also includes the
[interpretation](ZIWEI-DEPTH.md) of its natal placement. Opposite-star
evidence is shown only when present. The topic's optional reflection prompt
remains separate from this chart evidence.

- **Work.** Filter the [visible BaZi relationships](DAYUN.md) to Direct
  Officer and Seven Killings (7 and 6). A match opens a question about
  responsibility when taking on an unexpected task. Otherwise the question
  concerns learning from a finished task. Zi Wei shows the natal Career
  palace (index 8), its branch and any major stars placed there.
- **Money.** Use Indirect and Direct Wealth (4 and 5) for a question
  about discussing a shared expense. Otherwise reflect on the value of a
  past purchase. The Zi Wei reference is the natal Wealth palace (index 4).
- **Life stages.** The report's existing Da Yun and Da Xian selectors are
  independent. [Da Yun](DAYUN.md) supplies eight estimates of elapsed age
  at the start of a ten-year period. Both month-rounded bounds are shown
  when different. A known day master also allows the
  [shared Ten Gods comparison](../app/src/personal/timelineRules.ts)
  against each decade stem. [Da Xian](ZIWEI-LAYERS.md) contributes just
  the Life, Career and Wealth periods in age order. Their lunar year labels
  and sui ages remain separate from Da Yun elapsed ages. No period is
  designated as current or favorable.

Only known, consistent year, month and hour stems can contribute natal
Ten Gods labels. A missing day master blocks those relationships but
does not block a valid elapsed-time sequence. Missing time or uncertain
solar boundaries retain the report's reason for withholding the sequence.
An unavailable Zi Wei chart remains distinct from an empty palace.
An omitted direction leaves that sequence absent. The questions remain
usable without a timeline.

## Local preview and print

The report owns the checkbox, resets choices on close or replacement and
uses the same chapter in its confirmed print copy. The chapter does not
repeat the civil date, clock, profile identifiers or place. No answers
are collected, stored or sent. The print layout starts one additional
chapter on a fresh page. Pagination depends on the locale and fonts.

Run the [focused checks](../app/src/personal/personalPath.test.ts) with
`npm run test:app -- src/personal/personalPath.test.ts src/personal/report.test.ts`.
They cover all four languages, opt-in and reset, directions, partial
charts, empty palaces and the static print copy. Physical pagination and
assistive technology checks are separate.
