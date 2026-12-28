# Local chart reports

The chart preview includes an expandable [report](../app/src/personal/ChartReport.tsx) in English, Simplified Chinese, Malay and Tamil. With a known birth time, use the combined action from review or open each desired chart for the same record before expanding the report. The report uses the available calculations in memory and marks missing charts, unresolved pillars and uncertain lunar dates. Synthetic examples carry a visible label. The traditional methods await independent review and do not support predictions or consequential decisions.

## Contents

- The header shows the regional civil date, known clock time and zone. BaZi includes its selected day rule, any estimated solar correction, four pillars, elements and visible Ten Gods. Zi Wei uses the civil clock, lunar date, leap policy, bureau, body palace, twelve palaces and major stars.
- The ordinary report starts with all optional chapters off. The dedicated combined reading opens with only the combined chapter selected. Cultural notes draw on the visible stems, [BaZi analysis](../app/src/personal/baziDepthRules.ts) and [selected palace analysis](../app/src/personal/ziweiDepth.ts). The separate auxiliary stars and natal transformations switch preserves gaps for unresolved leap-month placements.
- Choose each decade direction separately. [Da Yun](../app/src/personal/dayunCycles.ts) needs the original civil instant and known solar boundaries. [Da Xian and the annual layer](../app/src/personal/ziweiLayers.ts) use lunar year labels and sui age. A selected annual year changes the annual palace labels only.
- [Work, money and life stages](PERSONAL-PATH.md) draws from calculated charts only. Unselected directions and unresolved data leave explicit gaps.
- Closing the preview or replacing a calculation clears the report choices. They do not update the charts or change the birth record.

The optional notes include [seasonal relationships](BAZI-STRENGTH.md)
and [within-chart links](BAZI-RELATIONS.md) with their evidence limits.
In this single-person report, Da Yun comparisons and the incoming/self flight filters stay on
screen. The report retains the selected palace's four outgoing entries
including missing destinations. Printing groups each Da Yun sequence with
its heading and timing convention. Chinese print uses four columns for the
eight steps. Pagination still depends on font availability, locale and content.

## Reading the four pillars

First check the selected local clock, day rule and the four pillars. The [decoder](../app/src/personal/protocol.ts) verifies stem and branch parity, stem element, day-master relationships and the hour stem against its declared basis before returning any chart. These consistency checks supplement independent [almanac examples](../crates/calendar-core/tests/bazi_almanac.rs). They cannot establish the accuracy of every instant or validate a prediction.

The [plain-language reading](../app/src/personal/BaziReading.tsx) starts
with the main takeaway. The next section shows the four positions behind it.
Missing or contradictory positions stay unresolved. The full chart exposes
the method and evidence for each selectable pillar. A missing day stops
the interpretation.
[BaZi evidence](../app/src/personal/baziInsightFacts.ts) separates visible
roles from roots, principal qi and the interactions of the month and day.
A generation diagram needs a chain of resolved stems. No missing hour can
complete the chain. See [BaZi depth](BAZI-DEPTH.md) for the limits.

The individual report uses the same explanation and the selected Zi Wei
palace's [natal interpretation](../app/src/personal/ZiweiReading.tsx).
The opposing palace, trines and Life and Body positions keep their own
labels. Optional transformation details follow the birth layer setting.
A star across the axis cannot fill an empty palace. Both partner disclosures
use the same BaZi logic. Opening either one alone never appends its private
details to the shared report.

For a supported reading, present the takeaway, verified placements,
traditional explanation, an illustrative situation and a way to check it
against real experience, in that order. Omit unsupported details. Explain
unfamiliar terms where they first help verify a claim. A relation between
two characters can be calculated under the selected rules. It cannot establish
why someone acted a certain way, how they will behave, or what a couple
should decide. The [report tests](../app/src/personal/report.test.ts)
check the reading order and the single four-position evidence table.

## BaZi and Zi Wei together in everyday life

The optional [combined reading](../app/src/personal/ChartSynthesis.tsx) uses the existing natal results for the same record. In the ordinary report, select it independently of the cultural notes, auxiliary stars, decade directions, annual layer or life stages. The combined entry opens the report with this chapter selected. It can be unchecked. Changes to the chapter selection reset pending print and history confirmations. Screen reading size does not change the printed text.

For R08.20 and TKT-20261227-003, the [combined lookup](../app/src/personal/chartSynthesisRules.ts) reads the day, year, month and hour in that order. It uses the [BaZi evidence](../app/src/personal/baziInsightFacts.ts) for both the visible stem and the first hidden stem (principal qi). The day stem is the reference, with no Ten God assigned to itself. Other visible stems require a consistent Ten God. The hour stem must also agree with the supplied hour basis, including an alternate basis at a late Zi hour. Missing charts or an unresolved day prevent the combined reading. A missing or inconsistent non-day pillar leaves a local gap.

