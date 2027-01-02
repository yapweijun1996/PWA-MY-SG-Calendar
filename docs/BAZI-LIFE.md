# BaZi reading: past, present and future

**R11 · BZ-LIFE-3 · built and checked by machine, 2026-12-31. Live in Pomelo; the owner tests it with real people.** The pillars and
dates are checked calculations. The interpretations are simplified tradition: no
practitioner and no native Malay or English reader has reviewed them. Every page
says that the reading is for reference and entertainment.

## What the reader gets

Birth details are entered once. The result opens at once, with no lesson, no
payment and nothing for sale. Reasons and terms appear on request.

| Page | Contents |
| --- | --- |
| Timeline, Chinese, ages 18 and up | Saved situation, three topic choices and one answer with yearly detail, folded periods and questions, whole life and past checks |
| Timeline, English, Malay and Chinese under 18 | Next key year, a story of the past, now and the future, ten-year periods, each year, months on request |
| About me | Character, chart type, helpful elements, career, money, love, parents, children, helpers, health, habits and feng shui, how each period changes the person |
| Two people | Partner, child, parent, friend, colleague or other family: seven areas, ten years, advice |
| Several people | Everybody saved here has their own reading, cards and answers. A build with relationship rules also compares two to six people; see below |
| Questions | Tapped questions become cards that are calculated on the device and can be saved or removed |

Advice follows the situation the reader picks (employed, own business, raising
children, job hunting, studying, retired; single or with a partner). Under 13,
the page speaks to the parent and leaves out situations, love, partners and own
children. The agent tools refuse the same requests.

Owner decisions, 2026-12-28:

- Health is included behind a tap and a warning. It names habits, never an
  illness, a year or an age. The Chinese adult reading omits the lifespan disclaimer.
- Changing luck and feng shui are free suggestions about habits. Changing a name
  is left out.
- The earlier step-by-step lesson was rejected and removed.

## Rules

`reading.ts` turns a chart into facts. `compose.ts` joins the facts to wording.
Pages and agent tools both use `compose.ts`, so they cannot disagree.

| Fact | Rule |
| --- | --- |
| Pillars | The engine, checked against JPL DE440s in [chart cross-checks](CHART-CROSS-CHECKS.md) |
| Solar time | Longitude of the city centre plus the equation of time, on by default when a time is given |
| 23:00 to 23:59 | Same day, hour stem of the next day by default. Two other rules can be chosen |
| Shares | [BZ-THEME-1](BAZI-THEME-SPEC.md), month branch counted twice |
| Strength | Add the rounded peer and support percentages. For the day branch and known hour branch, add 8 each if the main hidden stem shares the day element, 4 if only another hidden stem does, otherwise 0. Halve each clashed branch’s bonus once (any other branch six apart). After checking for following, scores ≥53 are strong, ≤47 weak, otherwise even. The full chart’s [BZ-MONTH-1](BAZI-DEPTH.md) shows a tendency and useful elements only for a matching strong or weak verdict inside the reading. Standalone study is unchanged. |
| Following | Check first. A known hour, rounded peers plus rounded support ≤20%, and no day-element stem anywhere in the day or hour branches give `follow`. Year and month roots do not veto it. With the hour missing and no day root at that threshold, use uncertain weak. There is no strong-end reversal. |
| Helpful elements | Follow takes the heaviest of output, wealth and rule, then wealth (output if wealth leads). This order is an untested project convention from the chapter on following patterns. Strong: expression and wealth. Weak: support and peers. Even: the lowest share. The reason says so when BZ-MONTH-1 names none or disagrees on strength |
| Chart type | The month's hidden stem that shows on top, otherwise its main stem. A month led by the day master's own element keeps its main stem |
| Ten-year periods | [DY-JIE-1](DAYUN.md), ten periods, by sex and the year stem |
| Key years | A new period, a clash with the month or day branch, or a combination with the day branch |

### Smooth or heavy (`luck.ts`)

