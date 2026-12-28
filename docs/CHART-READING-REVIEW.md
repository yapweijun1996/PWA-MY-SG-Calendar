# Chart reading layout review

[R08.27](PRD.md) · [TKT-20261227-003](../tickets/TKT-20261227-003-chart-interpretation.md)

Three AI reviewers independently inspected rendered screenshots across the
individual, couple and palace flows. A second pass covered reading order,
ambiguous evidence and responsive navigation. These checks supplement
practitioner, reader, accessibility and native-language reviews. The
[free reader review](TESTING.md#free-chart-reader-2026-12-27) remains separate.

## Reproduction

Use the mobile build described in the [development guide](DEVELOPMENT.md).
For the individual flow select Singapore, 2024-02-10 12:30 civil time, then
inspect BaZi and the Zi Wei Siblings palace. For the couple flow start from
the built-in example. Never import a customer's birth record as a fixture.
Use a clean session before each reproduction.

P1 issues obscured the main interpretation or its source. P2 issues made
orientation or supporting evidence harder to follow. These are review
priorities, separate from project release checks.

| ID | Reproduction and observation | Acceptance after the change |
| --- | --- | --- |
| BZ01 · P1 | The opening used a dinner dialogue for unrelated charts. | [Interpretation](../app/src/personal/BaziReading.tsx) identifies verified relationships and, where supported, the actual generating path. |
| BZ02 · P1 | Details led to a single-pillar inspector. | The reading shortcut focuses the interpretation. The chart shortcut retains the inspector. |
| BZ03 · P2 | It was hard to identify the person or missing pillar in long readings. | Both charts show their own verified columns and day emphasis. The compact view can switch people. |
| CP01 · P1 | The couple introduction put a scripted conversation ahead of qualifications. | [The day comparison](../app/src/personal/PairResult.tsx) separates stem and branch links from other placements. Exchanging the two people exchanges perspectives. |
| CP02 · P1 | Opening a report left the topic menu and checkboxes in view. | [The topic heading](../app/src/personal/PairPanels.tsx) receives focus. The main reading precedes chapter options. Returning restores the originating control. |
| CP03 · P2 | The exported cover put a stock exercise before the day evidence. | The cover and selected chapters use the same [pair facts](../app/src/personal/pairInsight.ts) as the reader. Raw personal details still require explicit selection. |
| ZW01 · P1 | The first palace row began about 562 px down a 390 × 844 view. | After calculation the selected palace and the compact map are reachable above the bottom navigation at default text size. |
| ZW02 · P1 | Selecting a palace left its explanation out of view. A family anecdote displaced the actual stars. | The selected heading and [natal evidence](../app/src/personal/ZiweiReading.tsx) lead, with opposing and trine evidence kept separate. |
| ZW03 · P2 | Returning from the last item in list view lost the selection. | Check the twelfth palace on a narrow screen. Its reading and the return to its selected button are separate focus destinations. |
| UX01 · P2 | Report remained highlighted while reading another section. | [Current location](../app/src/personal/ChartJump.tsx) follows the visible section during both jumps and manual scrolling. |
| UX02 · P2 | At 130% root text size on 390 × 740, returning from the report could mark the summary. | Return to the same topic container used by the shortcut. Check both keyboard focus and the visible marker. |

## Interpretation controls

- In Singapore civil time compare 1995-10-25 without a time and at 01:30,
  11:30, 13:30 and 15:30. Compare the first case with 1995-10-15 without
  a time. A repeated stem can preserve the headline. Changes to the
  supporting interpretation must have a corresponding change in evidence.
  See the [contrast tests](../app/src/personal/baziReading.test.ts).
- For the example couple, distinguish the day-day links from the male
  month and female hour. Preserve evidence that can coexist. Never treat a
  partial three-branch group as a complete one. Check [role reversal and
  unknowns](../app/src/personal/pairInsight.test.ts).
- A palace with no major stars, a missing chart and a resolved opposite
  have different meanings. Compare the same Siblings scene for Tian Ji,
  Wu Qu with Tan Lang, and Zi Wei with Po Jun. The questions test a changed
  condition, a recurring commitment and a preserved aim, respectively.
  See the [palace tests](../app/src/personal/ziweiInsight.test.ts) and
  [reading order](../app/src/personal/ziweiReading.test.ts).
- Use Singapore civil time and the default day boundary for a contrast
  sweep. Vary the first date from 1995-10-01 through 1995-11-29 at 12:30.
  Separately fix 1995-10-25 and test every second hour from 00:30 through
  22:30. Keep the other person at 2000-02-15 00:40 and swap the sides.
  Check the source of each statement. An hour change must not change a
  comparison based solely on unchanged days. Wording can repeat for the
  same evidence. Text diversity cannot establish validity.

The ImageGen design reference informed color hierarchy, grouping and
reading order only. Its illustrative pillars, star positions and wording
were excluded from the implementation. Reports are composed on device
from local rules. The optional conversation exercises remain opt-in.

## First-time reader audit

This separate review follows [R08.28](PRD.md) and the owner's 14 observations.
Hyphenated IDs belong to the supplied audit. Do not add the two lists as
independent defects or use their counts as a release percentage. The five
reading goals apply to the on-screen interpretation and selected chapter.

1. State the most useful takeaway first, including where information is missing.
2. Trace it to the selected calculation. Identify the direction and scope.
3. Use an illustration a reader can compare with real experience. An illustration
   cannot establish a biographical fact, an answer or a causal link.
4. Explain unfamiliar terms at first use or in the adjacent interactive guide.
5. Distinguish chart observations, tradition, suggestions and limits. Keep
   numbers tied to what was counted. No relationship score or forecast.

Apply the owner's *Universal AI Analysis & Explanation Guidelines V1.0*
when reviewing these readings. Use only the sections needed for the
question. Check important claims against the selected positions before
simplifying them. Ask a first-time reader to say what the answer means,
where it comes from, how it might help and what it cannot establish.
For example, two stems can have a generating relationship by element
without matching one of the five named pairs. Neither result establishes
how the two people behave.

Use the built-in sample and two artificial Singapore records 25 and 39 days
after the project's [day-cycle epoch](../app/src/domain/day-cycle.ts), at
01:30 and 00:40 local civil time. These positions give a neutral day comparison
and a useful hour-to-day contrast. They are not an identification of any user.

| ID | Priority | Issue | Change and inspection point |
| --- | --- | --- | --- |
| UX-01 | P0 | Full input cards displaced the reading | Inspect the compact profile row, distinguishing same-city records, independent edits and the first action at 760 × 828. |
| UX-02 | P0 | An absent link read like a verdict | The [opening](../app/src/personal/pairFirstLook.ts) leads with a topic and explains the limited result. An unknown day suppresses the example. |
| UX-03 | P0 | Twelve competing entries | One direct path opens the overview. Four [groups](../app/src/personal/PairPanels.tsx) preserve all destinations. |
| UX-04 | P1 | A technical policy looked mandatory | The calculation disclosure shows the current rule, explains the 23:00 window, relevant clock and uncertainty. The default remains unchanged. |
| UX-05 | P1 | Labels could sound personal | Each side has an everyday theme. The [explanation](../app/src/personal/pairDayGuide.ts) connects the two first characters to the elements, polarity and directional names. |
| UX-06 | P1 | The two counting methods were hard to compare | Both [radar modes](PAIR-RADAR.md) describe what counts, keep the axis selected and underline the source. |
| UX-07 | P1 | Larger areas looked like ratings | The chart explains coverage, counts and why overlap and outline area cannot measure a relationship. |
| UX-08 | P1 | Empty cells dominated the grid | Highlights precede the table. Known empty results use a dot, unresolved positions use a dash. Inspect either cell, its positions and its [contextual lesson](../app/src/personal/pairLesson.ts). |
| UX-09 | P1 | Similar links obscured their destinations | Verify the two paths to each destination against the same panel ID, heading, description and return control. |
| UX-10 | P1 | Readers lost their place | The table has an in-report return to the focused summary. Check the section heading and column labels when selecting the last row, and confirm the two cards are intact. |
| UX-11 | P2 | Borders competed with content | Compact profile actions and lower-emphasis empty cells leave the grouped entry points visible. Check selected and focused states with both themes. |
| UX-12 | P2 | Action and explanation had the same weight | The takeaway, primary action, teaching prompts and supporting text have different visual roles. Check compact screens and enlarged type. |
| UX-13 | P2 | Weak separation on dark surfaces | Restrict the global calendar hover style to outside chart dialogs. Check foreground, surface, control boundary, active, hover and keyboard focus in each theme. |
| UX-14 | P2 | Repetition increased reading effort | Separate the main point from supporting evidence and the application. Keep an additional cross-position case distinct from the day example. Repeated positions add no vote. |

### Follow-up on the iOS year list

Opening the [year control](MOBILE-CHARTS.md#birth-year-entry) with the
Safari number pad exposed a gap in the resized-browser checks. On an
iPhone 17 simulator running iOS 27.3, typing `199` left the input focused
and ten matches present, but hid the list. In a separate loopback
reproduction the visual viewport moved 304 CSS pixels and the fixed
dialog's top measured −304. The original comparison applied that pan
twice. The [regression cases](../app/src/personal/BirthDate.test.tsx)
cover shifted and unshifted client rectangles with a panned viewport.

Repeat the check with the software keyboard visible. Confirm that the
filtered list contains 1990 through 1999, select 1994, and switch to
Zi Wei. In a couple draft scroll to 1999 and select it. Switching back
to BaZi must show 1994. The couple draft must still show 1999. End the
session, reopen the reader and verify that neither year is prefilled.
After an explicit update the served build passed this sequence in the
simulator. A physical iPhone remains a separate check.

### Follow-up on landscape keyboards

In the installed Android 12 reader, the number pad and autofill strip
left roughly 86 CSS pixels for the form. The input was visible but the
list below it was too short to show even one year. Recheck the updated
build with the keyboard still open. Type `199`, select 1994, reopen and
scroll the list to 1999. The wider side of the field can show multiple
years without pushing the field off screen. Confirm that the month, day
and date picker are usable after selecting a year.

The [combobox tests](../app/src/personal/BirthDate.test.tsx) simulate
both sides and restore the ordinary placement when the keyboard closes.
In a rendered browser also check that the active item stays in view when
switching between layouts, including the last supported year.

### Checks still requiring people

Give a first-time reader a resolved and an unresolved comparison without
instruction. Ask for the takeaway, the reason, the meaning of an empty
cell, the origin of the counts and one useful follow-up action. Record
time and interpretation separately. Ten seconds is a proposed target,
not an observed reading time. Native-language and assistive-technology review
remain separate from the [automated checks](TESTING.md#first-time-reader-input-and-local-reuse).