The branch locates a [natal palace](../app/src/personal/ziweiInsight.ts). It supplies no independent confirmation. A repeated branch keeps its own BaZi reading and references the first valid occurrence for the palace reading. A palace without major stars stays empty. No stars are borrowed from the opposite palace. Both original stem-branch pairs, principal qi and local stars remain visible for checking.

The [comparison](../app/src/personal/chartSynthesisText.ts) uses the [local star combination](../app/src/personal/ziweiInsightStars.ts) as a unit. It compares its emphasis with the [Ten God descriptions](../app/src/personal/chartSynthesisLabels.ts) of the principal hidden stem and then the visible stem. The four editorial themes are responsibility, adaptation, agreement and continuity. A shared theme explains an overlap. Otherwise the text distinguishes the concerns of the principal hidden stem and the local stars. This is a reading aid without scores, personality judgements or predictions. It adds no new chart calculation.

The preview and confirmed print share the same chapter in all four languages. It asks for no answers and performs no additional storage or network access. If the reader explicitly saves report history, the selected text is included under the ordinary history safeguards. Run `npm run test:app -- src/personal/chartSynthesis.test.ts src/personal/ziweiInsight.test.ts src/personal/report.test.ts --maxWorkers=1 --no-file-parallelism` for the [combined chapter checks](../app/src/personal/chartSynthesis.test.ts), palace and report checks.

## Reading the Chinese reports

The [day comparison](../app/src/personal/pairSummary.ts) lists all the
links between the two day pillars. The [shared analysis](../app/src/personal/pairInsight.ts)
then distinguishes the spouse palace from the partner's day stem in each
direction and examines other known positions for support or disagreement.
The first cross-pillar comparison must name both people and positions. It
cannot change the list of links in the day cell.