These are design choices on top of traditional rules. Schools differ, and no
practitioner has reviewed them. The weights were set before any chart was read.

| Fact | Rule |
| --- | --- |
| Value of a theme | Two votes, averaged. Support or restrain: a weak chart wants support and peers, a strong one the other three. Illness and remedy: the heaviest theme and what feeds it burden, what drains or controls it helps. The second vote stays out when the heaviest theme is itself the help that the chart needs. An element named as helpful never counts as a burden |
| Unsure strength | When a lighter month weight would change the level, the first vote counts half and the reason says that masters may differ. Following also counts half because schools disagree. Output, wealth and rule help. Peers and support burden. The heaviest wanted theme excludes the second vote. |
| Even chart | An element that helps keeps at least +0.25. When none of the ten years is marked, the page names the relatively best and hardest year |
| Ten-year period | Stem 40%, branch with its hidden stems 60%. The main hidden stem speaks for the branch, with the sign of the whole branch. Another one speaks only when the branch clearly pulls the other way, and the reason names what cancels it |
| Year | Stem and branch 50% each, then seven parts year and three parts period. When the year newly completes a three-branch group with the chart or the period, the element of the group gives a quarter of the year. A group that the chart already has is not counted again |
| Year with a change of period | Judged in both periods, weighted by their months. The page shows both verdicts. The last known period counts until it ends |
| Same pair | A year with the pair of the period that already runs for at least half of it (岁运并临) says that the subject of the period returns. With the pair of the period that starts, it says that the new subject begins. It is no omen |
| Verdict | From -1 to 1: smooth from 0.25, heavy from -0.25, otherwise mixed. Equal years are shown as equal |
| Work, money | Each has its own verdict, from every hidden stem that speaks about it. A clash with the month pillar means a move, and the verdict says whether to ask for it. An area never contradicts the title of its year, and a year whose title names money or position is in that list |
| Love | Meeting (partner star, red phoenix, joy, peach blossom) and settling (combination or whole group with the day branch) are counted apart, at most two years each. Nobody is told to settle down before 20. A year is not recommended when it, or any period that runs in it, clashes with the day branch |
| Mixed period or year | The half that pulls the way of the score speaks first (`speakers`), in the title, the text and the sentence about the next period. A mixed period is told with both halves |
| Next period | Better or harder than now by the difference of the scores, and never against the best and hardest period of the life (`wayTo`). Two or more years against that direction are named. A year belongs to the period that has most of it |
| Whole life | The best and the hardest period that lie mostly between the ages 16 and 75 give the shape: early, middle, late, a late peak with a hard period after it, or level. When every period is heavy, or every one smooth, the words say that |
| Solar year | From the calculated moment of Li Chun (`solarYear.ts`), between 3 and 5 February. A period that starts in January belongs to the year before |
| First year shown | The running solar year, or the next one from 4 November. Pages and tools share it |
| Past years to check | Finished adult years in the last ten, each for one reason and with one question. "No" is an answer |
| Who reads this wording | Chinese adult years, without an upper limit. Always show ten years from the first year, even beyond the last known period. The age range for judging the whole life stays the same |

Left out on purpose: whether a stem combination (such as 丁壬) really changes its
element, punishments and harms. Schools disagree about their conditions, so the
page does not judge by them.

Every Chinese reason starts with plain words. Expert terms are written inside ⟦…⟧ in
the wording files, and `plainFirst` moves them to a last line for readers who know
BaZi. A test refuses expert terms in the plain part. "About me" uses the bold wording
of `self.zh.ts` for the same readers who get the direct first page; younger readers
keep the general page unless the build supplies their own questions. The built-in AI reads the first page's answers with
`read_answers`, and outside agents get them in `bazi_reading`, so neither contradicts
the page.

