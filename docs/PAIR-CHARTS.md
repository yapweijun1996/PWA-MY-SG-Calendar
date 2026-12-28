# Two-person BaZi comparison

R08.11–R08.25 and R08.27–R08.30 · PC-11 · working research preview. Available on the
[private loopback and dedicated mobile builds](MOBILE-CHARTS.md). The ordinary
calendar and public example build have no two-person editor.

The [reading review](PAIR-INTERPRETATION-REVIEW.md) records overlapping links,
uncertainty and the boundary between a chart observation and an everyday suggestion.
The [optional workbook](ORDER-REHEARSAL.md) is exclusive to a separate local build.

## Walkthrough

Choose Couple on the [chart home](MOBILE-CHARTS.md#chart-home) or device tab, or start a fresh visit at `/#pair`.
The fragment only selects the view and is removed on entry.
The dedicated [couple entry](../app/src/personal/PairChart.tsx) shows an illustrated
cover, a two-record counter and two birth cards. **Try a sample couple** appears
while both are empty. The single-person example picker remains on the BaZi and
Zi Wei tabs to avoid accidentally switching away from the comparison. With both people's
permission, fill the two cards in either order. Both use the same
[birth form](../app/src/personal/BirthForm.tsx), [editable year list](MOBILE-CHARTS.md#birth-year-entry)
and [1900–2100 civil window](CHART-RANGE.md). Select a reference city and a
Gregorian or lunar date, marking a leap month where relevant. Enter a local
time or select unknown. Each card shows the resolved date, place and offset
before calculation. The optional [solar adjustment](PRIVATE-CLOCK.md) is per
person. Matching city, civil date and minute prompt a check.

Choose an input route based on what is already available.

- From a card, reuse the reviewed individual record when it is outside edit
  mode or load one encrypted profile. A draft is never offered as a record.
- From the pair screen, [unlock two profiles together](CHART-VAULT.md#two-profiles-in-one-unlock),
  check their positions, swap if needed and confirm. Both records must pass
  civil review before either card changes. Loading does not run a comparison.
- From the individual editor, either reviewed, non-sample card can supply a
  record for fresh review. This copies the civil fields, without linking the
  editors or transferring results.

After reviewing both cards, run the comparison directly or open **Calculation
settings**. The default keeps the same day at late Zi (23:00–23:59 on the
clock used for that chart, including any solar correction). One convention
applies to both people. With an unknown time, advancing the day can also
leave the day pillar unresolved. The comparison runs two independent ABI 2
BaZi requests. Cancellation or failure produces no partial comparison.

## Working session

[Session state](../app/src/personal/readingSession.ts) belongs to the open
[reader](../app/src/personal/ChartEntry.tsx). Returning to chart Home locks
open vault panels and hides the current view. Resume can return to the same result.
Switching language or theme retains the selected cell. Switching from Couple
to BaZi or Zi Wei cancels pending comparison requests and discards the
comparison results, exercises and report choices. With no sample card, the
reviewed cards, late-Zi setting, active editor and its unfinished draft remain
available when returning to Couple. If either card is a sample, leaving the
tab drops sample cards and resets the editor, draft and rule. A reviewed
non-sample card on the other side remains.

Opening a card for editing, swapping sides or changing the rule drops the
previous result. Cancelling an edit discards its draft and leaves the last
reviewed card intact. **Clear both entries** resets the pair, including the
rule. It leaves any separate individual record intact. To discard working
birth data for the whole session, choose **End** or return to Almanac.
Switching from Device to Examples, leaving the page (`pagehide`) and
reloading also discard that data.
See [session and language](MOBILE-CHARTS.md#session-and-language) for the
separate language and appearance preferences.

There is no saved pairing. With consent, two reviewed profiles can be saved
as individual encrypted records. An explicitly saved [encrypted report](CHART-VAULT.md#saving-and-reading-report-history),
printed copy, PDF or EPUB can contain information about both people.
Clearing the entries does not delete those copies.

## Reader and pair board

The reader leads with the computed day comparison and the selected purpose.
The board highlights [the selected cell’s evidence](../app/src/personal/pairSignal.ts)
above its practical takeaway. Questions are prompts, never claims about the people.
The [board reading](../app/src/personal/pairBoardReading.ts) checks signs against
the selected cell and looks for a different relationship in another known
position. Repeated signs are not independent evidence. Expand the comparison
to inspect its source. Shared questions and examples are localized editorial
copy. See [paired examples](../design/personal-charts/guided-reader/README.md#reading-across-positions).

R08.30 uses the [same two charts and selection](../app/src/personal/PairResult.tsx)
in both views. Changing the reading method does not ask for birth details again.
The [reader](../app/src/personal/PairReader.tsx) starts with the user's question,
a short answer, the [observed signs](../app/src/personal/pairFirstLook.ts)
and a question that either person can answer. A chart link cannot establish
consent, a dispute or a future outcome.

- **Reader** always explains the two birth days. If a day clash and an hour
  pairing both appear in the opening, details lead to each of those two
  cells separately. A previous choice in the matrix cannot replace this evidence.
- **Pair board** offers four everyday topics. Choosing a topic selects the
  matching positions on both sides. An off-diagonal selection from the dial or
  matrix keeps both positions and clears the same-topic highlight. The
  [questions](../app/src/personal/pairBoardText.ts) describe possibilities.
  The two notes never assign an opinion to either person. Check the selected
  evidence under **Chart basis**. An unverified position explains what is
  missing instead of making a comparison.
- **Step-by-step guide** starts on demand. The reader points to the answer,
  finding and practical question. The board follows the left note, right note
  and conclusion. The [captions](../app/src/personal/pairGuideSteps.ts) use
  the corresponding chart cells and purpose. The local guide uses no model,
  audio, microphone or screen capture. Previous and Next pause automatic
  progression. Reduced motion starts paused. The final step stays open until
  replay or exit. The guide relinquishes the screen on outside interaction,
  exit, hiding or print. No guide controls or questions are stored in an
  encrypted profile, a saved report, a PDF or an EPUB.

See [design references](../design/personal-charts/guided-reader/README.md)
and [local checks](DEVELOPMENT.md#guided-comparison-checks).

## Optional local question

The [isolated development preview](DEVELOPMENT.md#guided-comparison-checks)
adds a Gemini Live question to the active step. Check the exact excerpt and
caption before sending. The text field may be edited. The user must choose
**Send and listen**. Obtain both people's agreement, use synthetic records
for testing and leave personal details out. A chart excerpt itself may be
sensitive. Sending a turn can incur provider charges.

The provider gets the displayed excerpt and question, the response language
and generic reading instructions. The app does not attach the birth forms,
full report, screenshot, vault, cookies or microphone audio. Voice output and
captions can be wrong. Check the calculation in the local chart. Stop cancels
the current request and playback. Back returns to the same paused step.
A prior request cannot be recalled from the provider. No conversation is
saved by the app. The ordinary private and mobile builds have no question
endpoint or key setup.

## Shared date and dashboard

With both day pillars available, the [opening](../app/src/personal/PairReader.tsx)
starts in the simple view with **No assumptions**. The [question selector](../app/src/personal/pairPurpose.ts)
also covers introductions, people who are not dating, considering dating,
and an existing relationship. It changes the practical question and prompts.
The computed evidence stays fixed. No setting implies consent, a plan to
marry, an existing conflict or a compatibility score. The content is local
to this result and is excluded from saved profiles and report exports.

The advanced switch opens the same evidence as the disclosure below the
question. The two controls stay synchronized. An unresolved day retains
its explanation of missing evidence. The summary, individual perspectives
and twelve comparison tools remain available as appropriate.

The [radar](PAIR-RADAR.md) explains both counting modes beside the switch.
Changing modes retains the selected element and updates its counts and
underlined sources. A coverage of 4/4 means all four pillars were counted.
Area and overlap cannot establish compatibility. **Letters, family and
timeline** opens six shortcuts to the
[letters, family and monthly calendar](#letters-family-and-monthly-calendar),
Closer look, the questionnaire and Zi Wei for two. Calculate Zi Wei there
to explore the [relationship timeline](PAIR-TRENDS.md#relationship-timeline).

The [interactive paired chart](../app/src/personal/PairDial.tsx) has four
pillar buttons on each side and starts expanded. The everyday topic comes
first, with a smaller pillar name and actual characters on the second line.
The [selection explanation](../app/src/personal/PairSelectionReading.tsx)
leads with a question or takeaway, followed by the selected pair, how to
check it in real life, the calculation and its limits. The dial shares
its row, column and evidence with
the sixteen-cell table. The line indicates a selection only, even when a
pillar is unresolved or there is no recorded link. Each label or reason
remains visible below the chart. Check in table focuses the corresponding
button. The [lesson](../app/src/personal/pairLesson.ts) follows that selection
in the dial and below the matrix. Compare positions, then inspect the first
character (stem) and second character (branch). **Quick quiz** offers a
two-choice identification check with an explanation. When a pillar is
unresolved the lesson explains the gap and omits the quiz. Practice choices
are separate from the questionnaire and never enter the report. The matrix
also offers **Back to takeaway**. Motion respects the device preference.

Browse the [year and month](PAIR-TIMING.md) without changing the selected
date. Choose a day to update the civil date, the noon comparison and the
[lunar year](../app/src/personal/usePairYear.ts) used for the optional
[annual Zi Wei layer](PAIR-ZIWEI.md#optional-annual-comparison).
The status shows the original date and its lunar year. A failed conversion
can be retried independently. It supplies no automatic annual layer.

A manual Zi Wei year or explicitly cleared year overrides the link. The
civil date and noon evidence stay unchanged. Use the date again to restore
the link, or change the date to reset the override. Clearing the date clears
the linked year. The year never rewrites a birth or a decade direction.

## Everyday prompts and ten lunar years

The [opening exercise](PAIR-ADVICE.md) gives the pair a small action, a
reason and words they can try. The [four topics](PAIR-TOPICS.md) cover
affection, money, family and communication. Examples are invitations to
talk. The underlying day or pillar labels can be checked independently.

After calculating Zi Wei for at least one person, expand the
[ten-year comparison](PAIR-DECADE.md). With no selected date or year, the
app looks up the lunar year for today in Singapore without selecting a
wedding date. A failed lookup offers a retry or a manual start. A valid
linked date or an explicit annual selection sets the start unless pinned.
Use the start picker to pin a range. Inspecting a row keeps all ten rows in
place and opens the annual Spouse comparison. Reset the range to follow
the selected year, or restore the date link to return to its original
lunar year. Both actions leave the civil date intact.

## Strengths and friction

Open **Both perspectives** to read the evidence first. The separate
[communication exercise](../app/src/personal/PairDynamics.tsx) asks about
a sudden change of plans. Each partner may explicitly choose a reaction or
leave it blank. Both can answer independently of their chart.

Only two explicit responses select one of [15 practice examples](../app/src/personal/pairDynamicsScenes.ts).
Swapping the two responses preserves the plan. Clearing responses removes
the shared suggestion. No birth element preselects an answer.

The [panel](../app/src/personal/PairPanels.tsx) retains the two response IDs
across view and language changes in the current comparison only. Replacing
a record, swapping the cards or clearing the pair discards them. The app does
not add these responses to profiles or send an extra request. The [report](CHART-REPORT.md#two-person-report)
requires a fresh opt-in on each opening.

## Optional views

The [detail controls](../app/src/personal/PairPanels.tsx) group the twelve
destinations under **Start here**, **Understand each other**, **Plan your
life together** and **Compare charts and save a report**. Opening a topic
focuses its heading. Select it again to collapse or use **All topics** to
return to its control. The four-by-four matrix stays available below.
Switching detail views keeps
the chosen palace, date and directions within the same comparison. Replacing
either record or changing the late-Zi convention clears all derived state.

1. [Love and marriage](PAIR-OVERVIEW.md) distinguishes selected answers
   from illustrative prompts. [Personal habits, affection and married life](PAIR-RELATIONSHIP.md) adds a celebration, a late phone call and an apology. Two shortcuts lead to the corresponding questions.
2. [Two letters](#letters-family-and-monthly-calendar) offers one letter for each partner.
3. [Family life](#letters-family-and-monthly-calendar) lets the couple choose a situation to practise.
4. [Monthly calendar](#letters-family-and-monthly-calendar) previews a day before applying it.
5. [Closer look](#closer-look-and-questionnaire) revisits three situations after the couple chooses their answers.
6. [Six questions for two](#closer-look-and-questionnaire) compares voluntary responses on one device.
7. [Both perspectives](PAIR-READING.md) compares the day masters, the
   principal qi of each spouse palace and direct and cross-pillar evidence.
   Incomplete inventories cannot establish exclusive presence on one side.
   Optional activities follow the comparison.

8. [Emotional needs](PAIR-NEEDS.md) lets each person choose a request,
   change it or leave it unanswered. Suggestions use the two selections.
9. [Married life](PAIR-LIFE.md) offers two ways to discuss each of three
   everyday decisions. The education example is optional. [Household plans](PAIR-FINANCE.md)
   adds prompts for shopping, a shared trip and helping relatives.
10. [Zi Wei for two](PAIR-ZIWEI.md) needs a separate calculation and one
   shared leap-month rule. Each known hour uses local civil time. A person
   with unknown time has an explicit gap and the other chart can still be
   explored. A rule change removes the old charts before recalculation.
   The [Spouse comparison](PAIR-SPOUSE.md) shortcut jumps to the linked
   palaces, cross-chart star locations and annual overlay. Expand the ten-year
   view and pick a starting year to examine [relationships, work and home](PAIR-TRENDS.md)
   alongside the annual Spouse table.
11. [Cycles and date](PAIR-TIMING.md) accepts two independent optional
   directions and an optional Gregorian date. Compare the solar year, month
   and day at Singapore noon against both charts. A wedding-date comparison
   starts with the two day pillars. A shared ceremony time and up to four
   parent signs add optional comparisons. The report requires a separate
   opt-in to include these details. No dates are ranked or
   selected automatically. An estimated transition month stays uncertain.
   The [wedding calendar](PAIR-WEDDINGS.md) lets the couple mark up to
   three candidates across months. Search by weekday or weekend and exclude
   weekdays when either family is unavailable. Only **View day** moves the detail date.
12. [Couple report](CHART-REPORT.md#two-person-report) previews selected
   chapters. Both birth records require separate opt-in. Read the chapters
   from the contents or [download the EPUB](CHART-REPORT.md#offline-book).
   Files saved through the browser are separate from encrypted history.

## Letters, family and monthly calendar

The [letters](../app/src/personal/PairLetters.tsx) use the two voluntary
exercises and [verified perspectives](../app/src/personal/pairPortraitFacts.ts).
Switching addressees reverses the chart orientation and the actual requests.
Each reading compares the principal stem of that person's day branch with
the partner's day stem and records where the latter is visible or hidden.
A blank answer supplies no voice line. The six-question survey is separate.

[Family life](../app/src/personal/PairFamily.tsx) offers a married couple's
schedule, a household without children, an undecided couple and shared
childcare. The choice is temporary. Each situation shows an exchange, an
agreement and a follow-up question. A revealed questionnaire allows two
relevant topics to be discussed, prioritizing a difference when present.
Day-branch evidence stays separate. The exercise never infers household
status, fertility or future children. See the [report rules](CHART-REPORT.md#two-person-report).

The [calendar](../app/src/personal/PairMonths.tsx) uses the existing
[day comparisons](../app/src/personal/pairYearRules.ts) from the later
civil birth date through 2100-12-31. Within that range, shortcuts start
at the current Malaysian and Singaporean month and cover up to twelve
months. Choose any supported year and month. Arrow keys move by a day
or a week, Page Up and Page Down by a month, and Home and End to the
month boundaries. Left and right marks show a listed link, no listed link,
or unresolved data for each partner. Open the day for evidence and a
conversation idea for each available side. Only **Use for wedding comparison**
changes the linked date. It does not shortlist a candidate or rank days.
Closing the panel drops an unconfirmed browsing selection.

## Closer look and questionnaire

[Closer look](../app/src/personal/PairPortrait.tsx) opens with the two
verified chart perspectives. The three exercises use actual answers
about the change of plans and preferred support. Neither chart details
nor a partner's choice can substitute for a missing response.

[Six questions for two](../app/src/personal/PairSurvey.tsx) asks about time
together, disagreements, spending, chores, parents and future plans. Each
person chooses one of two options per situation. Finishing a turn removes
its inputs from the screen. Both people confirm before revealing the six
comparisons. Each shared or different choice gets one practical action.
There is no score. Handover only hides the previous turn on screen. It offers
neither identity verification nor encryption. Redoing a turn clears both
confirmations. Clearing the questionnaire removes both sets. Answers stay
in the current comparison and do not enter profiles or automatic storage.
The report needs a separate explicit selection after reveal.

## Reading the comparison

The [comparison function](../app/src/personal/pairRules.ts) uses the shared
[BZ-LINK-1 rules](BAZI-RELATIONS.md). A [historical passage](https://www.donglishuzhai.net/chapter/3736.html)
and [commentary](https://ncc.com.tw/fate/paleo/bg/bg_034.htm) give context for
the traditional spouse-palace association. Applying this equally to both
people and using the day cell as the introduction are product conventions.
These are cultural references. They do not validate a prediction of marriage
success or assign a role based on sex.

- The day-cell finding distinguishes a stem or branch combination, a clash
  or Xing or harm link, both kinds together, no listed link and unresolved
  input. Additional pillar comparisons supply context independently. They
  cannot change the day-cell finding. A finding of no listed link says
  nothing about relationship quality.
- Each row belongs to the man and each column to the woman. Inspect any of
  sixteen cells for the two named positions, characters and all matching links.
  Chinese cells use abbreviated labels. Other locales show a count. A dot
  stands for no listed link. A dash marks an unavailable pillar and the
  detail gives the reason. A missing hour never counts as a neutral match.
- A branch trio appears only if the union of known branches completes the
  group and neither chart alone already contains it. Duplicates add no weight.
  A pair from a three-branch Xing group does not establish the complete group.
  The comparison calculates no automatic transformation, gender multiplier,
  overall score or relationship forecast.

## Reproduction

The built-in synthetic Singapore 1990-05-15 09:30 and Kuala Lumpur
1993-05-04 16:00 example yields 庚辰 and 乙酉 at the default settings.
The day cell contains a stem and a branch combination. The month versus
hour cell contains both a combination and a Xing link. Check that swapping
the cards transposes the matrix. Set one time to unknown and advance the
day at late Zi to see an unresolved day.

For the full example, explicitly calculate Zi Wei using the default rule.
Pick 2026-02-16 and 2026-02-17 in sequence. The automatic Zi Wei year changes
from 2025 to 2026. Select both directions independently and enter 2027-02-28. Step ahead one
day. Select three wedding dates without changing the detail date, then
choose one need per person. Answer both exercises, then let each person
complete and confirm the questionnaire before revealing their comparison.
Select all available report chapters with birth details off. Verify the
2027-03-01 reference, the two example labels, both letters, the family
overview and the absence of both birth dates in the output.

For R08.28, try a partial year in a non-sample card. Switch to an individual
method and back, complete review and run a comparison. Check Home and
Resume separately from changing tabs. Verify that a new comparison is
needed after leaving the Couple tab, and that clearing the pair leaves no
reusable member in the individual editor. Check [vault actions](CHART-VAULT.md#verification)
separately using disposable records. These are acceptance steps, not device
test results.

Run `npm run test:app -- pair` for the [rule tests](../app/src/personal/pairRules.test.ts).
Run `npm run test:private` for [browser checks](../scripts/chart-extension-flows.mjs).
The mobile scenario uses the same offline flow and disposable synthetic profiles.
Independent cultural, language and accessibility review remains open.