The on-screen summary, main report and [optional deep reading](PAIR-READING.md)
share this evidence. A missing day prevents a joint day interpretation.
Two different columns with the same element or role do not count as
independent confirmations. An unanswered exercise stays blank. Exercises
chosen by the reader remain separate from chart analysis. Print and the
[offline book](#offline-book) use the same selected chapter content.

## Two-person report

In the separate [order rehearsal](ORDER-REHEARSAL.md), an acknowledged
claim adds one optional four-week chapter. Only explicitly selected voice
lines travel with the exercises. Changing or removing the chapter resets
the export confirmation. No receipt, recovery code or order control belongs
in any report. Returning to the contents or cancelling a file picker must
leave the session intact. When navigating to a narrow-screen chapter, keep
the download button clear of the sticky header. Focus and reveal the
privacy warning before electronic-book confirmation.

The [paired comparison](PAIR-CHARTS.md) has its own [report](../app/src/personal/PairReport.tsx).
Each opening enables an optional [illustrated cover](../design/personal-charts/couple-cover.md).
Choose cranes or pines at dawn. The selection controls the local preview,
printed cover, EPUB illustration and jacket. Changing artwork cancels
pending print and download confirmations. The cover defaults to cranes.
The report opens at the summary. Expand the chapter selector to change
what is included. The [cover analysis](PAIR-ADVICE.md) moves to the main sheet if the cover
is off. The main sheet contains both sets of pillars, their availability and clock
basis, the day comparison, [visible-stem radar](PAIR-RADAR.md), numeric
table, cross-chart matches and scope. The static figure always uses visible
stems, even if hidden stems were selected on screen. Optional checkboxes
add [Dating and married life](PAIR-OVERVIEW.md), [Strengths and friction](PAIR-CHARTS.md#strengths-and-friction),
[emotional needs](PAIR-NEEDS.md), [everyday agreements](PAIR-LIFE.md),
[household spending and plans](PAIR-FINANCE.md),
[wedding dates](PAIR-WEDDINGS.md), [four topics](PAIR-TOPICS.md),
the guided reading, the Zi Wei Life and
Spouse excerpt after calculation, [Spouse comparison](PAIR-SPOUSE.md),
timing evidence and a [ten-year table](PAIR-DECADE.md).
[Personal habits](PAIR-RELATIONSHIP.md) includes all three scenarios.
[Relationships and work](PAIR-TRENDS.md) uses the same start as the other
ten-year chapter. They are independent options. The dating summary and
personal habits chapters include current answers even when the individual exercises
are unchecked. Both checkboxes disclose this. The [Closer look and questionnaire](PAIR-CHARTS.md#closer-look-and-questionnaire)
chapters have independent checkboxes. Closer look uses only explicit exercise responses.
The questionnaire remains disabled until both people confirm and reveal the comparison.
Neither chapter is included by default.

Each [letter and the family chapter](PAIR-CHARTS.md#letters-family-and-monthly-calendar)
is a separate opt-in. A selected letter can quote both people's answers to
the rain and support exercises even if their standalone chapters are off.
Printing one letter retains the common chart comparison. The family chapter
always summarizes four hypothetical situations. It only includes the conflict
and parent-boundary answers when the revealed questionnaire is also selected.
The currently viewed situation, calendar browsing and chart selections are
excluded. Each report opening resets chapter selections.

The Spouse comparison can be
selected independently of the Zi Wei excerpt after calculation.
The table needs one available chart and a resolved or manually chosen start. The Zi Wei excerpt remains focused
on those palaces even when another palace was selected interactively.
An active annual layer adds the lunar year, whether it was linked or selected
manually, and both annual Spouse placements or gap reasons. The timing excerpt includes the precise reference date. The separate
wedding chapter lists all shortlisted dates, which may include that date. A pending, failed or
invalid noon lookup suppresses the timing option. Closing the
report restores the default choices and clears any print confirmation.

Birth dates, times and cities start hidden. The dedicated checkbox adds
both resolved civil records and any corrected local times. Even the default
sheet contains potentially identifying chart details. A selected comparison
date and cycle estimates are visible when the timing option is on. Profile
nicknames and passphrases never enter the sheet. Synthetic cards retain
their labels. Both reports share [print confirmation and cleanup](../app/src/personal/PrintAction.tsx).
The optional communication exercise compares explicit responses
and omits the interactive controls. A missing response leaves a prompt
instead of an interpretation. Each included chapter starts on a fresh page. Fonts, language
and content affect total pagination.

## Encrypted copies

The private previews offer [local report history](CHART-VAULT.md#saving-and-reading-report-history).
Save only with consent. The saved text contains the selected chapters,
including those outside the current reading view. The copy remains readable
without the original records. A change to chapter choices resets consent.
The archive stores text and excludes the illustrations and layout.

## Offline book

In the couple report, select a chapter from the [contents](../app/src/personal/PairBook.tsx)
to read one at a time. The controls above and below each chapter return to
the contents and continuous view or move to the next or previous chapter.
Changing the language or chapter selection resets reading position and
pending confirmations. Both exports use the entire selection, including
chapters outside the current reading view. The needs chapter includes the
two answers or explicit gaps. The married life chapter includes both sample
agreements per topic. The household chapter includes all six sample replies
regardless of the choices explored on screen. The date comparison needs at least one candidate.
An independent checkbox adds a shared ceremony time and any selected parent signs.
Removing the date chapter resets this checkbox. Inclusion also affects saved report text.
The reading size controls (100%, 115% and 130%) only affect the on-screen text.

Choose **Download EPUB** and confirm both people agree before saving the
book. The [local packager](../app/src/personal/pairEpub.ts) takes only the
selected static chapter nodes, serializes separate XHTML documents and a
linked navigation document, and packages them with the styles and optional
JPEG illustration using fflate. A [portrait jacket](../app/src/personal/bookJacket.ts)
uses the selected artwork from the paper cover. Only localized publication labels
and static artwork appear on the library thumbnail. Omitting the cover leaves
both JPEG assets out. The numbered contents page links to each chapter. Each chapter has previous and next links where applicable, a chapter counter and a link back to the contents. The file follows the
[W3C EPUB container and publication model](https://www.w3.org/TR/epub-33/).
It uses a random identifier and a language-only filename suffix. No network
service creates the book. EPUB is unencrypted. Check the destination and
any reader cloud sync before exporting. Closing the session cannot remove
external copies.

## Printing and privacy

Couple reports of four or more chapters include a linked contents page before
the main comparison. Its numbers identify chapters, independent of paper
pagination. Extra chapter numbers link back to the contents in compatible
PDF readers.

Choose **Print or save PDF**, review the warning and confirm to open the browser print dialog. Select a trusted printer or a local PDF destination where supported. Review the browser's optional headers and footers for page details before saving.

The app creates a temporary report-only print view to avoid clipping inside the chart dialog. It removes the copy on `afterprint` or when the preview closes. Report generation requires no network access once the chart code is loaded. The print action uses the browser dialog. It sends no report to a server and cannot remove saved PDFs, physical copies or printer history.

## Verification

Run `npm run test:app -- src/personal/report.test.ts` for [synthetic component checks](../app/src/personal/report.test.ts). They exercise all four locales, optional content, uncertain data, consent, cancellation and copy removal. The tests simulate the print dialog. Check actual pagination, native PDF availability and installed-device behavior separately using synthetic data.