A build with relationship rules may also bring a personal reading (`Circle.person` in
`circle.ts`): character, life with a partner, single life, money and who fits, chosen from
ready paragraphs by two facts of the chart. It is Chinese only, for ages from 18 with a
known birth time; everybody else keeps the page as it was. The rule for such a reader:
**who somebody is comes only from the personal reading, when things happen comes only from
`luck.ts`.** So the older character, two-sided, stress, blind-spot, money and partner
sentences stay out, and the cards about a year, a period or a job drop their half sentence
about the reader (`habits` in `own.ts`). Star signs stay at the end of the page and leave
character to BaZi. Love shows life with a partner or single life as the reader chose, and both
when nothing is chosen. The texts are not in this repository. `person.test.ts` checks all
this with an invented reading; run the life tests with `CALENDAR_CIRCLE` as well before a
release.

**First-page order.** For Chinese adults, `stage.ts` owns age boundaries, eligibility
and the three choices. `firstTopics` uses saved work and relationship choices.
Only chosen values appear in the situation line. Opening it exposes the same
two groups as About me. Changing either choice returns to the first topic.

| Saved situation | Priority |
| --- | --- |
| Business | Money, work, love |
| Looking for work | Work, money, love |
| Student | Study, love, money |
| Retired | Money, love, helpers |
| Caring for children | Love, money, work with a partner. Otherwise money, love, work |
| Employed | Love, work, money if single under 50. Otherwise work, money, love |
| Work unknown | Love, work, money if single under 50 or both choices unset under 30. Otherwise work, money, love before 50, money, love, work from 50 and money, love, helpers from 65 |

The work slot takes the annual area's name, including study for a default
student. The explicit study question replaces job at 18–29. From 65 only
employed and business readers have job and work-style questions. Skip missing
questions and fill with helpers. `composeFront` puts these three first for
the page and both tools, preserving age order for everything left over.
At 18–29 trade comes before work style, match and helpers when available.
Retirement omits trade. At 30–64 the base order is work style, match and
helpers after the three main areas. From 65 helpers precede match.

`Front.tsx` shows one selected question. The other two remain buttons.
`direct.ts` separates the first love verdict from the remaining years and advice.
Topic squares use the corresponding `sayRun` verdicts, starting at the focus
year. Helpers have no squares. The selected area's text moves from the answer
to the full year when expanded, and the card then says that it is open below.
A verdict already in the headline is omitted. The full year owns the other
areas, reasons and monthly action.

Listen starts with the chosen answer and follows the folded rows in page order.
Each jump targets a visible card and opens its details. The current period,
focus year, any other selected year in range, next period and overall ten-year
reading come before the remaining questions. Overall owns the combined squares.
A year outside the range belongs to the whole-life timeline. Linked questions
show and read the short answer and point to About me. Tools include their body
and reason, including trade examples and fields. The lifetime card, optional
temper, past checks, whole-life control, ready questions and footer follow.

The optional Chinese `Circle.young` takes `{ sex, age, level, pillars, shares, help }`
and returns `core`, `study`, `talent`, `home`, `raise` and `trade`, each with a
title, text and reason (`why`). Timeline links to their full cards in About me.
The topic labels the verdict. Only the linked short answer and its matching
card heading are exempt from the duplicate check.
They replace core, face, pull, stress, blind, work, money and the old home card.
The fifth question covers guidance before 13 and friends thereafter. Without the
six answers, the general character card remains. Under 13, the Chinese reading
speaks about the child in both tabs and their reasons. A scene selection must
preserve the profile's claim. Talent and trade use the same hour-pillar fact,
identified in both reasons. Family comparisons describe the influence of advice
without assuming who lives with or takes care of the child.
Each of the six answers has at least four bodies per profile in each school
age band (6–8, 9–12, 13–17). Stable natal facts including the day stem, hour
and runner-up share select examples. The two older bands use schoolwork and
group tasks distinct from the youngest band's introductory exercises.
Core, study, talent, guidance or friendship, and trade each have at least three
headings per profile and band. The same scene selects the heading and body. The first three answers distinguish a
habit, a learning obstacle and a skill. The type and strength lines explain
the subject and the child's own response separately.

Optional Chinese `Circle.youngTime({ age, teen, scope, theme, sign, draw })` supplies
`title`, `text` and `tip` for years before 18 and periods starting before 18.
Use year minus birth year for annual scenes and the starting age for a decade.
The reader's current age determines the voice. The next highlight on the timeline,
in chat and in playback is the first dotted year after the current solar year,
within the reader's visible age range. Its text comes from that year's card. The leading side and overall verdict
come from `luck.ts`. The draw advances by one per year or period. Adult previews
require expanding the lifetime view. Timeline owns the periods. The situation
picker and adult prompts stay off the pupil page. English and Malay keep their
general readings. Retired readers and readers aged 65+ skip the career card and
jump unless they chose employment or business.

`audience.test.ts` scans both tabs including closed answers and every year for 300
charts per group. Use `CALENDAR_CIRCLE` for the four pupil groups. Set `LIFE_PRINT=1`
to print to stdout or set it to a private file path to append full readings without runner truncation. Keep the output outside this repository.

With the optional module, run `LIFE_OVERLAP=1 npm run test:app -- src/personal/life/audience.test.ts`
for a repeatable comparison. Seed 20261231 generates 200 pairs per band
(0–12, 13–17, 18–29, 30–49, 50–64, 65–89), with the same work and relationship
choices within a pair. Use the two rendered Chinese tabs including folded answers,
excluding controls, questions and fixed notes. Split at Chinese sentence endings
and line boundaries. For strings of at least eight characters, average the size
of each intersection divided by its union. Count each sentence once per page
for the top ten. Explanations behind buttons and other selectable years are
outside this rendered-page measure.

The scanner also reports the same measure at 12 characters. The second pass
pairs distinct birth dates with the same provider core profile before its
scene suffix, viewing 2027. It uses 200 pairs per band starting at 6–8 and
9–12, then the remaining five bands. Adult pairs cycle through all six work
situations with each relationship choice, 16 or 17 pairs per combination.
The optional build checks all three tables against the previous release at
three decimal places. Each same-profile group and adult combination must also
stay below 15%. In each school band, it prints the fraction of pairs matching
all four timeline answers for core, study, talent and trade. This must be zero
in the fixed sample. Other pairs can still match.

**The reader's situation.** Work (six choices) and love (single or with a partner) are asked on the first page and
under "About me"; both change the same saved record. `Reader` in `facts.ts` is a required argument of every function
that writes text, so a new page cannot forget it. The verdict never depends on it, only the question, the wording and
the step. `situation.zh.ts` holds job-specific answers. `direct.zh.ts` supplies
the verdicts. For Chinese adults, `scenes.zh.ts` offers four examples per
subject and sign for each half-year, period and area. The day stem, second
largest share and current life stage select the example. Other pillar facts
vary the steps independently. Status controls the relationship scene.
These are editorial choices and never change a year or period score. An explicit choice always wins. Chinese adults
without a choice get study wording at 18–22, retirement wording from 65 and general wording otherwise.
These defaults are never saved. Students, readers at home and retired readers skip workplace stories
and advice that assumes children. Older readers are never asked to confirm a job change.

`agree.test.ts` compares the pages with each other on 1,000 invented charts: title against verdict, next period against
the whole life and the ten years, answers against the list. `reader.test.ts` looks for words of another situation for
every choice, and for older sentences about character. The square checks cover
all 21 combinations including partially specified situations, money totals,
additional earnings and years named for money, work, study and relationships. Both also fail when a phrase that they look for is no longer
used. The `work` input to `Circle.person` controls eligibility before choosing a story.
The cache distinguishes age, work and the `single` flag. For single readers
the compatibility example uses a first meeting. Annual advice follows the same
relationship choice as the verdict. A known partner rules out dating prompts
in friendship comparisons. The provider selects a whole
alternative from the same profile for readers outside paid work. Its optional
`single.tip` uses the key of the single-life paragraph. An output paragraph can
mark a workplace story (`work`). `atWork` introduces those examples for business
owners and job hunters. `forSituation` also checks unmarked sentences without editing the source reading.

**One owner for each claim.** More sentences about one year mean more ways to disagree, so each statement has one place.
The headline of a year says whether people help, praise or gather. The line about work says how to handle work, the line
about money what comes in and goes out, the line about love nothing about a purchase. The overview of a year leaves out a half that the
line about work or money tells as well; that line then opens with the half (上半年：). `told` in `scenes.zh.ts` lists these
pairs, and a change of wording there needs a new look at it. Places without areas keep the full text. Beside the card of the
next period a year gives only the month and the verdicts of the change, not its subject. A year with a change of period
belongs to the period that has most of it, in every list. On the first page the year below an answer owns the advice for that
year. When a year repeats the themes of the running
period, name the new emphasis or describe the recurrence without ranking the year.
The three signs have distinct words in yearly, work and period reasons. Work-style
reasons follow the same style as their verdict. Money and love tips vary by the
reader's situation. Money comparisons name the rolling ten-year range and explain the deciding side of each selected
year. `sayMoney` counts every favorable money square in the headline,
distinguishing the subset with additional earnings when smaller. It treats
discounts and reimbursements as savings. Without a favorable year it distinguishes
a flat run from one with losses.
For readers outside paid work only an extra receipt counts as additional
income. Capacity and the current period come second. The annual card owns the loan warning. The lifetime summary uses the card's calendar months and ages at the two
boundaries, ten years apart. With a personal reading, Timeline owns
the current period, employment versus business, helpers and love years. About me owns the full match
reading and the trades. Short answers link there. Omit empty cards and their jump buttons. A test reads the wording tables for sentences in the wrong place.

**Every card says one thing that a reader can repeat.** The parts of a card were once checked one by one, and together they
said something else: "钱" above "偏弱" read as "your money is weak". So a card is judged as a whole, by a reader who has to say in one
sentence what it tells them.
- The chart type is a full sentence for each god, then how it shows, then whether the reader can carry it (`typeCard` in `self.zh.ts`). A bare noun
  or 偏弱 never stands on a card; the technical name stays in the reason.
- A personal card goes verdict, then a scene that shows this verdict, announced by 比如 (`forSituation`). The love card opens with how the
  two get along; the kind of person is a second fact and comes last. As a title it promised an example that never came. Who fits and who does not are two
  separate lines. A scene that does not fit the reader goes as a whole, never sentence by sentence. Without a choice of love the
  card gives both verdicts and no scene.
- Star signs come last and only say what lifts an adult's mood and what helps after a tiring day. Character, first impression and love
  belong to BaZi.

**Labels and empty answers.** The heading of a period names both ends (下一个十年，2028年5月到2038年5月), because a verdict of
ten years under one year number reads as the verdict of that year. A year that pulls a couple together and apart
(`strain`) has the badge of a mixed year, and both the list and the answer name it, for a single reader in words that fit nobody to quarrel with yet. "Nothing stands out" is
said only when no year is good, bad or `strain`, and it never says that nobody will quarrel. The clash of a period
is a reason at a `strain` year only, and a period that ends "gets lighter": its burden can still return in a single year. `agree.test.ts` checks all of this for each choice of love.
A past-year question asks a couple about the two of them and has its own id, because an answer is kept under the id. The day
page gets `loveYear` through the seam in `circle.ts`: a wedding day names a year that the timeline calls bad for love.

The day picker respects an explicit event. Otherwise it starts on a wedding for single readers aged
18–49 and readers with no relationship choice aged 24–39. Everybody else starts on moving.
Both add-person entry points use the event and group displayed after filtering
the available events.

The owner chose a bold voice for entertainment (2026-12-29). The page says good and bad plainly. It never speaks about illness or length of life, and never says that a
real partner is unfaithful. "Heavy" means workload, money or pressure. A test keeps
such words out. `direct.zh.ts` holds the direct wording. English and Malay
keep the earlier wording until the owner approves the Chinese.

Solar time within two minutes of a change of hour or day uses the calculated
side, and both this page and the complete chart say that a small error in the
record could change the hour.
Without a birth time there are three pillars, and the periods assume noon.

### Independent check, 2026-12-28

A throwaway script compared 4,000 random births from 1930 to 2025 in every listed
city with `lunar-javascript` 1.7.7 and with the equation of time from Meeus,
chapter 28. Four births beside a solar term were withheld.

| Compared | Result for 3,996 births |
| --- | --- |
| Year, month, day and hour pillars | No difference |
| Eight ten-year pillars and their direction | No difference |
| Month in which the first period starts | Same in 75%, one month apart in the rest |
| Solar time correction | At most 0.8 minutes apart |

`life.test.ts` keeps fixed cases, a check of every sentence for 400 births in
three languages, and a check that tools and pages give the same result.
`stage.test.ts` checks age boundaries, choices, adult prose across both tabs, tool order and
pre-change hashes for verdicts and English and Malay readings. It prints the intersection
divided by the union of first-page sentence sets for each same-stage pair, without a threshold.

## Privacy

`store.ts` keeps one record in the browser database `my-sg-calendar-bazi`. "Clear
all" removes it. Birth details are never sent, logged or put in an address. "Copy
for AI" leaves out the name and birth date, and tells the reader that four pillars can
reveal an approximate time. Reading aloud uses only voices on the device.

## Asking the AI

The chat is a column beside the reading on a computer and a full-screen sheet on a
phone. Its ready questions are calculated on the device and need no network. Typed
questions and voice calls need the service at `/api/calendar-ai/` on the same site,
which Pomelo provides. No account is needed: each browser has 100 free points there.
Elsewhere the chat says that the AI is not available and the ready questions still work.

- The server fixes the instructions, the tool list, the limits and who pays. The
  page keeps no key and no token. A visitor is a random number in a cookie that the
  page cannot read. It is not linked to the birth details, so "Clear all" does not
  start the free points again.
- The tools in `ai-tools.json` run in the page (`aiTools.ts`), beside the chart.
  The AI receives the typed words or the voice, the calculated pillars and the
  reading, and for two people their relation and the calculated comparison. It never
  receives a name, birth date, birth time or place. A test checks
  every tool in three languages for this.
- A line under the text box always says what the AI receives, with details one tap
  away, including that pillars can reveal an approximate time of birth. Chat sends
  content only when the reader sends a question or starts a call.
- The conversation is kept in memory only. Closing the page, clearing the data or
  changing the birth details ends a call and removes the words.
- Question cards added from chat use the same local calculations as the buttons.
- The Chinese timeline offers a separate whole reading to adults with a known birth
  time and supported work and relationship choices. Only a tap sends age, sex,
  those choices and selected calculations to `/api/calendar-ai/tell`. The request
  excludes names, birth dates, times, places and pillars. The browser keeps one
  reply per person and shows it only when the facts and `TELL_VERSION` still match.
  Bump that version in `tell.ts` when the rules or prompt change.
- A copy of `ai-tools.json` belongs to the server. Change both together.

`scripts/test-bazi-life.mjs` walks both ways with a scripted AI. It cannot show how
well a real model answers.

## Tools for AI agents

An agent that controls the browser can use the same calculations without
clicking. The calendar page adds `window.baziTools`, and registers the same tools
with `modelContext.registerTool` where the browser has that draft interface.

```js
await window.baziTools.list(); // names, descriptions and JSON input schemas
await window.baziTools.call('bazi_reading', {
  birth: { date: '1992-04-17', time: '14:30', sex: 'male', place: 'MY-14' },
  lang: 'en',
}); // { ok: true, result } or { ok: false, error }
```

| Tool | Answer |
| --- | --- |
| `bazi_chart` | Pillars, shares, strength, helpful elements, periods and the clock that was used |
| `bazi_reading` | Every part of "About me" with its reason; optional `situation` and `relationship` |
| `bazi_advice_now` | Advice for a situation |
| `bazi_timeline` | Each year in a range of up to 30 |
| `bazi_compare_years` | Chosen years side by side |
| `bazi_months` | Twelve months of a year |
| `bazi_find_years` | Years that suit love, money, work or study |
| `bazi_pair` | Two people |
| `bazi_pick_days` | The best days, the worst day and one given day for a wedding, a move, an opening, a contract or a trip (Chinese only) |
| `bazi_ask_now` | One matter at this moment, read from a Qi Men board, with better hours in the next two days (Chinese only) |

Tools take birth details from the call. They cannot read the saved record. Wrong
input returns a message that names the field instead of a guess. Agents should
pass on the `notice` in each result.

## Checks

```sh
npm run test:app -- src/personal/life src/personal/BaziEntry.test.ts
node scripts/check-bazi-themes.mjs
npm run build:bazi
npm run preview:bazi # in another terminal
node scripts/test-bazi-life.mjs
```

The last one walks every page in Chrome in three languages at 320, 390, 768 and
1360 pixels, with accessibility checks, clearing, reopening and offline use. Add
an address, widths and `webkit` to run it in the engine that iPhones use:
`node scripts/test-bazi-life.mjs http://127.0.0.1:4192/ 320,390 webkit`.
The Chinese steps need a build with the wording that `CALENDAR_CIRCLE` adds.

## Several people

One record holds the owner and up to twelve other people. `viewOf` and `patchView` in
`store.ts` give each person their own cards and answers; older records open unchanged.
Relations are stored towards the owner. Nobody under 18 is read as a partner.
For an owner under 18 the choices are parents, siblings, grandparents, other
family, friends and classmates. Only family and friend comparisons are available.
Stored indices 0–5 retain their meanings. New indices 6, 7 and 8 identify a
sibling, classmate and grandparent and use comparison rules 5, 3 and 5. Old
unavailable choices are interpreted as family or friend without rewriting storage.

`stars.ts` adds the Zi Wei placements of each person, for the same birth hour as the pillars:
with solar time on, both use it. The four changes follow the lunar year, not the year pillar.
`landing` finds the palaces of one person that receive the Lu and Ji of the other's birth
year. It is one school's convention, chosen for this page; no reliable public text was found
for it. The meaning and the weight belong to the rules file. A missing birth time, or a date
that Zi Wei cannot place, leaves the reading to BaZi alone. The page of two people and the
ten-year view use BaZi only.

The optional `Circle.ziwei` supplies cards after the star signs on the Chinese personal
page for adults with a known hour, placements and a personal reading. `Stars.year` holds
the branch of the lunar year, which some small stars follow; the lunar date itself stays out.
The rules and wording stay outside this repository.

The optional `Circle.house` adds `me-house` for adults with a Chinese personal reading.
It uses the chart’s Li Chun year and needs no birth hour unless that year is uncertain.
The shared reading lists all eight sides. The page keeps the selected side in memory
and omits directions from `me-luck` while the map is present.

`signs.ts` adds the Western Sun, Moon and rising sign of each person, always from the civil
clock and the place of birth. Method and limits: [WESTERN-SIGNS.md](WESTERN-SIGNS.md).

The rules and the wording for groups and for the signs are not in this repository. `circle.ts` is the
contract, and `circle.none.ts` stands in for the missing file. A build that has the file
names it:

```sh
CALENDAR_CIRCLE=/path/to/circle.js npm run build:bazi
```

The build stops when the named file is missing. Without the variable, and in English and
Malay, the page of two people stays. Never copy the file or its sentences here.
