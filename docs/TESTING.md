# Verification and Release Readiness

## BaZi reading (R09)

2026-12-28, macOS with installed Chrome. Rules, tools and commands are in the
[BaZi reading](BAZI-LIFE.md).

- PASS · 3,996 random births against one independent library: no pillar or
  ten-year period differed. Solar time was checked against Meeus.
- PASS · Every sentence for 400 births in Chinese, English and Malay.
- PASS · 518,400 known-hour and 86,400 unknown-hour theme charts against an
  independent implementation.
- PASS · Thirteen browser journeys: three languages at four widths, and one for
  a lunar birthday, a child, solar time beside a change of hour, offline use and
  closing by keyboard. The phone widths also pass in WebKit.
- NOT DONE · Review by a practitioner, native Malay and English readers, a
  screen reader and a physical phone.

## Guided comparison verification

[R08.30](PRD.md#r08-personal-charts) · [Test commands](DEVELOPMENT.md#guided-comparison-checks) · [Before, target and result](../design/personal-charts/guided-reader/README.md).

This review on 2026-12-28 uses synthetic charts. The [free reader
checklist](#review-decision) is still **15/20**. Rechecking the 204
evidence references and 26 packaged files for the 2026-12-27 trial does
not certify a release of the revised build. Items 16–20 remain open.
The separate voice experiment does not affect this denominator.

| Surface | Evidence and acceptance condition |
| --- | --- |
| Reader and board | In Chromium, WebKit and Firefox, open the sample offline-capable app, start with no assumed relationship, change the purpose and compare independent positions. Check the text actually enclosed by each mark, keyboard focus after closing, reduced motion, manual navigation, the final step and evidence links. |
| Small screens | Check both actions against the fixed navigation at 390 × 844 and 402 × 714 CSS pixels. Exercise 320 × 568 with all four languages. The 402 × 714 check also covered 48 combinations of engine, language, purpose and view. Long translations can require scrolling. Both actions must be reachable without clipping. |
| Local reading | A separate Chromium run checked 32 offline states across the four locales with no outside request or automated accessibility violation in the checked areas. Test doubled signs on both birth days and, separately, a day clash with an hour pairing. A change of view must preserve the same two records. |
| Android | Physical Sony SOG02, Android 12 Chrome, landscape, local preview. Opened the sample, played and paused the guide, closed it and changed the board from the day comparison to the month comparison. This run preceded the short portrait spacing adjustment. |
| Safari on an iPhone 17 simulator | iOS 27.3 with visible toolbars initially hid part of the first action row. The repeat run verified the reader and board, expanded and collapsed the evidence, opened the comparison summary and returned using the bottom navigation. This is a local Safari check, separate from the previous installed-app test. |
| Optional question | 21 local server and provider-adapter checks passed. Chromium, WebKit and Firefox each passed the missing-key and simulated-stream cases. Confirm the excerpt before sending, private data exclusions, stop, close, late events, failure and no persisted question. The fixture uses silence. No real provider turn, billable request, model-quality assessment or microphone was involved. |

Physical iPhone, human screen-reader use, independent content and
comprehension review, field performance and fixed-origin release controls
remain unverified. No public deployment or hosted CI ran for this change.

## First-time reader, input and local reuse

[R08.28 and R08.29](PRD.md#r08-personal-charts) · [First-time reader audit](CHART-READING-REVIEW.md#first-time-reader-audit).
Use synthetic inputs on an isolated origin. Run the four-locale unit suites,
`npm run test:private`, `npm run test:charts`, `npm run test:appearance` and
`npm run test:mobile:local` sequentially.
Repeat selected checks over the served HTTPS origin only when authorized.

| Surface | Acceptance |
| --- | --- |
| [First reading](../app/src/personal/pairFirstLook.ts) | Check a resolved pairing, no listed link, coexisting links and an unknown day. Reverse the sides. Tie each everyday interpretation to an actual finding. Do not infer a score, prognosis or unstated answers. Check all twelve topic routes, the first action at 760 × 828 and small screens, scroll position and return focus. |
| [Guided comparisons](../app/src/personal/ReadingGuide.tsx) | Switch positions and palaces after answering. Stale answers must disappear. Explain how stem elements and named pairs differ and why the point and dash differ. Check that a vacant palace keeps the opposite's attribution. No quiz controls in exports. Compare visible and hidden counts on the same selected axis. |
| [Date](MOBILE-CHARTS.md#birth-year-entry) | Test prefix, existing year replacement, keyboard and touch, list edges, escaped edit, invalid and partial values, leap days and lunar years. Resize with the final year selected. No accidental submission or date normalization. |
| [Working inputs](PAIR-CHARTS.md#working-session) | Keep a partial real year and place across switches, swap the pair and reuse one member. Cancel a conflicting replacement. Check that End, pagehide and explicit clearing remove their stated scopes. Never silently promote samples to saved people. |
| [Storage](CHART-VAULT.md#two-profiles-in-one-unlock) | Save two distinct profiles together. Check duplicate, conflict, quota, blocked database and wrong phrase paths. Before unlock only explicit reader language and appearance choices should resume. Unlock once, check order, restore the two profiles, recalculate offline and lock. Verify no raw draft fields in storage or requests and no change to calendar settings. |
| [Purpose and detail](PAIR-CHARTS.md#shared-date-and-dashboard) | Start neutral. Check all five prompts and both detail controls in four languages. Change question and verify the same evidence and selection. Exercise all sixteen cells including one without a named link. Compare unchanged exports. |
| [Visual change](UI-STANDARD.md#visual-design-workflow) | Keep the prior screenshot and generated target. Compare real browser captures on small and wide screens. Run `node scripts/check-chart-design.mjs`. Check three palettes in each theme and spacing, both text lines on a selected pillar, swatches, focus return, reflow and print. Reset only the appearance. |
| [Update](MOBILE-CHARTS.md#offline-files-and-updates) | Test a waiting mobile build at empty Home, during work, with pending writes, on End, after deferral, and with another tab. Verify a failed repair leaves the last build usable. Reopen offline and check saved settings and encrypted profiles. |
| [Output](CHART-REPORT.md) | Compare the HTML, print copy and EPUB chapter on synthetic inputs. Confirm the takeaway, evidence, traditional interpretation, illustration and uncertainty remain distinguishable. Exclude optional identifiers by default. Confirm no stale or interactive content in print. |

User comprehension, assistive technology and native-language acceptance require
separate review. Automated layout, text assertions and axe checks do not
establish whether readers understand a passage within a given time.

### Appearance and context verification on 2026-12-28 (MYT)

These checks used synthetic pairs and isolated origins. See the
[generated targets and matching captures](../design/personal-charts/reader/README.md)
and [appearance test instructions](DEVELOPMENT.md#inspecting-reader-appearance).
The older tunnel results below apply only to their named builds.

| Environment | Observed result |
| --- | --- |
| Local design checks | 162 contrast comparisons passed across calendar defaults, six chart palettes and inverse dial labels. The design page also flagged an intentionally unreadable title in a disposable test tab. |
| Chrome, Playwright WebKit and Firefox | Touch input passed for three palettes, two themes and two spacings per engine. The selected swatch matched all three active chart tabs. Switching appearance preserved pair evidence, the chosen question and the selected positions. Escape returned focus. The calendar accent stayed unchanged. |
| Chrome, manual pair fixture | Six viewport and language configurations across four languages, from 320 to 1280 CSS pixels, passed in all twelve appearances. Both selected labels remained legible and the three samples stayed distinct. These 72 observations are separate from the device checks. |
| Safari, iPhone 17 simulator, iOS 27.3 | A transient focus event on the parent dialog originally closed the menu before a tap could select a color. After the fix, coordinate taps selected the palette, dark theme and compact spacing. The settings survived reload without restoring an unsaved pair. The introduction prompt, evidence view and reset were exercised. |
| Chrome, physical Sony SOG02, Android 12 | In landscape the menu scrolled to the remaining controls. Changed palette, theme and spacing, selected the introduction prompt, opened details and changed the selected pair of positions. The question and supporting text changed. Restored defaults and ended the session. |
| Local mobile build | 21 scenarios passed, including waiting worker activation after End, another window with active input, deferred updates, offline recovery, quota failure and restoring two encrypted profiles. |

Device checks covered the reader on local origins. The worker scenarios
ran in automated browsers. Physical iPhone, screen-reader acceptance and
reader comprehension remain unverified for this revision.

### Reader verification on 2026-12-27

The temporary builds were checked with synthetic records. The iOS keyboard
fix was exercised on `free-mysg-1227-j`. The landscape keyboard fix ran
on an installed Android phone using `free-mysg-1227-k`. The served reader
and export checks then ran on `free-mysg-1227-l` with the updated readings.
A fresh iPhone 17 simulator ran the same L preview. Physical Android
evidence is from K. A physical iPhone remains untested.
The [keyboard reproduction](CHART-READING-REVIEW.md#follow-up-on-the-ios-year-list)
requires the software keyboard. A resized desktop window alone did not
expose the original failure.

| Environment | Observed result |
| --- | --- |
| Local and temporary HTTPS mobile builds | 20 local scenarios and 10 served scenarios passed. The local set includes explicit worker activation, interrupted updates, offline recovery and storage quota errors. The served set includes restoring two profiles with one unlock. |
| Chrome 159, Playwright WebKit 27.2 and Firefox 159 | The year field passed five size and language combinations per engine, including re-editing, keyboard navigation, Gregorian leap days and a lunar leap month. All three engines reopened the app offline and exercised interactive readings. |
| Chrome layout checks | 118 layout observations across five configurations and 80 first-reader checks without a reported failure. The 27 contrast samples cover selected states only. |
| iOS 27.3 simulator, Safari | Tested the two-person reading, incorrect and corrected quiz answers, and the report. After the keyboard fix and an explicit app update, tested the two ends of a filtered list, separate individual and couple drafts, and a fresh session after End. On build L, repeated the example, explanation, quiz correction and report, then typed 199, scrolled to 1999, selected it, checked reuse in Zi Wei and confirmed that End cleared it. |
| Android 12 phone, installed reader | Accepted an update. With the software keyboard and autofill strip visible, typed 199 and selected 1994 in landscape. Repeated the input and swiped to the last two filtered years. The [short-viewport test](CHART-READING-REVIEW.md#follow-up-on-landscape-keyboards) also passed four locales in each of three browser engines. |
| Reading comparison | The [date and hour sweeps](CHART-READING-REVIEW.md#interpretation-controls) used the served private WASM binary and local interpretation modules. Checked the source of all twelve natal seats, reversal of the two readers and the separate unknown-time case. The day-only reading remained stable across all twelve hours. Quantities of different text are not quality scores. |
| Paired combinations | In an isolated browser the same archive passed all 24 combinations of two phone widths, three engines and four languages. Checked the dual-pair example, the action button, and both cover settings. The [export tests](../app/src/personal/pairInsightReport.test.tsx) also handle missing cross-pillar evidence. |
| Offline export | Compared six couple and three individual PDF pages and the couple EPUB against the displayed placements. Checked the EPUB spine, internal links and omissions of unselected details. The individual file includes its synthetic birth record. The default shared file omits raw birth dates and times. |

These are feature checks. They do not change the overall release decision below.

## Evidence-based readings and mobile navigation

[R08.27](PRD.md) · [TKT-20261227-003](../tickets/TKT-20261227-003-chart-interpretation.md).
See the [eleven layout issues](CHART-READING-REVIEW.md) and use synthetic
records for these checks. This change has its own regression
scope. It does not supersede the outstanding device, language or independent
review requirements of the free reader below.

| Surface | Acceptance |
| --- | --- |
| [BaZi](BAZI-DEPTH.md) | Compare the same visible relationships with a different day branch and two different verified hours. The explanation must change beyond pillar labels. Omit unsupported roots, roles and columns. |
| [Couple](PAIR-READING.md) | Swap the two people, compare corroborating and mixed cells and preserve a genuine unresolved case. Verify position names on the cover, report and exported book. Empty responses stay empty. |
| [Zi Wei](ZIWEI-DEPTH.md) | Switch between occupied and vacant seats and between distinct pairs of major stars. Verify the origin of opposite and trine evidence and the selected palace in the individual report. |
| [Mobile](MOBILE-CHARTS.md) | Check compact and large text, light and dark schemes, focus on entering and leaving sections, position feedback on manual scroll, reading jumps, preview, print, offline and update paths. |

## Free chart reader 2026-12-27

[R08.26](PRD.md) · [TKT-20261227-002](../tickets/TKT-20261227-002-free-quality.md)
· See “Mobile chart input” in the [development guide](DEVELOPMENT.md).
This review uses the STATIC_OFFLINE profile. The earlier workbook assessment below has separate
requirements and a different denominator. Sales, merchant accounts, charges
and commercial readiness are outside this review. The fixed preview was
unchanged. All records used here were synthetic.

### Review decision

**HOLD for general release.** The free reader is ready for a supervised
trial. Fifteen of the twenty review items below passed (75%). Each item
has equal weight. Partial results stay open. The count is a checklist for
this review, independent of the number of technical assertions or the
likelihood of a successful release.

| Items | Result | What was checked |
| --- | --- | --- |
| 01–05 | PASS | Calendar date and region, BaZi fixtures, Zi Wei fixtures, individual explanations, couple explanations |
| 06–10 | PASS | Four-language mobile layout, keyboard and focus, local recovery, export and disclosure, free bundle and traffic |
| 11–15 | PASS | Offline startup and repair, update and rollback, physical Android, iOS Simulator, regression across variants |
| 16 | OPEN | Physical iPhone in Safari and Home Screen mode, including storage, gestures, cold launch and upgrade |
| 17 | OPEN | Human VoiceOver and TalkBack checks, including keyboard return, status messages and failed updates |
| 18 | OPEN | Independent review of chart conventions and comprehension by readers of all four languages |
| 19 | OPEN | Consented field measurements of loading, interaction latency and layout stability on representative devices and networks |
| 20 | OPEN | Fixed host acceptance, data and asset permissions, review of release controls, alert delivery and operator recovery |

### Local verification

- PASS · Node 24.21.0 on macOS 27.3.1. `VITEST_MAX_WORKERS=1 npm run verify`
  passed 613 tests in 78 files, 112 browser cases and 11 PWA scenarios.
  During earlier runs a development grid check failed while files were
  changing and one lunar-day test exceeded five seconds under load. The
  grid case passed five times per server and the lunar-day suite passed
  in isolation. The final full run kept the original assertions and
  timeouts. Hosted CI was not run.
- PASS · `npm run test:private` passed eight groups and `npm run test:charts`
  passed four, including unavailable assets, actual offline charts and
  preservation of the calendar when the reader is unavailable. The five
  distribution and eighteen isolated order-lab checks passed after factoring
  out manifest integrity checks. No payment flow is exposed in the free app.
- PASS · Four unthrottled cold Chrome contexts at 390 by 844 CSS pixels
  measured LCP at 772, 756, 696 and 732 ms. Hiding the underlying calendar
  while the full-screen reader was open removed unexpected layout shifts
  in the five controlled entry cases. The maximum observed event durations
  (88–96 ms) are diagnostic only. Field INP remains unmeasured.

### Calculations and reading

- PASS · The [technical comparison](CHART-CROSS-CHECKS.md) is included in
  the 123 Rust tests run with `cargo test --offline --release -p calendar-core --features personal-research`.
  Of 30 BaZi cases, 23 resolve all four pillars and seven withhold at least one
  solar pillar. There are 486 complete Zi Wei reference placements and 54
  deliberately withheld placements. These tests cover specific conventions
  and reference cases. They do not validate predictions or individual advice.
- PASS · Check the [plain-language reports](CHART-REPORT.md#reading-the-chinese-reports)
  against visible stems, branches and stars. In the synthetic pair, both the
  stem and branch links must be present. Mixed links, unrelated cells, a
  missing hour and an unknown day have separate expectations. An empty palace
  cannot inherit an opposite palace's stars. The four-language checks cover
  layout and evidence consistency. Native reader review remains open.
- PASS · The temporary origin's offline Chrome sample produced three individual
  A4 pages, five couple A4 pages and a couple EPUB with five XHTML documents.
  EPUBCheck 5.4.0 reported no errors or warnings. The individual PDF contains
  synthetic birth details. Neither couple sample includes raw birth dates
  or clock times. They retain the pillars and still require privacy care.
  Selecting more chapters produces different file sizes and page counts.

### App, worker and local data

- PASS · The [local release exercise](../scripts/test-mobile-release.mjs)
  compares two scope-bound builds. It holds the lazy entry, checks focus and
  visibility on return to Almanac, rejects stale HTML and damaged WASM,
  recovers missing files, protects other caches, blocks updates with a second
  open form, tests an offline failure and explicit retry, and reinstalls the
  original artifact. Two immediate clicks must produce a single reload. The
  restored version must still open the birth review offline. An encrypted
  favorite created in A kept the same digest through cache repair, update
  to B and rollback to A. Both the updated and restored builds reopened
  the profile offline and calculated the same four pillars.
- PASS · The [quota test](../scripts/chart-vault-quota.mjs) saved a favorite
  in a fresh persistent Chrome profile. Before the next navigation the test
  restricted that origin to one byte. The next save reported failure. The
  encrypted envelope digest and favorite state were unchanged after reopening.
  The second save succeeded only on explicit retry with normal quota.
  The [reader checks](../scripts/test-mobile-charts.mjs) cover wrong phrases,
  restore cancellation, duplicate handling and confirmed deletion.
- PASS · All 19 local checks and the nine remote reader groups passed.
  `free-mysg-1227-g` at the temporary HTTPS origin matched all 26 local files
  by SHA-256 (3,065,935 bytes). The worker verifies 22 precache entries.
  Holiday and calendar packs have separate coverage rules. None of 96 exact
  workbook passages occurred in the free bundle. The network check observed
  static same-origin GETs with no submitted profiles during the tested flows.
  The check is limited to these flows.
- PASS · Isolated Chrome 159, Firefox 159 and WebKit 27.2 browser contexts
  reopened offline, computed a pair, cancelled export, chose a birth date and
  opened a combined reading. The calendar round trip returned to a fresh
  form. The keyboard test covers Tab, Enter, Esc, visible focus and restoration.
  The 192 and 512 px icons decoded and the maskable icon retained its
  calendar glyph under circular, rounded and central 80% crops.
  Automated checks do not substitute for assistive technology testing.

### Installed app evidence

- PHYSICAL · Sony SOG02, Android 12, Chrome 159, installed WebAPK. With the
  temporary service returning 503, build B reopened from the icon in a new
  task and computed the sample pair. Chrome itself was not force-stopped.
  An extra browser tab blocked activation until closed. Two downward pulls
  lost the entered profiles in E. Both remained in F and produced the
  expected result. The F-to-G update required acceptance. The G footer,
  return to the calendar, manual reopening, language switch and result after
  pulling were verified. The service stayed online during those later checks.
- SIMULATOR · iPhone 17, iOS 27.3, Xcode 27.3. An isolated HTTPS build pair
  `ios-qa-finish-before` and `ios-qa-finish` tested installation and an
  explicit update at one origin. Safari was closed. A refused connection,
  absence of the prior WebApp process and a new PID after tapping the icon
  established a process restart without the server. Portrait and landscape
  entry, a new comparison, calendar return, native date selection, unknown
  time and a visible field with the soft keyboard passed. The exported
  1,063,065-byte EPUB contained the two day pairs and explanation without
  raw dates or times. The 160-frame restart recording showed 21 matches
  for the Chinese loading message and none for the old title. Pinch-in
  recovery was inconclusive. Rotation restored the initial scale.
- NOT RUN · Physical iPhone, whole-device Airplane Mode and reboot, long-term
  retention, TalkBack, VoiceOver, external ebook readers, independent tradition
  and native-language review, field performance, permanent host operations,
  hosted CI or publication. This review does not authorize release.

The local evidence directory `target/free-readiness/` is excluded from both
the documentation site and the temporary preview. Use the build inventories
and device notes to distinguish the staged builds from the local fixtures.
For a real rollback, restore a known exact archive or assign a new build ID
to a rebuild. Preserve storage and verify the same scope, permission to
activate, offline launch and saved profile recovery again.

## Local workbook and release rehearsal 2026-12-27

[R08.25](PRD.md) · [TKT-20261227-001](../tickets/TKT-20261227-001-pair-readiness.md).
Use the [dedicated commands](DEVELOPMENT.md) with synthetic people and simulated payments.
The [public mobile preview](DEPLOYMENT.md) was not changed. A read-only
request returned HTTP 200 with the existing entry and the DENY and nosniff response headers.

- PASS · Local macOS, Node 24.21.0. `npm run verify` passed 564 tests in 74 files, 112 browser cases and 11 PWA scenarios. The eight private and four example flows also passed. Cancelling a file picker preserves the open chart dialog and any pending backup input. Escape still exits the chart.
- PASS · `cargo test --offline --release -p calendar-core --features personal-research` passed 123 tests. The [technical comparison](CHART-CROSS-CHECKS.md) added 30 BaZi cases, 486 Zi Wei placements and 54 withheld results. Read the documented Kuching timing difference. The [interpretation review](PAIR-INTERPRETATION-REVIEW.md) covers 3,600 ordered day pairs and fixes for simultaneous and repeated signals.
- PASS · 18 local [order tests](../scripts/pair-orders/) cover the catalogue, event verification, duplicate and late outcomes, local storage, data minimization, denial, cleanup, operations, four-language content, build isolation and worker integrity. The probe detected an incorrect site, a stopped listener, a payment discrepancy, missing acknowledgment, export and billing tickets and approaching expiry. No recurring monitor was installed.
- PASS · Rehearsal client `orders-check-8`. Automated Chrome 159, WebKit 27.2 and Firefox 159 exercised TXT recovery, claim and refund. Chrome also tested decline, cancellation, offline denial, duplicate prevention, lost replies, an injected EPUB generation failure and a successful new-profile download with one recorded payment. The failure disclosed no private details to the operator. The user must report an export problem explicitly.
- PASS · [Reader regression](../scripts/pair-orders/reader.mjs) passed 48 engine, language and viewport combinations. Fixed chapter navigation and the subsequent privacy confirmation behind the sticky toolbar. A keyboard and automated layout or axe check does not replace screen-reader testing.
- PASS · Four synthetic workbook excerpts exported offline in Chrome, each with a seven-page PDF and an EPUB. All four EPUB files passed EPUBCheck 5.4.0 with zero warnings and errors. The sample PDFs had seven nonempty text pages each. Searched the text for test references, recovery data, synthetic ISO birthdays and displayed prices. Also inspected the Chinese family and workbook pages. No unredacted birth chapter was selected.
- PASS · [Release rehearsal](ORDER-ROLLBACK.md) reproduced A, rejected a damaged B, waited for explicit updates in both directions, preserved an encrypted profile and unrelated cache, reopened B with the listener stopped and served the original order after an operator restart and rollback. The retained client and operator hashes verified. Two separate modified copies failed verification as expected.
- PASS · [Distribution register](CHART-DISTRIBUTION.md). Five distribution tests passed. The rebuilt 26-file mobile bundle contained none of 96 exact exercise passages. Checked the normal calendar, examples, private and mobile outputs for order-only strings. No commercial approval follows from this scan.

### Device evidence for the rehearsal

- PHYSICAL · Sony SOG02, Android 12, Chrome 159, landscape. The earlier `orders-review-5` sample exercised SGD 6.90, a separate code download, masked manual recovery, a lost payment reply, status lookup, a single acknowledged claim and an EPUB download after stopping the phone-local server. The 771,332-byte book contained all four exercise headings. Chrome refreshed and calculated the sample without the server. The system network remained enabled. The isolated phone server, test downloads and temporary database were removed.
- SIMULATOR · iPhone 17, iOS 27.3, Safari. The earlier client exercised a MYR 19.90 order, code download, claim, the four headings, native EPUB download and simulated refund. The 1,064,723-byte book was checked. The corrected reader navigation and confirmation were retested separately on this simulator. A physical iPhone was not used.
- NOT RUN · Final file picker on physical phones, installed Android or iOS standalone flows, physical iPhone Safari, external payment return, real purchase, staffed incident notification, hosted rollback, native book readers, VoiceOver, TalkBack, independent practitioner or target-reader sign-off, hosted CI or publication.

Local review material under `target/production-readiness/` is excluded from the website.
The forty-check reassessment is a review of the candidate and rehearsals.
It cannot authorize a charge. See the [remaining gates](ORDER-REHEARSAL.md#operations-drill).

## Letters, household scenarios, monthly calendar and two-sided chart 2026-12-27

[R08.24](PRD.md) · Local macOS, Node 24 and automated Chrome with synthetic inputs.

- PASS · Local verification covered 544 application tests, 112 browser cases and 11 PWA scenarios. A concurrent repeat timed out in two calendar cases. All 544 passed again with one worker and unchanged timeouts.
- PASS · The fixed HTTPS preview matched the staged entry, manifest, worker and private WASM. The existing comparison remained open while the update waited. Explicit acceptance activated the new build. Repeated the offline letter, sixteen combinations, family and leap-day checks on this origin. All eight mobile browser flows passed.
- PASS · [Private browser checks](../scripts/pair-panel-flows.mjs) exercised both letter perspectives, four family situations, separate questionnaire opt-in, the monthly handoff and the linked chart. A 2028 leap-day selection left the date unset until the user applied it.
- PASS · The temporary HTTPS origin reopened the comparison offline. Checked all sixteen pillar combinations against the existing matrix and detail text. Edited both exercises from the second letter and verified the perspective and answer count were retained. The unconfirmed calendar selection stayed separate from the comparison.
- PASS · Four twenty-page A4 samples and four nineteen-chapter EPUBs include both letters, the four-situation family overview and the two explicitly included questionnaire topics. No birth dates were included. A separate edition contained only the second letter alongside the cover and common comparison. All five books passed EPUBCheck 5.4.0.
- NOT RUN · Physical devices, native ebook readers, screen readers and hosted CI.

When reproducing, check unresolved pillars and preserve every simultaneous link. Compare the mobile controls in all four languages and both themes. Verify keyboard selection across a month boundary and reset the date before testing the existing wedding flow. Uncheck the survey after selecting the family chapter and verify its two answer rows disappear along with the six survey results.

## Couple questionnaire, reactions, timeline and covers 2026-12-27

[R08.23](PRD.md) · Node 24, desktop Chrome and synthetic couples only.

- PASS · 527 application tests including the distinction between explicit answers and examples, uncertain pillars, incomplete consent, resetting a turn, matching or different answers, previous-year gaps and chart navigation.
- PASS · The private preview and temporary HTTPS preview ran the [couple flow](../scripts/pair-panel-flows.mjs) offline. Select the same response as an example, change needs and reopen Closer look. Check three scenarios and the distinction between answered and open prompts. Try alternating answers on the second turn. A single confirmation keeps both the comparison and its export unavailable. Verify three matches and three differences after reveal. Inspect all six results in the selected chapter, then clear and check that it cannot be included again.
- PASS · The relationship shortcut opens the Spouse topic. Check the selected year on the rail and chart, then switch to another theme. Verify the Tamil report at 320 pixels, including both cover buttons.
- PASS · On the fixed origin, swapping records dropped the answers. Redoing a turn locked the chapter. A cover change revoked both pending export confirmations. A waiting service worker preserved the old comparison until update acceptance.
- PASS · Four synthetic pines editions had 17 non-empty A4 pages each. Each 16-chapter EPUB passed EPUBCheck 5.4.0. Checked the three scenarios, six results, ten trend rows, twelve parent comparisons and omitted birth dates.
- NOT RUN · Installed devices, native readers, screen readers and hosted CI.

## Pillar checks, joint readings and mobile navigation 2026-12-27

[R08.20 through R08.22](PRD.md) · Node 24, Mac desktop Chrome with synthetic records only.

- PASS · `cargo test --release --features personal-research` ran 120 tests. The [2026 reference checks](../crates/calendar-core/tests/bazi_almanac.rs) covered 60 combinations of time, convention and region. Comparing those expected pillars with the mobile WASM also passed. These are calendar and convention tests, independent of editorial interpretations.
- PASS · Local `npm run verify` during integration ran 505 app tests, 112 browser scenarios and 11 PWA checks. A subsequent `npm run check:app` passed with 514 tests including reply consistency, mixed pillar relationships, simultaneous labels and reset checks.
- PASS · `npm run test:charts`, `npm run test:private` and the fixed-origin `npm run test:mobile` exercised their respective previews. Test paths included combined calculation, separate partner readings, three themes, year selection, ceremony input, withholding parent information, report zoom, chapter controls, reduced motion and offline reopening. The waiting worker left the active couple chart in place until manual acceptance.
- PASS · At the temporary origin, the example couple reached both the chart and report. Offline civil-time checks in Singapore used 2026-02-17 at 14:20 and 23:00 and 2026-02-04 at 04:02. In the last case only the day and hour were shown and interpreted.
- PASS · Four sample couple books passed EPUBCheck 5.4.0, with 14 linked chapters each, including optional ceremony details. The corresponding PDFs had 15 A4 pages each. Separate personal PDFs included the pillar explanations and joint chapter in all four languages.
- NOT RUN · Installed phones, screen readers, native reading devices and hosted CI. Independent review of the traditional methods remains open.

The fixed and temporary origins use separate assets. Test **Find in table** on a mixed example and check that the target receives focus, remains selected and preserves both explanations. Opening a combined report should focus its joint chapter only after both charts have rendered. Eight offline repetitions passed after moving focus to the completed render.

## Household plans, calendars and transfer 2026-12-27

[R08.19](PRD.md) · Node 24, macOS, disposable Chrome contexts and synthetic records.

- PASS · Local `npm run verify` during development covered 474 app tests, 112 browser cases and 11 calendar PWA checks. Final `npm run check:app` covered 497 tests, formatting, lint and types.
- PASS · `npm run test:charts`, `npm run test:private` and `npm run test:mobile` at the [fixed preview](MOBILE-CHARTS.md) exercised the corresponding builds. The private and mobile flows included household replies and print, personal day selection, wedding availability filters, incorrect backup passphrase, cancelled preview, confirmed restore and duplicate detection.
- PASS · After updating the fixed origin, the old couple result stayed open with the next worker waiting. Explicit acceptance loaded the new home. A separate Chrome context exported a synthetic favorite from the temporary origin, restored it offline at the fixed origin and verified its date and flag after reopening offline.
- PASS · Four sample PDFs each had 15 A4 pages. Four 14-chapter books passed EPUBCheck 5.4.0. Checks included navigation, three candidate dates and omission of the sample birth dates and locations.
- NOT RUN · Installed phone acceptance, screen readers, native e-reader testing and hosted CI. Independent review of the traditional methods remains open.

## Relationship scenarios, annual work comparisons and library 2026-12-27

[R08.18](PRD.md) · Local macOS, Node 24 and disposable Chrome profiles.
All saved records and books were synthetic.

- PASS · Local `npm run verify` checked the earlier 459 app tests, 112
  development/preview scenarios and 11 PWA cases during implementation.
  The integrated `npm run check:app` passed type checking, lint, formatting
  and 474 app tests. `npm run test:charts` checked the example-only worker.
- PASS · `npm run test:private` and `npm run test:mobile` exercised
  [favorite and partner filters, opt-in text saves, lock on Home, offline
  reopen, cancellation and removal](../scripts/chart-extension-flows.mjs)
  and [scene selection, ten-year range changes and chapter navigation](../scripts/pair-panel-flows.mjs).
  A mobile worker update waited for explicit acceptance while a comparison
  remained visible. An early narrow selector inherited fit-content. Its
  full-width replacement measured 56 × 44 px at 320 and 70 × 44 px at 390.
- PASS · Offline exports in all four locales used 13 chapters, three
  candidate dates and no raw birth details. Each PDF contained 14 A4 pages
  including the contents, with 24 internal links. Each book had 13 XHTML
  chapters with return links and an illustrated shelf jacket. The initial
  navigation document had a paragraph outside its permitted heading.
  After moving the title into the heading, EPUBCheck 5.4.0 reported zero
  errors and zero warnings for all four books.
- NOT RUN · Physical installation, external reading apps, screen readers,
  independent language and method review, hosted GitHub Actions.

## Chart home and optional chapters 2026-12-27

R08.17 · Local macOS, Node 24, Chrome and synthetic records.

- PASS · Local `npm run verify` covered 459 app tests, 112 calendar browser
  scenarios and 11 PWA cases including offline launch and the N to N+1
  update. The final `npm run check:app` rerun also passed. The [private](../scripts/test-private-charts.mjs),
  [example](../scripts/test-personal-charts.mjs) and [mobile](../scripts/test-mobile-charts.mjs)
  runs used the built workers. Chrome reopened the new launch URL offline,
  visited all three methods, resumed an input and cleared it on End.
  The private preview covers [optional questions and chapters](../scripts/pair-panel-flows.mjs),
  Spouse star tracing, linked positions, a rule reset and annual labels.
- PASS · An open couple session remained on its original module during a
  mobile worker update. Accepting the waiting worker after closing the session
  loaded the new home. A later fresh session resumed a manual lunar year
  on the three-chapter Spouse-only export and cleared the pair on method change.
- PASS · Four offline exports with all chapters, example answers and three
  shortlisted dates each produced 11 A4 pages and 11 EPUB chapters. The
  summary and Spouse sections were pages 3 and 9. The two original dates of
  birth and city were absent from the text. EPUBCheck 5.4.0 returned no
  errors or warnings for all four archives. Four single-person example PDFs
  placed [work, money and life stages](PERSONAL-PATH.md) on page 3.
  The uncertain 1984 lunar example retained an explicit Zi Wei gap.
- NOT RUN · Physical installation, screen reader, external e-reader,
  independent language or method review and GitHub Actions.

## Couple journal 2026-12-27

[R08.16](PAIR-CHARTS.md#optional-views) · Local macOS, Node 24,
synthetic examples only.

- PASS · Local `npm run verify` during development covered the preceding
  424 app tests, 112 browser scenarios and 11 PWA scenarios. The integrated
  `npm run check:app` passed type checking, lint, formatting and 441 tests.
- PASS · `npm run test:private` and `npm run test:mobile` exercised
  [both answers, three life topics, three dates in two months, removal,
  independent date inspection, reader navigation, opt-in and print cleanup](../scripts/pair-panel-flows.mjs).
  The early contents layout intercepted taps in a narrow viewport. The
  revised navigation stays in document flow. A fresh Chrome profile on the
  temporary HTTPS preview accepted the pending update explicitly, restarted
  offline and downloaded the three-chapter book with only needs added.
  Archive inspection confirmed other exercises, dates and raw birth details
  were absent.
- PASS · Chrome at 320 px exported all selected chapters offline from
  the single-chapter view in all four locales. The full example included
  2026-02-17, 2026-02-28 and 2026-03-07, with birth information unchecked.
  Each PDF had nine A4 pages and each EPUB had nine chapters. EPUBCheck
  5.4.0 reported zero errors and warnings for all four books. The
  [archive tests](../app/src/personal/pairEpub.test.ts) also check
  no-cover output, XML parsing, isolation and rejection of interactive
  markup. Reader-specific pagination and support may vary.
- NOT RUN · Physical phone, installed PWA, external e-reader software,
  screen reader, independent language review and GitHub Actions.

## Strengths and friction 2026-12-27

[R08.15](PAIR-CHARTS.md#strengths-and-friction) · local macOS, Node 24,
synthetic records only.

- PASS · Local `npm run verify` during development covered the existing
  419 app tests, 112 browser scenarios and 11 PWA scenarios. The integrated
  `npm run check:app` passed type checking, lint, formatting and 424 tests.
  [Dialogue tests](../app/src/personal/pairDynamics.test.ts) check all 25
  ordered choices in four languages on screen and in print. [Panel tests](../app/src/personal/pairPanels.test.ts)
  include unknown days, manual choices and report opt-in.
- PASS · `npm run test:private` and `npm run test:mobile` covered the sample,
  matching listening responses, reset, private print and offline reopening.
  Desktop Chrome kept the open comparison until the HTTPS update was accepted
  and loaded the new exercise offline. At 320 px the four languages fit without
  horizontal dialog overflow. A4 samples with every section and 2026-02-17
  selected had six pages, the exercise on page three and no raw birth dates
  or times with the private details option off.
- NOT RUN · Physical device, installed app, screen reader, independent language
  review or GitHub Actions.

## Conversation journal and ten-year comparison 2026-12-27

R08.14 · [Everyday prompts and ten lunar years](PAIR-CHARTS.md#everyday-prompts-and-ten-lunar-years).
Local macOS and Node 24, synthetic births only.

- PASS · Local `npm run verify` covered the baseline 394 app tests,
  112 browser scenarios and 11 PWA scenarios during development.
  A separate `npm run check:app` on the integrated revision passed
  419 tests in 52 suites, type checking, lint and formatting.
- PASS · `npm run test:private`, `npm run test:charts` and
  `npm run test:mobile`. The [shared pair flow](../scripts/pair-panel-flows.mjs)
  checked the four dialogues, cover toggling and exercise placement,
  opening 2030 within 2026–2035, resetting the start, restoring the
  date link, confirming print and removing the temporary copy. The
  separate public examples returned 404 for private WASM.
- PASS · Desktop WebKit 27.2, Firefox 159 and Chrome 159 reopened the
  cached app with the test server stopped. They selected a date, inspected
  2032 and opened the four-language topics and full report preview in dark
  mode at 320 px. Chrome also kept an open couple intact during a pending
  HTTPS preview update, then loaded the new cover offline after acceptance.
- PASS · Offline Chrome A4 exports with all five optional sections and
  the cover had five pages in each language for 2026-02-17. Extracted
  text retained the reference date and 2035 while omitting both birth
  dates and times. Chinese variants checked explicit inclusion and one
  unknown hour. The separate mobile flow produced 2027–2036 for 2027-03-01.
  These sample page counts are specific to the print settings and content.
- NOT RUN · Physical phone, installed PWA, screen reader, independent
  cultural and translation review, and GitHub Actions.

## Paired dashboard and plain-language reports 2026-12-27

R08.13 · [date and dashboard](PAIR-CHARTS.md#shared-date-and-dashboard) and
[Chinese report](CHART-REPORT.md#reading-the-chinese-reports). Local macOS,
Node 24. All birth details used in these checks were synthetic.

- PASS on rerun · Local `npm run verify` reached 111 of 112 browser passes.
  The Tamil development visibility test timed out under load. The same test
  passed in 14 seconds with `playwright test --last-failed` and its original
  timeout. The remaining `npm run test:pwa` step passed all 11 scenarios
  including a deferred and then accepted N to N+1 update. A subsequent
  `npm run check:app` passed 394 tests in 49 suites after two calendar
  test timeouts and a fixture update requiring no referrer on the sample
  engine request. No timing limits were changed.
- PASS · `npm run test:private`, `npm run test:charts` and
  `npm run test:mobile`. The shared [pair flow](../scripts/pair-panel-flows.mjs)
  covers five radar axes, both stem sources, the plain-language opening and
  its named evidence, annual browsing, February 16 and 17 of 2026 (lunar
  years 2025 and 2026), manual override, restoring the link and clearing.
  The annual excerpt alone omitted the civil comparison date. The public
  example route returned 404 for private WASM.
- PASS · After closing a disposable loopback server and reopening the
  cached page, desktop WebKit 27.2, Firefox 159 and Chrome 159 calculated
  the pair, inspected hidden stems, selected leap day 2028, followed a
  2026 date to the two annual Spouse placements and showed four languages
  in a dark 320 px viewport. Firefox repeated the run after one wait
  expired during calculation. WebKit initially failed to fetch WASM from
  the dedicated worker. The same closed-server flow passed after adding the
  [scoped recovery](../app/src/personal/chartAsset.ts).
- PASS · A Chrome profile on the dedicated HTTPS preview kept the open pair
  while the new worker waited, activated only after explicit confirmation,
  and reopened offline into an empty pairing with the new report available.
- PASS · Chrome A4 samples in all four languages showed two pages per pair
  with 2026-02-17 selected. Extracted text retained the selected date and
  omitted birth dates and times. The explicit details variant contained
  both. A missing-hour variant explained the unavailable day and kept the
  other chart. The Chinese single-chart print now places the four pillars
  in one row to keep its full notes and eight periods on the first page.
- NOT RUN · Physical device, installed-app and screen reader validation of
  this revision, independent cultural and translation review and GitHub Actions.

## Paired detail views and PDF 2026-12-27

R08.11 and R08.12 · [paired scope](PAIR-CHARTS.md#optional-views).
Local macOS, Node 24, synthetic examples only.

- PASS · Local `npm run verify` covered 367 app tests, 112 development
  and production browser cases and 11 PWA scenarios, including the
  upgrade from `test-1798304382562-N` to `test-1798304382562-N1`.
  The final `npm run check:app` rerun included three more panel tests
  for a total of 370 passing tests across 47 suites.
- PASS · `npm run test:private` and `npm run test:mobile` ran the
  [same offline flow](../scripts/pair-panel-flows.mjs) in desktop Chrome.
  The test checks both portraits, element and spouse evidence, both
  primary palaces and all twelve choices, four linked branches, a
  leap-rule change, sixteen decade entries, year/month/day values and
  the change from 2027-02-28 to 2027-03-01. The enclosing flow checks
  one unknown birth time, no sequence for that person and an empty
  comparison date after replacing a record. Selected axe checks passed.
  The separate example preview passed `npm run test:charts` and its
  private WASM URL returned 404.
- PASS · [Panel tests](../app/src/personal/pairPanels.test.ts) cover
  civil-time requests, stale replies, cancellation, retry after a partial
  failure, print confirmation, copy disposal and resetting birth details.
- PASS · Chrome generated the offline paired PDF on the mobile preview.
  Checked the two A4 pages and extracted text for example labels, both
  chart methods, the comparison date and omission of the original dates
  and times. Separate offline loopback runs produced two pages each for
  English, Simplified Chinese, Malay and Tamil with 2026-02-17 selected.
  Another run with the details option on showed both dates and times.
  A missing-hour example kept the unresolved day and the other Zi Wei chart.
- PASS · In a clean Chrome profile at the HTTPS preview, entered the sample,
  calculated both charts, selected a date and prepared the print copy.
  A second process in a different time zone restarted offline with a blank
  comparison and repeated the steps. Observed HTTP requests were same-origin
  GETs without query, payload or sample dates. No profile database was
  created. The checked dates and times were absent from local and session
  storage. The disposable browser profile was removed.
- PASS · Playwright WebKit 27.2 and Firefox 159.0 desktop engines with
  Pacific/Honolulu time verified all twelve palace choices, four languages
  at 320 px in the dark theme, the distinct clash and harm links for
  2026-02-17, stepping a year from 2028-02-29 to 2029-02-28 and clearing.
- NOT RUN · New views on physical phones, installed-app testing, actual
  printer, screen readers, independent method or language review, hosted
  CI and production release.

## Paired charts, pillar links, palace overlays and element figure 2026-12-27

R08.3–R08.7 and R08.11 · synthetic data only. The [comparison scope](PAIR-CHARTS.md)
and [shared rule tables](BAZI-RELATIONS.md) document the supported links.

- PASS · Local `npm run verify` covered 43 suites with 353 tests, 112
  development and production browser cases and 11 PWA scenarios including
  `test-1798303355892-N` to `test-1798303355892-N1`. Reran the application
  checks and all three chart scenarios after refining the print stylesheet
  and shared input type. The extra comparison tests cover transposition,
  conflicting links, no listed match, unknown time and joint trios.
- PASS · `npm run test:private`, `npm run test:charts` and the
  [HTTPS mobile scenario](../scripts/test-mobile-charts.mjs) in desktop Chrome.
  The [offline checks](../scripts/chart-extension-flows.mjs) cover loading two
  encrypted profiles in separate unlocks, opening `/#pair`, selecting a mixed
  cell, swapping, clearing, changing tabs, missing day and hour, manual
  Gregorian and lunar leap-month entry, and enabling solar time on one side.
  Verified the relation groups, five-element selection, twelve rows in the
  three-layer comparison and a flight continuation and return. Screen checks
  cover both themes, four locales, narrow and desktop widths and selected axe rules.
- PASS · In a separate manual automation run, Playwright WebKit 27.2 and
  Firefox 159.0 on macOS with the device zone set to Pacific/Honolulu
  produced the expected two day pillars from the civil and leap-month dates.
  Verified one solar adjustment, four locales at 320 px, keyboard cell and
  tab activation, and an empty pair after returning.
- PASS · In a fresh Chrome profile at the HTTPS preview, compare and edit a
  synthetic pair without opening the vault. Quit the browser and start a fresh
  process offline with the same profile and a different device zone. The
  comparison opened empty and recalculated successfully. No vault database
  appeared. The test dates and times were absent from local and session
  storage. Observed page requests were same-origin GET requests with no
  query, payload or test dates in the URL. The disposable profile was removed.
- PASS · A waiting worker preserved the active synthetic comparison on
  the temporary HTTPS origin. A separate two-build loopback run accepted
  the update through the calendar banner, loaded the new assets, reopened
  a blank comparison offline and recalculated all 16 cells.
- PASS · The single-person A4 Chinese fixture originally spilled the eight
  decades onto a separate page after adding relation notes. The final
  Chrome PDF retains the notes, eight decades and Zi Wei content in two pages.
  Other fonts, print settings and content may change pagination.
- NOT RUN · Physical device or installed-app testing of the new pairing,
  screen readers, independent traditional-method or translation review,
  physical printing, hosted CI or production release.

## Seasonal comparison, flight paths and visual refinement 2026-12-27

R08.3–R08.7 · synthetic inputs only. The [seasonal convention](BAZI-STRENGTH.md)
and [flight convention](ZIWEI-DEPTH.md) describe evidence and unresolved cases.

- PASS · Local `npm run verify` on macOS and Chrome covered 334 app tests,
  112 development and production cases and 11 ordinary PWA scenarios. The
  update pair was `test-1798301954967-N` and `test-1798301954967-N1`.
  Reran `npm run check:app`, `npm run test:charts` and `npm run test:private`
  after the print and landscape changes.
- PASS · The [mobile test](../scripts/test-mobile-charts.mjs) ran through
  the temporary HTTPS preview. The [offline flow](../scripts/chart-extension-flows.mjs)
  verified the five rows, comparison between steps four and eight, direction
  reset, flight path identity across endpoints, the opposite branch and
  self filter. The 912 × 268 layout exposes the form heading on opening.
  Reviewed two A4 pages in the Chinese PDF fixture with notes and cycles.
- PASS · On a physical Samsung SM-A426B running Android 12, used Chrome
  automation in a dedicated preview tab at 384 × 769 CSS pixels. Checked the
  offline readiness indicator, 201 Gregorian years, five seasonal states,
  eight steps, a selected comparison, all twelve palaces, switching endpoints
  without changing the path, the opposite target, the self filter and the
  2023 leap-month conversion. The calendar fit after ending the session.
  The phone initially reported DNS failure while locked. The URL loaded once
  the device was awake. No real birth details or profiles were used.
- PASS · Inspected Chrome on a physical Sony SOG02 running Android 12 in
  landscape. The initial setup rows pushed the form title below the browser
  controls. After closing the previous preview and reopening the updated
  build, the offline indicator, install action, mode switch and profile
  button shared a row. The form heading and privacy notice were visible.
- NOT RUN · Installed-app relaunch or airplane mode on a physical phone,
  iOS, physical printing, screen readers, independent school or language
  review, hosted CI or production release.

## Extended chart previews 2026-12-26

R08.1–R08.10 · macOS, Node 24 and installed desktop Chrome. Synthetic inputs only.
Earlier runs below document earlier ranges and storage boundaries.

- PASS · Local `npm run verify` completed with 327 app tests, 112 development
  and production browser cases and 11 PWA scenarios including the controlled
  update from `test-1798298732897-N` to `test-1798298732897-N1`. Two earlier
  runs encountered five-second unit test timeouts under high concurrent load.
  The full rerun passed with unchanged limits and key derivation settings.
- PASS · [Rust and private ABI 2](CHART-RANGE.md) tests cover 73,414 Gregorian
  dates, including 72,909 stable round trips and 505 uncertain dates, 31 clock
  changes and all 4,824 reference terms. The public and example ABIs are unchanged.
- PASS · The [shared offline scenario](../scripts/chart-extension-flows.mjs)
  ran on loopback and the temporary mobile HTTPS origin. It checked historical
  offsets, range endpoints, a gap and a fold, leap month 2 day 15 of 2023,
  two explicit encrypted saves, offline reopening, wrong passphrase rejection,
  both restored records, cancellation and deletion, year/month/day steps and
  links back to a pillar or palace. The [example test](../scripts/test-personal-charts.mjs)
  checked offline time navigation in its separate 2026–2028 window.
- PASS · In a fresh regular Chrome profile, save a synthetic Singapore record
  for 1900-01-01, leave an unsaved 2100 edit, quit, then restart offline in a
  different device zone. The draft was empty and the vault closed. Unlocking
  and loading restored +06:55:25, the pillars and twelve palaces after explicit
  calculation. The test record and disposable browser profile were removed.
- PASS · The [mobile test](../scripts/test-mobile-charts.mjs) checked offline
  startup, both themes, four languages, 320–1440 px viewports, selected axe
  rules and a two-page A4 PDF. Chrome returned zero installability errors in
  a clean profile. Checked calendar screens and measured date icon alignment
  at 320, 390 and 640 px. The example host returned 404 for private WASM.
- PASS · Two local loopback builds on one temporary origin. While a private
  chart was open, the next service worker reached waiting and the old result
  remained visible. End the session and close Almanac before accepting the
  update. Offline, the form started empty and the saved profile could be
  unlocked, calculated again and deleted. This tested a build change within
  private ABI 2, with the same profile schema.
- PASS · In a separate disposable context, a simulated IndexedDB denial for
  the vault displayed an error without a passphrase form. The final minute
  of 2100 in East Malaysia still produced both charts and a bounded timeline.
- NOT RUN · Installed phone, physical printer, screen reader, independent
  method or translation review, mobile-origin upgrade and hosted CI.

## Mobile charts and reports 2026-12-26

R08 · [Mobile preview](MOBILE-CHARTS.md). Synthetic inputs in installed desktop
Chrome on macOS, including phone emulation and an America/New_York device zone.

- PASS · `npm run verify` ran 311 app tests, 112 development and production
  browser cases and 11 ordinary PWA scenarios including controlled N-to-N+1.
  After adding a mobile origin test, `npm run check:app` passed 312 tests.
  Both `npm run test:charts` and `npm run test:private` passed on the final
  preview styles. Changing leap day to a non-leap year clears the day.
- PASS · [Mobile test](../scripts/test-mobile-charts.mjs) through the temporary
  HTTPS origin. Checked the standalone manifest, cached resources, offline launch,
  four languages, both themes, 320–1440 px samples, Gregorian date entry,
  BaZi details, four palace relationships, flying transformations, report
  settings, confirmation, print cleanup, reset, request boundaries and selected
  axe checks. Reviewed screen captures and the two-page Chinese A4 output.
  Chrome reported no installability errors in a clean regular test profile.
- PASS · [Design checks](../scripts/check-chart-design.mjs) cover both themes,
  24 contrast pairs and shared control ownership. The example origin has no
  private worker or form. Its private WASM path returned 404.

NOT RUN · Physical phone installation, OS printer selection, screen reader,
private-session update across versions, independent cultural or translation
review and hosted CI. Browser PDF generation used controlled print emulation.

## Private input and optional layers 2026-12-26

R08.1–R08.8 research evidence. macOS, Node 24.21.0, installed Chrome,
synthetic records only. Run the commands in [Development](DEVELOPMENT.md).

- PASS · `cargo fmt --all -- --check`, Clippy across all targets and features,
  `cargo test --release --all-features` (111 tests) and
  `cargo test --release --all-features -p calendar-wasm --examples` (2 tests).
  See [private clock](PRIVATE-CLOCK.md), [Da Yun](DAYUN.md) and
  [Zi Wei layers](ZIWEI-LAYERS.md) for method-specific checks and limitations.
- PASS · `npm run test:private` ran the [loopback scenario](../scripts/test-private-charts.mjs).
  Blank form, range rejection, required minute, review before calculation,
  Singapore 2024-02-10 00:30 to apparent 2024-02-09 23:11, boundary
  suppression, unknown time, and an unresolved lunar date in East Malaysia.
  Checked eight forward decades and the reverse start, opt-in Ten Gods,
  four transformations and the 2039 annual and decade positions. Tested
  form widths at 320 px and layer controls at 390 px across four locales.
  Selected axe checks passed on the form and both charts, including dark Zi Wei.
- PASS · Editing, switching to examples, End, Escape, offline reopening and
  reload were exercised. Both charts calculated offline after installation.
  The [browser harness](../scripts/chart-browser.mjs) checked observed request
  origins, methods, selected birth markers and URLs. Compared web storage,
  cache URLs and IndexedDB calendar state excluding the public packs. No chart
  writes observed. This does not inspect browser internals or prove secure erasure.
- PASS · `npm run test:charts` includes offline layer and decade checks. A
  separate 390 px Chrome visit through the requested temporary tunnel verified
  both charts, eight decades, optional reading, twelve palaces and the overlays.
  No birth form was present. The example module exposed only fixture functions
  and memory. The private WASM URL returned HTTP 404.
- PASS · Local `npm run verify` covered 297 tests, 112 calendar browser cases
  and 11 PWA scenarios. A subsequent concurrent app check hit the existing
  five-second moon-day test timeout. Repeating `npm run check:app` separately
  passed 297/297 without changing the timeout. Rebuilding the final ordinary
  calendar with the same build ID produced byte-identical output. The ordinary
  pack and chart-exclusion check passed.

NOT RUN · Physical installation, screen reader, update with live private input,
independent method, locality, rights and translation review, hosted CI.
No approval for production chart distribution or predictive claims.

## Local chart preview 2026-12-26

R08 synthetic scope only. On macOS, Node 24.21.0 and installed Chrome,
`npm run test:charts` built the isolated ABI 1 and ran the
[preview checks](../scripts/test-personal-charts.mjs). The standard calendar
uses ABI 5. For commands see [Development](DEVELOPMENT.md).

- PASS · Six labels match their Rust dates, minutes and regions. The runtime
  tests decoded 36 method, fixture and policy combinations. Both charts use
  the real WASM in the browser. Explicit calculation, unknown hour, three
  late Zi alternatives, leap handling, uncertain lunar month and Li Chun were
  exercised. Rust release tests with the research feature passed 107/107.
- PASS · Four locales at 320, 390, 768 and 1440 px. No horizontal overflow
  in the tested chart controls and panels. Also checked 200% root font size
  at 390 px, light and dark themes, grid and list, manual tab activation,
  preserved selection, Escape and focus return. Selected WCAG A and AA axe
  checks passed on review and result screens. Inspected actual browser captures.
- PASS · After service worker installation the preview reopened offline and
  calculated both charts. The illustration decoded offline. Cancellation closed
  the worker. Missing WASM, incompatible ABI, retry and missing preview script
  were exercised separately. The calendar remained available.
- PASS · An additional tab started with the initial example. Checked request
  destinations, methods and date markers. Compared web storage, cache URLs and
  calendar IndexedDB state excluding the two public packs before and after
  calculation and close. No changes observed. This check only covers fixed examples.
- PASS · Local `npm run verify` passed with 283 app tests, 112 browser
  cases and 11 ordinary calendar PWA scenarios. TypeScript, ESLint, Prettier and
  app tests also passed on the final preview changes. A final ordinary
  build with the same build ID matched the calendar build used in browser
  regression byte for byte. The ordinary output check excludes preview assets.

NOT RUN · Installation on a physical device, screen reader, an update during
an active example session, independent language and practitioner review,
hosted CI. This initial test covered the fixed examples only.

## Native personal chart research 2026-12-26

Local macOS, synthetic inputs, [R08 native subset](PERSONAL-CHARTS-ARCHITECTURE.md#native-subset-implemented-for-synthetic-research).
Use the [development commands](DEVELOPMENT.md) to reproduce the Rust checks.

- PASS · Rust formatting and Clippy with warnings denied. Release tests passed
  80/80 by default and 107/107 with `personal-research`. The 21 integration
  tests for the feature passed under both Asia/Kuala_Lumpur and America/Los_Angeles.
  The example produced identical output in both host zones. The [shared input
  test](../crates/calendar-core/tests/personal_time.rs) checks that a disputed lunar
  month leaves the solar pillars intact and a Li Chun boundary leaves Zi Wei intact.
- R08.2 · All 16,071 civil dates in 1982–2025 were checked. The 15,834 dates
  returned by the [lunar resolver](../crates/calendar-core/tests/personal_lunar.rs)
  matched reconstruction from [USNO new moons](../tests/fixtures/moon-phases-usno-1900-2100.csv)
  and [JPL principal terms](../tests/fixtures/solar-terms-jpl-1900-2100.csv) under
  the same UTC+08 day rules. The other 237 dates remain uncertain under the
  three-minute moon and twenty-minute solar margins. Zi Wei stops on these dates.
  All 1,096 dates in the 2023–2025 HKO fixture matched.
- An additional comparison with Node 24.21.0, ICU 78.3, Chinese calendar in
  Asia/Singapore found 60 differences among the 15,834 resolved dates, limited
  to January 17–February 15, 1999 and August 17–September 15, 2012.
  The [1999 HKO table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/1999e.pdf)
  and [2012 HKO table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2012e.pdf)
  support the Rust month starts. USNO places conjunctions at 23:46 and 23:54
  local time respectively. Both dates are now explicit regression cases.
- R08.3 · [Pillar tests](../crates/calendar-core/tests/personal_bazi.rs) cover
  528 jie, 528 principal terms, all 60 cycle days across the twelve hours,
  100 visible stem pairs, unknown time and three late Zi policies.
- R08.4 · [Zi Wei tests](../crates/calendar-core/tests/personal_ziwei.rs) include
  complete Z1 placements, Z2 leap handling and missing prerequisites. Internal
  checks exercise 144 month/hour pairs and 150 bureau/day combinations. The
  [three transcription gaps](PERSONAL-CHARTS-RESEARCH.md#five-bureau-cross-check)
  still require independent review. Formula checks cannot settle those entries.
- Existing calendar · Rebuilt the default WASM and compared it with the prior
  local build. Exports and ABI 5 matched. The astronomy, day position, lunar,
  Hijri and Saka getters agreed across 73,414 dates in 1900–2100, including
  unavailable values. All 41 daily fields agreed across 1,096 pilot dates in
  date and local-noon instant modes. Both builds rejected historical lunar
  table creation through the public ABI.
- PASS · Local `npm run verify` on Node 24.21.0 and installed Chrome using
  ports 5193 and 4195. All 271 app unit tests, 112 browser cases across dev
  and production preview, and 11 PWA scenarios passed, including offline
  launch, missing data, worker recovery and the user-controlled N+1 update.

NOT RUN · Independent practitioner review, rights clearance, personal browser
session tests, installed-device and screen-reader checks, hosted CI. No release.

## Mobile month fit (2026-12-27)

In Fit mode the mobile month grid reserves room for the selected date and, in stacked
views, the upcoming holiday heading when 62 px rows still fit. Smaller viewports scroll.
The minimum date target height remains 44 px. At 641–960 px wide and up to 500 px high,
the bottom bar uses horizontal icon/label pairs. Bottom inset space is part of the controls.
Check 360 × 740, 390 × 844, 768 × 1024 and 912 × 381 with the viewport-fit browser test.

Before this adjustment, the deployed build was installed as a WebAPK on a Sony SOG02
(Android 12, Chrome 159). With the app target offline and HTTP cache disabled, a reload
retained Christmas Day, lunar month 11 day 17 and the selected date. A second navigation
worked offline. The online probe returned 200 after restoration. The device remained
connected and a fully disconnected OS boot was not tested.

## Shared host, 2026-12-27

With an existing root worker, the first calendar visit showed an update despite identical page
and worker builds. The regression reproduced the banner before the fix. The hook now distinguishes
the calendar script from the broader host controller. All 13 PWA scenarios passed locally after
the fix. Settings also explains that clearing origin storage may affect other tools.

## Standalone calendar candidate 2026-12-27

Local build `v1-986f1f5-300eaae1` uses base `986f1f5` plus the calendar patch.
The last eight characters identify the first eight hex digits of SHA-256 over
`git diff HEAD -- app scripts` before committing. No personal chart code or local school dates
were used. Node 24.21.0, macOS 27.3.1, Chrome 159.0.8154.113.

- Reproduced T32 in Chrome with two tabs and a cache-bypassing reload. The tab had an
  active registration but no controller. Accepting the update left it on N instead of N+1.
  With the fix, `npm run test:pwa` passed all 12 scenarios, including exactly one navigation
  after acceptance while the other tab stayed on N. The first installation still requires no reload.
- Settings now explains browser storage and clearing offline copies in all four languages.
  Verified the notice at 390, 768 and 1440 CSS pixels with no horizontal dialog overflow.
  A warm offline restart at the root path retained Johor, Malay and the privacy notice.
  Chrome reported no manifest or installability errors on the local candidate.
- The manual checks in [Manual verification](MANUAL-VERIFICATION.md) remain open. Chrome
  emulation does not verify an installed phone, screen readers or language accuracy.
  Hosted CI and publication were not run.

## Layout and UX pass 2026-12-25

macOS, installed Chrome, `main` with the layout commits; not published to the live preview. Other work kept
the computer at a load average of 70 to 900, so the groups ran one at a time with `--timeout=300000`, on
ports 5193 and 4195 (`CALENDAR_E2E_DEV_PORT`, `CALENDAR_E2E_PREVIEW_PORT`), not as one `npm run verify`.

- PASS: typecheck, lint, format, documentation check, production build with the pack check, and 56 of 56
  browser cases in the development group.
- Unit tests: 268 of 271 passed in the full run. The other three hit the 5 s limit under load and passed,
  11 of 11 in their three files, with `--testTimeout=180000`.
- The Heritage audit steps (five styles, both themes, 390 and 1440 px) also ran from a script without a
  time limit: no sideways overflow and no axe finding.
- Before and after screenshots viewed at 1440, 1024, 768, 390 and 320 px in the four languages.
- NOT RUN: the production-preview browser group (stopped after 2 of 56 had passed, when the day ended),
  `test:pwa`, real phone, screen reader, hosted CI. Run these before the next publication.

## Tear-off sheet release 2026-12-23

Windows 11, Node 25.2.1, installed Chrome, commit `627f3ad` (`main`, `gh-pages` and live build ID agree).

- PASS: typecheck, lint, format, documentation check, 284 unit tests, 55 of 55 browser cases in each of the
  development and production-preview groups, and all `test:pwa` scenarios. The groups ran one at a time
  because the computer was short of memory, not as one `npm run verify` command.
- A fresh clone has no school dates: typecheck PASS, 261 unit tests PASS and 9 skipped.
- Live site at 390 and 1440 px: build ID, no console or network errors, Tong Sheng and tithi fields ready,
  忌 opens from 9 to 46 names on the phone width, the sheet reloads offline, and the holiday panel shows
  official school links without dates.
- Every file version in the 22 pushed commits was scanned for school dates, keys and private paths before
  the push: none found.
- Phone layouts viewed by eye at 390 and 320 px, wide layouts at 768 and 1440 px.
- NOT RUN: real phone, screen reader, independent almanac, Malay or Tamil review, hosted CI.

## T25 refresh, multi-tab preferences and PWA update races — 2026-12-20

- Preference writes now keep the validated base record plus per-field override entries. `updatePreferences` commits only changed fields in one IndexedDB transaction without a read-before-write; `BroadcastChannel` reloads the merged record in peer tabs. Concurrent-tab tests in `repository.test.ts` prove date, region and locale patches do not overwrite each other; `use-calendar.test.tsx` mounts two hooks and verifies both tabs converge on the merged state.
- Startup `newerPack`/`newerHolidays` checks and manual `refresh()` share a serialized queue. Manual refresh increments the request generation and aborts the background fetch controller; a stale startup download cannot save or regress a newer pack. `use-calendar.test.tsx` aborts an in-flight startup download and verifies the manual pack remains stored.
- `usePwa` uses attempt generations, clears the 15-second timer on every terminal path, invalidates pending `flush()` callbacks after timeout/failure, ignores stale controller events while updating, and bounds the paint wait with a 100 ms fallback. `use-pwa.test.tsx` covers timeout invalidation, timer cleanup before a later update, and the stalled-rAF fallback.
- `cargo fmt --all -- --check`, `cargo test --release` (79 passed, including the 3 C2 tests) and scoped Clippy with warnings denied passed. `npm run wasm:build`: ABI 5, 68,654 bytes, SHA-256 `d63080a4b5b3f760322aaf3d87013e77f690dba9cdc3113630ff73c2f1b5645f`; `node crates/calendar-wasm/bench.mjs` passed 1,096 research/deity records, 73,414 D60 positions and 3,848 fixture rows.
- `npm run check:app`: 21 test files, 170 tests, typecheck, lint and Prettier passed. `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run test:browser`: 96 Chrome tests passed. `npm run test:pwa`: all 11 scenarios passed, including the immediate touch reload, explicit N+1 activation, offline worker facts and failure recovery. `npm run check` passed after documentation updates. The default port 5173 was already occupied by an existing Vite process and was left untouched.
- Hosted CI is NOT RUN (Actions disabled), and the human/device gates below remain NOT RUN.

## T22 computed 2029–2036 lunar pack — 2026-12-20

Owner selected the computed 2029–2036 option after the legacy-table verification below. `cargo run -p calendar-core --example export_lunar -- 2029 2036 data/raw/computed` generated `meeus-2029.csv`–`meeus-2036.csv` (2,922 rows) from the Rust `LunarTable`; hashes are recorded in `data/raw/computed/sources.json` and source kind `meeus-computed` is explicit. The permanent Rust test `committed_computed_rows_2029_2036_match_the_lunar_table` passes all 2,922 rows against `LunarTable` and rejects uncertain rows; `chinese_golden` now has 7 passing tests.

`npm run data:build` ran deterministically twice and produced `lunar-2026-2036-769610192c75`: 4,018 records, 11 sources (HKO `hko-csv` 2026–2028 plus `meeus-computed` 2029–2036), file `chinese-2026-2036.json`, SHA-256 `3302de54b8e47e30be42b18432a1bd9ce0a0d893e0da34de1365202cce860bda`. The holiday pack rebuilt to `holidays-2026-2027-11baac8c11e0`; holiday/observance coverage stays 2026–2027. Legacy saved HKO packs (`hko-2026-2027-...`, `hko-2026-2028-...`) remain valid under the version-based validator. HKO legacy text files remain verification-only and are not packaged.

`npm run check:app` passed 21 files / 171 tests plus typecheck, ESLint and Prettier. Tests cover all 4,018 lookup days, `2037-01-01` unavailable, 2028 leap month 5, computed 2029–2036 boundaries and leap starts (2031-04-22 leap 3, 2033-12-22 leap 11, 2036-07-23 leap 6), old saved pack validation, corrupt computed sources and browser version labels. `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run verify` passed 96 Chrome tests and 11 PWA scenarios after the pack extension; hosted CI and installed-device checks remain NOT RUN.

## T22 HKO legacy verification for 2029–2036 — 2026-12-20

The HKO open-data CSV endpoint for 2029 still returned HTTP 404. Eight official HKO legacy conversion text files were retrieved from `https://www.hko.gov.hk/en/gts/time/calendar/text/files/T{year}e.txt` for 2029–2036 (SHA-256):
`7aaab28de4a750dea991f6308a69e9361e8219827f53dfce225ff5f7f6b77e0a` (2029),
`6235122d90c2934cb6aef2f5702988ec13c03d4fd4459e1b160dc15d49788423` (2030),
`20ae7b108634f677e6283c920fd5106964b8b5fba2aecd16bba07b0b3533f295` (2031),
`6ba28a15663ae9c7f460eaa823ebe134ba195fcb6b7337e619d511df1899b258` (2032),
`f7937894bf740a8b3fa1b348ba718b2cd7d017ae743018a01c138e1c765c4fee` (2033),
`a73bc77280d0dd6cc860cdc9e69cc199877e4b92d4a6f9ecd713a2e15ec43138` (2034),
`8653abef97319f541a403ce39583b4c3585256a250acdc9eb11a6412be0584db` (2035),
`db2d70ab2ef6747467c4df2c63ef3a93c582525dc7f64f99811135441168fa85` (2036).
A temporary Rust test (removed after passing) compared `LunarTable::build(2028, 2037)` (Meeus) with every day in those tables: 2,922 days checked (including 2032 and 2036 leap days), 0 differences, 0 `uncertain` days, leap-month starts 2031-04-22 (3rd), 2033-12-22 (11th) and 2036-07-23 (6th). The HKO conversion index note lists near-midnight moon/term dates from 2021 onward (mostly 2057–2097); none fall in 2029–2036. Raw legacy files were not added to `data/raw/hko/`; reuse terms for legacy HKO text files are not established. At that verification point the app pack/UI were still 2026–2028; the owner decision and computed pack followed in the section above.

## T24 C2 local hour intervals — 2026-12-20

[Source](../crates/calendar-core/src/tong_sheng/hours.rs) · [tests](../crates/calendar-core/tests/hours.rs). `local-hour-branch/v1` defines fixed +08:00 local civil minutes 0–1439 as half-open two-hour intervals: 子 Early `[00:00, 01:00)`, 丑 `[01:00, 03:00)` through 亥 `[21:00, 23:00)`, and 子 Late `[23:00, 24:00)`. Both halves of 子 carry a typed `ZiHalf` and belong to their respective civil date; day changes at civil midnight. Three tests cover all 1,440 minutes against an independent table, every boundary ±1 minute, 23:00/23:59/00:00/00:59 and invalid minutes. Hour stems, 吉时 verdicts, source review, transport and UI are NOT RUN/NOT IMPLEMENTED; hourly verdicts remain sourced separately.

## T24 A5 daily deity transport — 2026-12-19

- `cargo fmt --all -- --check`, `cargo test -p calendar-wasm` (3 passed), `cargo test -p calendar-core --test deities` (4 passed), clippy for `wasm32-unknown-unknown` with `-D warnings` and `cargo check -p calendar-wasm --target wasm32-unknown-unknown` passed. The WASM unit tests include ABI 5 record width, identity values, independent A1 day facts at an uncertain boundary, invalidation on failure and the unchanged 26-field ABI 4 call.
- `npm run wasm:build`: ABI 5, 68,654 bytes (+1,714 vs ABI 4), SHA-256 `d63080a4b5b3f760322aaf3d87013e77f690dba9cdc3113630ff73c2f1b5645f`. `node crates/calendar-wasm/bench.mjs`: 1,096 A2–A4 and daily-deity records, 73,414 D60 positions and 3,848 lunar fixture rows passed.
- `npm run test:app -- src/wasm`: 34 passed. Real-module tests cover the ABI 4 26-field record, worked A5 dates and instant contrast, the uncertain Li Chun window, corrupt A5 records, ABI 2/3/4/5 negotiation and worker request correlation. A temporary check against the saved ABI 4 module (`daeca9c9f49d92a2eb88bfc04fd23d7151651d6a16f288c9694e2759216598e4`) loaded it as ABI 4, preserved D60, astronomy and 26-field research, and rejected a deity query as `unsupported-capability`; the check was removed after passing.
- `CALENDAR_E2E_DEV_PORT=5183 CALENDAR_E2E_PREVIEW_PORT=4185 npm run verify` passed locally: site check (9 pages, 70 local links), 164 app tests, 96 Chrome cases and 11 PWA checks (`test-1797691354427-N` / `-N1`). Plain `npm run verify` first stopped on the occupied default port 5173 (an existing Vite process started earlier); it was left untouched and the suite reran on alternate ports. Both PWA builds used ABI 5; the built worker returned D60, A2–A4 and A5 results offline before and after an accepted N+1 update, and rejected invalid research or deity requests.
- Cross-ABI service-worker rollback, mixed old-tab assets, installed devices, screen readers and local cultural review remain NOT RUN. A5 is internal research only: no advice, hourly result, UI enablement, publication or hosted CI.

## T24 native checkpoint

**2026-12-19 · through C1.** The final targeted run passed **51 Rust tests**: 9 `calendar-core` unit tests filtered to `tong_sheng`, 40 integration tests across `mansions`, `tong_sheng`, `solar_pillars`, `officers`, `deities`, `markers`, `marriage` and `activities`, and 2 `calendar-wasm` unit tests. The C1 reference walk and B3 comparison each covered all 1,096 pilot dates. `cargo fmt --all -- --check`, scoped Clippy with warnings denied, `cargo check -p calendar-wasm --target wasm32-unknown-unknown` and `npm run check` passed.

This is not a workspace release run. The earlier ABI 4 transport results below predate B1–B3 and C1; do not add the counts or treat them as browser coverage of native-only fields. Full `npm run verify` after those changes, hosted CI, installed-device tests, screen readers and independent local review: **NOT RUN**. See the [handoff](TONG-SHENG-ENGINE-PLAN.md#engineering-handoff) for remaining gates.

## Holiday validation and astronomy recovery — 2026-12-19

- Commit `6529da1` hardened observed-holiday scope and coverage-source validation in
  [holidays.ts](../app/src/domain/holidays.ts), added the MY coverage build guard in
  [my-holidays.mjs](../scripts/my-holidays.mjs), updated the R07 comment in
  [astro.rs](../crates/calendar-core/src/astro.rs) and added bounded transient initialization retry in
  [use-astro.ts](../app/src/wasm/use-astro.ts). Targeted tests cover invalid observed widening, mismatched
  coverage country/year, sparse MY coverage and retry exhaustion/reconnect.
- Validation in the shared working tree: `npm run check:app` PASS (19 files, 164 tests; typecheck, lint
  and Prettier); `npm run data:build` run twice with identical hashes; `my-holidays.test.ts` PASS;
  `npm run test:pwa` PASS all 11 scenarios (`test-1797690973448-N` / `-N1`).
- Browser evidence: `CALENDAR_E2E_DEV_PORT=15173 CALENDAR_E2E_PREVIEW_PORT=14175 npm run test:browser`
  passed 94 of 96 cases. Two `production-preview` cases hit a Playwright runner protocol error
  (`Test not found in worker process`) rather than an assertion failure; isolated rerun of both passed
  (2/2). A full green browser pass was not obtained during concurrent ABI 5 workspace edits. Hosted CI,
  installed devices and screen readers remain NOT RUN.
- **Uncommitted follow-up:** [calendar.worker.ts](../app/src/workers/calendar.worker.ts) initialization
  recovery and [calendar.worker.test.ts](../app/src/workers/calendar.worker.test.ts) remain in the
  working tree because they depend on the pre-existing worker refactor and concurrent ABI 5 edits in the
  same files. ABI 5 deity stubs added to [use-astro.test.tsx](../app/src/wasm/use-astro.test.tsx) also
  remain for that concurrent work. Do not treat these as committed.
- **Recorded, not fixed:** [T25 in task.md](../task.md) tracks multi-tab preference overwrite, startup
  vs manual pack refresh overlap, PWA update timer/flush races and background-tab rAF stall. See also
  [calendar refresh](../app/src/data/use-calendar.ts) and [PWA update](../app/src/pwa/use-pwa.ts).

## T24 C1 daily mansion pilot

[Native checks](../crates/calendar-core/tests/mansions.rs) cover all 28 identities and classifications, seven 甲子 starts, 420-day recurrence, both year changes, leap day, the leap lunar month, a jie uncertainty window, late Zi, midnight and invalid/out-of-scope requests. A Gregorian count from a [separately derived Sunday anchor](TONG-SHENG-RULE-RESEARCH.md#c1-daily-mansion-hypothesis) checks all 1,096 dates without using the production weekday calculation. This tests the chosen convention, not the Moon's location or agreement with a local almanac.

## T24 B3 monthly activity subset

[Activity tests](../crates/calendar-core/tests/activities.rs) compare all seven linked B2 traces with the separate marriage query across 1,096 dates, distinguish nine mapped IDs from the unavailable home-entry slot and exercise the 24 new conditions. Targeted cases separate ceremonial offerings from prayers, construction from burial and market opening from contract signing. Also cover jie uncertainty, late Zi, date validity, scoped withdrawals and the corrected 地囊 pair. The [activity dictionary](TONG-SHENG-RULE-RESEARCH.md#b3-activity-dictionary-and-evidence) is provisional. Software regression is not a licensed or independently reviewed holdout.

## T24 B2 monthly marriage pilot

[Native tests](../crates/calendar-core/tests/marriage.rs) cover all six grades with and without virtue, the Feb 4/5/17 reversals, month-boundary ambiguity, linked omission versus persistent restriction, blanket and deletion cases, withdrawals, and the 1,096-date interval. [Unit tests](../crates/calendar-core/src/tong_sheng/marriage.rs) isolate one-sided, empty, balanced and unresolved inputs, competing severities and non-cascading links. The [monthly hypothesis](TONG-SHENG-RULE-RESEARCH.md#b2-monthly-marriage-hypothesis) is not an annual publication test or an independent cultural review.

## T24 B1 native marker pilot

[Graph tests](../crates/calendar-core/src/tong_sheng/markers.rs) cover duplicate IDs, cycles, dangling dependencies, reversed declaration order and missing month context. [Candidate tests](../crates/calendar-core/tests/markers.rs) exercise a hit and miss per ID, coincident polarities, a suppressed raw hit, withdrawn dependencies, 23:00 versus midnight, uncertain Li Chun, invalid inputs, both range edges and the 1,096-day pilot including the leap month. These test a [candidate interpretation](TONG-SHENG-RULE-RESEARCH.md#b1-candidate-register), not the grade table or an independently verified wedding decision.

## T24 A2–A4 research transport — 2026-12-19

- `cargo test --release`: 46 workspace tests passed, including the concurrently present native A5 tests. Rust format, Clippy with warnings denied and wasm32 check passed. The [ABI 4 tests](../crates/calendar-wasm/src/facts.rs) check record invalidation, index bounds, malformed inputs and independent A4 facts at an ambiguous Li Chun crossing. A5 was outside ABI 4; the later ABI 5 transport is recorded above.
- `npm run wasm:build`: ABI 4, 66,940 bytes (+5,550 vs ABI 3), SHA-256 `daeca9c9f49d92a2eb88bfc04fd23d7151651d6a16f288c9694e2759216598e4`. `node crates/calendar-wasm/bench.mjs`: 1,096 research records with all 26 slots read, 73,414 D60 positions and 3,848 lunar fixture rows passed. `npm run test:app -- src/wasm`: 27 passed including real-module dates, UT windows, invalid records, legacy negotiation and adapter request correlation.
- Temporary Chrome 159 probe: transpiled adapter plus built worker, service workers disabled. The new worker accepted saved ABI 2 → 3 → 4 → 3 modules with astronomy and lunar month queries, D60 on 3/4 only and research on 4 only. The saved v3 worker rejected v4 with `abi-mismatch`. In batches of 32, compare all 1,096 dates to native `calendar-core` (civil JDN, D60 position, year/month stems and branches, opening and closing month longitudes, officer, opposing branch, animal and sha). Zero differences. Also checked before/at/after Li Chun 2026 and rejection of 2029-01-01. Probe, older binaries and comparison output not committed. Software parity is not a local cultural review.
- Local `npm run verify` passed: 153 app tests, 96 Chrome cases and 11 PWA checks (`test-1797685787418-N` / `-N1`). The built worker returned date, instant and uncertain A2–A4 results offline before and after accepted activation. Both builds used ABI 4, not a cross-ABI service-worker rollback. Hosted CI, installed devices, screen readers and local cultural review were not run.

## T24 A5 native daily deity pilot

[Rotation tests](../crates/calendar-core/tests/deities.rs) cover twelve named positions, both paths, wraparound and the Li Chun disagreement with A3. Walk 1,096 dates from a worked starting point, changing the expected index at the 36 pinned JPL jie dates; check all 144 month/day branch pairs and probe the instant window on both sides and inside. The [A2 unit cases](../crates/calendar-core/src/tong_sheng/pillars.rs) also exercise missing context and a synthetic midnight ambiguity. [Source limits](TONG-SHENG-RULE-RESEARCH.md#candidate-a5-daily-deity-rotation) apply: the ephemeris checks timing, not tradition. No A5 browser or hourly behavior is exposed.

## T24 A4 native clash pilot — 2026-12-19

- `cargo test --release`: 41 workspace tests passed. Rust format, Clippy with warnings denied, Rust docs and wasm32 check passed. [Five integration tests](../crates/calendar-core/tests/clash.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Check six pairs in both directions, each animal and all four day trines, all 60 stem/branch combinations across 1,096 civil dates, year/term/leap boundaries and typed errors. No clock or zone conversion is required by A4.
- Temporary comparison against the locally available [lunar-javascript 1.7.9](YI-JI-SOURCES.md) package: enumerate the Rust pilot days, construct `Solar.fromYmd(year, month, day).getLunar()` for each, compare normalized opposite branch, animal and direction to `getDayChong()`, `getDayChongShengXiao()` and `getDaySha()` respectively. Each field had 0 differences over 1,096 dates. No supplier tables, output files, code or dependencies were added. Software agreement does not validate a historical interpretation or MY/SG practice. See [A4 evidence limits](TONG-SHENG-RULE-RESEARCH.md#candidate-a4-opposition-animal-and-daily-direction).
- `npm run wasm:build` and `node crates/calendar-wasm/bench.mjs` passed. ABI 3 was byte-identical to A3 (61,390 bytes). At this native checkpoint A4 had no exported, UI or advice path.
- Local `npm run verify` passed: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797684749506-N` / `-N1`). These are app regressions, not A4 user-facing tests. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A3 native officer rotation — 2026-12-19

- `cargo test --release`: 36 workspace tests passed. Rust format, Clippy with warnings denied, Rust docs and wasm32 check passed. [Unit checks](../crates/calendar-core/src/tong_sheng/officers.rs) walk all 144 branch pairs, month-only and simultaneous transitions. [A2 error cases](../crates/calendar-core/src/tong_sheng/pillars.rs) verify that missing prior context and an uncertain civil boundary yield no officer.
- [Five integration tests](../crates/calendar-core/tests/officers.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Start from 2026-01-01 (Yi Hai day in a Zi month, Bi) and advance daily except on the 36 [reference jie dates](../tests/fixtures/solar-terms-jpl-1900-2100.csv). All 1,096 dates matched. Check local midnight and 23:59:59, one hour before and after each reference crossing, unavailable results at each reference instant, all twelve names and wrap, Li Chun disagreement and the 2028 leap fifth month. These are derived arithmetic fixtures, not independent almanac or local cultural validation.
- `npm run wasm:build` and `node crates/calendar-wasm/bench.mjs` passed. ABI 3 remained byte-identical to A2 (61,390 bytes). At this native checkpoint A3 had no exported, UI or advice path.
- Local `npm run verify` passed: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797683839960-N` / `-N1`). This is app regression evidence only. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A2 native solar pilot — 2026-12-19

- `cargo test --release`: 30 workspace tests passed. Rust format, Clippy with warnings denied, wasm32 check and `cargo doc -p calendar-core --no-deps` passed. [Five integration tests](../crates/calendar-core/tests/solar_pillars.rs) passed under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. The computation itself always uses +08:00, not historical timezone rules.
- [DE440s fixture](../tests/fixtures/solar-terms-jpl-1900-2100.csv): enumerate 1,096 local dates from 2026-01-01 Yi Si year / Wu Zi month, advancing stem and branch independently at reference jie dates. All matched. All 36 reference crossings fell inside the model's ±20 minute windows. Test one hour before and after, reference and computed instants, earliest and latest edges, and the 36 non-changing principal terms. This checks consistency and timing, not the traditional anchors or MY/SG acceptance.
- Cases include 2026 Lunar New Year after Li Chun, 2028 before it, and the 2028 leap fifth month: June 23 and July 22 do not reset solar months; July 6 advances the month within the leap month. [Two unit tests](../crates/calendar-core/src/tong_sheng/pillars.rs) cover absent prior-year data and a synthetic 00:02 crossing. The initial test expected the wrong ambiguous date; with the date method only the preceding day is disputed, since both possible transitions are effective by the later midnight.
- `npm run wasm:build`: still ABI 3, 61,390 bytes, SHA-256 `8dcf4aa9ee33eaef7a0cc71cb956e2288e2493c305140efb60b077c846770e1e`. Bytes changed, but a temporary Node comparison with the saved A1 binary found identical exports and identical `astro_day`, `ts_day_position`, `lunar_get`, `saka_get` and `hijri_get` replies for all 73,414 dates after `lunar_build(2026, 2029)`. The Node benchmark also passed. A2 was not exported at this native checkpoint.
- `npm run verify` passed locally: 149 app tests, 96 Chrome cases and 11 PWA checks (`test-1797681239021-N` / `-N1`). These cover existing app behavior, not an A2 UI. Hosted CI, installed devices, screen readers and cultural review were not run.

## T24 A1 worker transport — 2026-12-19

- `cargo test --release`: 23 passed. Rust format, Clippy with warnings denied and wasm32 check passed. `npm run wasm:build` produced ABI 3, 61,390 bytes (+776 vs ABI 2), SHA-256 `5f4adf680ec7f8bebc6e5eda74826579e8bd0c9697dc934eb06603e5b2e311d0`. `node crates/calendar-wasm/bench.mjs`: 73,414 D60 positions before lunar initialization and 3,848 lunar rows, zero mismatches. [Real-module tests](../app/src/wasm/engine.test.ts) compare all positions to TypeScript and reject both range neighbours.
- Temporary local Chrome 159 probe (no service worker): new built worker and transpiled adapter with saved P0 v2 → v3 → v2 modules preserved the 2026-02-04 solar term and 2026-02-17 lunar day. Position returned unsupported → 59 → unsupported. Saved old worker rejected v3 with `abi-mismatch`. All 1,096 dates in 2026–2028 matched TypeScript through the new worker. Local startup p50/p95 20.3/43.5 ms (10 workers), warmed 42-day astronomy round trip 0.2/0.5 ms (100 calls). Not device measurements. Old binaries and probe not committed; the permanent v2 unit tests use doubles.
- Local `npm run verify` passed: 149 app tests, 94 Chrome cases and 11 PWA checks (`test-1797678668829-N` / `-N1`). Both builds used ABI 3. [Offline probes](../scripts/test-pwa.mjs) started fresh workers before and after user-approved activation. This is not a cross-ABI service-worker rollback test. Separately, `playwright test app/e2e/heritage.spec.ts -g 'D60 advances'` passed both development and preview with the WASM fetch blocked.
- No hosted CI, installed-device, screen-reader or cultural review. Arithmetic parity is not evidence for advice.

## T24 A1 native D60 — 2026-12-19

- `cargo test --release`: 22 passed across the workspace. [Three A1 tests](../crates/calendar-core/tests/tong_sheng.rs) cover the anchor, wraparound, named checkpoints, malformed date fields, unsupported years and all 73,414 civil dates in 1900–2100, including the 1,096 pilot dates. A separate Gregorian ordinal enumeration checks position, stem and branch. This checks arithmetic, not 73,414 independently sourced observations. Run `cargo test -p calendar-core --test tong_sheng` for A1 alone; parser cases are in the full suite.
- Temporary direct comparison: enumerate the same interval from `CivilDate` in native Rust, emit date and numeric indices, then call the current [TypeScript dayCycle](../app/src/domain/day-cycle.ts) for each date in Node under `Asia/Kuala_Lumpur`, `Asia/Singapore`, `America/Los_Angeles` and `Pacific/Kiritimati`. Compare position and the Chinese name assembled from the two indices. Zero mismatches in all four runs. The comparison harness was not added to the project; no browser or WASM parity claim for A1.
- `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings` and the wasm32 check passed. A separate release build of `calendar-wasm` remained byte-identical to the P0 ABI 2 module (60,614 bytes); the existing Node benchmark checked 3,848 rows with no mismatches. A1 was not exported at this earlier checkpoint. No UI, advice or personal-data path was added.

- `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify`: PASS, 140 unit tests, 94 Chrome journeys and nine offline/update scenarios (`test-1797677240016-N` / `-N1`). The earlier entry-test timeout did not recur; no timeout or application code was changed to address it, so its cause remains open. Hosted CI, installed-device and screen-reader checks NOT RUN.

## Prior Tong Sheng runs

**T24 P0 rerun, 2026-12-19 — full gate FAILED.** See the [engineering baseline](TONG-SHENG-P0.md) for the repeated entry-test timeout, isolated pass, Rust/WASM measurements and bounded browser checks. This was a later run against the uncommitted workspace. It did not reach the full browser or PWA stages; the earlier run below remains historical evidence only.

Earlier 2026-12-19 local Tong Sheng run: `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify` PASS (140 unit tests, 94 Chrome journeys, nine PWA scenarios, builds `test-1797653801265-N` / `-N1`). Hosted CI, installed devices and screen readers NOT RUN.

**Planned R01 extension — NOT RUN:** the [Option D acceptance matrix](TONG-SHENG-ENGINE-PLAN.md#release-matrix-and-handover) and [personal privacy checks](TONG-SHENG-ENGINE-PLAN.md#proposed-interfaces-and-data-lifecycle) are future gates. The D60 results below do not verify advice or personal calculations.

R01 [Tong Sheng](TONG-SHENG.md): `day-cycle.test.ts` covers the full range, three upstream checkpoints, invalid dates, Li Chun, year and leap boundaries. `heritage.spec.ts` checks the disclosure, keyboard visibility preference and reload in a non-Asian device zone. `scripts/test-pwa.mjs` checks offline day names across navigation. Personal inputs, unknown birth time and chart boundaries are proposal-only, NOT RUN.

Production-preview Tong Sheng captures at 2026-02-17, Johor: [English light, desktop sheet](../design/malaysia-calendar-concepts/evidence/tong-sheng-1440.png) and [Simplified Chinese dark, phone viewport](../design/malaysia-calendar-concepts/evidence/tong-sheng-390.png). Automated Chrome, not installed-device or assistive-technology evidence. A one-off comparison of the 60 pinyin pairs against HKO table 2 matched in order ignoring case and tone marks; this does not verify tones.

Status: local domain/storage/browser/PWA checks pass; full release acceptance is partial.
Updated: 2026-12-18.

Hosted CI is not used any more (billing, 2026-12-18); `npm run verify` is the local gate. The latest local results are below. Earlier baselines keep their original counts. NOT RUN: any further GitHub-hosted CI, physical devices, screen readers, independent ms/ta review.

## Viewport-fit month sizing (local working tree)

**PASS:** `CALENDAR_E2E_DEV_PORT=5197 CALENDAR_E2E_PREVIEW_PORT=4197 npm run verify`:
123 unit/integration tests, 82 development/production Chrome cases, nine PWA
scenarios, documentation/build/typecheck/lint/format checks. The first run found
an unavailable ResizeObserver in jsdom, a phone select-name violation, and a
compact phone row regression; these were corrected before the passing run.
Hosted CI and publishing were not run.

[Rendered-size tests](../app/e2e/viewport-fit.spec.ts) cover five/six-row months
in Classic, Heritage (Classic Blue and Kalendar Kuda), Cultural, Compact and
Planner at 1440×900, 1024×768 and 768×800 CSS pixels, plus scroll persistence,
independent side-panel scrolling, phone fallback, keyboard navigation, four
locales and 150% CSS zoom. For Kalendar Kuda, measured weekday-bottom / last
row / usable bottom (CSS px) were: 1440×900 five rows 251/890/900, six rows
251/890/900; 1024×768 five 313/758/768, six 313/758/768; 768×800 five
355/729/739, six 303/729/739. At 390×620, five rows ended at 706 and six
at 751 against the bottom navigation top of 559: scrolling is intentional.
The date target floor remains 44px. Fit uses compact event markers in cells;
full event names remain in accessible date labels and day details. The
scroll-mode desktop pane retains generous rows.

Automated captures (ignored runtime artifacts) include
`test-results/viewport-fit-fit-measures--f3d30-at-desktop-and-tablet-sizes-development/kuda-fit-1440.png`,
`test-results/viewport-fit-larger-scroll-13a79-panels-scroll-independently-development/kuda-scroll-1440.png`,
and `test-results/viewport-fit-zoom-and-four-2da63-gets-and-scrolling-fallback-development/kuda-zoom-1024.png`.
This is automated Chrome evidence only; physical installed devices, native
browser zoom controls, screen readers and independent translation review are
**NOT RUN**. Extremely short or enlarged layouts scroll rather than guarantee a
single-screen month.

## Malaysia Heritage calendars

**PASS** (2026-12-18, working tree on `a6c79e981109`, macOS arm64, Node 24.21.0,
Chrome 159.0.8154.110): `npm run build` then `npm run verify` with isolated
Playwright ports 5194/5195. The gate passed the documentation check,
123 unit/integration tests, 72 development/production Chrome cases, and nine
PWA scenarios. Packs: `hko-2026-2028-9ca4e404fa31` and
`holidays-2026-2027-53246b1ba5ee`. Worker builds:
`test-1797603786580-N` and `test-1797603786580-N1`.

The [heritage browser journeys](../app/e2e/heritage.spec.ts) exercise civil-day
navigation, leap and year boundaries, out-of-range data, the Johor/Singapore
holiday distinction, source links, week start, keyboard selection, and storage
across reload. They use desktop Chrome at 320, 390, 768 and 1440 CSS pixels,
four locales, both themes, reduced motion, and a 200% root font-size reflow
check. The [layout suite](../app/e2e/layouts.spec.ts) runs axe for all five
Heritage styles at phone and desktop sizes in both themes. See the
[concept and capture guide](../design/malaysia-calendar-concepts/README.md).

The [local PWA test](../scripts/test-pwa.mjs) reloads both layouts offline at
`/calendar/` with cached packs, verifies persisted date and week-start, and
checks that the red tear-off survives a real, explicitly accepted N-to-N+1
worker update. This is automated browser evidence, not an installed-device,
physical text-size, screen-reader or independent language review. Those checks
remain **NOT RUN**. Hosted CI was not run and nothing was published.

## Calendar-first refinement (local, 2026-12-17)

The subsequent refinement uses the current workspace, not the original two-panel
layout, as its baseline. See `design/calendar-first/README.md` for the AC-01 to
AC-14 evidence, measurement protocol and limitations. Run `npm run wasm:build`
before the UI checks. The added `calendar-first.spec.ts` exercises the eight
requested viewport pairs from 360×800 to 1920×1080, both themes, four languages,
combined date states, drawer and sheet return focus, sources, layers and boundaries.
R01 visibility regression: [calendar-visibility.spec.ts](../app/e2e/calendar-visibility.spec.ts) exercises both defaults, each calendar alone and both hidden in all four locales. It checks saved settings after reload, Red tear-off details and disclosures, Kalendar Kuda’s key, and visible and accessible date labels when switching grids.

Use `npm run test:browser` with its default ports free. The local run used the
same tests against ports 5192/5193 to leave an existing server undisturbed.
The workspace remains a local preview; physical installations, screen readers
and independent language review are not covered by this verification.

## Calendar workspace verification (earlier local baseline, 2026-12-17)

Chrome 159, Node 24.21.0, working tree based on `b2c4e86`. Local artifacts are in
`design/workspace/` (before/after, light/dark, planner, sheet, regression log and
PWA evidence). These are engineering checks, not release or device approval.

- `npm run wasm:build` and `cargo test --workspace`: built the worker module; 19 Rust tests passed.
- `npm run check:app`: TypeScript, ESLint and 109 tests passed, including the weekend/leave logic.
- `npm run test:browser`: 32 Chrome cases passed across development and production preview. The workspace suite checks 320/375/390/430/768/1024/1280/1440/1920px screenshots, seven-column alignment, 44px date targets, reflow, theme contrast, comparison, layers, week/year navigation, collapse controls, touch swipes and sheet interaction. Existing fixtures cover keyboard, languages, sources, stale data, time zones and calculation boundaries.
- `npm run test:pwa`: eight local scenarios passed, including a rapid theme/date change followed by an immediate offline reload, cached astronomy and leave planning, unavailable packs, user-controlled upgrades, recovery and multi-tab behavior.
- NOT RUN: installed phones/tablets, physical low-power Android performance, screen readers or independent language review. Automated axe checks are not certification.

## Windows checkout and built-pack integrity

On Windows (Node 25.2.1, Chrome 159.0.8154.13, working tree based on `11a4918`),
`core.autocrlf=true` previously changed the shipped JSON bytes without changing
their parsed data. The new build check rejected that checkout. With the scoped
LF rules, isolated checkouts using both `core.autocrlf=true` and `false` produced
the committed manifest and pack hashes before and after `npm run data:build`.
A valid production build passed; changing or deleting only a built holiday pack
failed the check with the source pack intact.

Regression: 90 unit/integration tests and 20 Chrome browser cases passed. The
`test-1795513386055-N`/`-N1` PWA run passed warm offline data access, region
switching and explicit updates at `/calendar/`. No installed-device or live
Pages test was run for this fix.

## Local implementation verification

Environment: Windows, Node 25.2.1, npm 11.6.2, Chrome 157.0.8103.51 via
Playwright 1.65.0; working tree based on `2666491`. Four locales: en, zh-Hans,
ms, ta. This evidence supersedes the foundation-only scope below, not its history.

GitHub Actions run 43170966759 failed `npm ci` on Linux with Node 24.22.2 and
npm 11.19.1 because the lockfile omitted two optional `@emnapi` entries. The same
failure was reproduced on WSL Ubuntu with those exact versions. Regenerating the
lockfile in a clean Linux directory added the missing entries; a clean `npm ci`,
documentation build and documentation check then passed in that environment.

| Check | Result and evidence | Limit |
| --- | --- | --- |
| Types/lint/unit/integration | PASS, `npm run check:app`: 90 tests in 8 files | Includes arithmetic Hijri, MY source/scope/correction fixtures and cultural/official separation |
| HKO fidelity | PASS, all 730 dates plus 10 separately rendered PDF fixtures, leap representation and invalid-source rejection | Table fidelity, not independent astronomical proof |
| HKO 2028 extension (2026-12-17) | PASS, `npm run check:app` (90 + new tests), 20 Chrome journeys, `npm run test:pwa` (7 scenarios); 1096-day pack; a saved 2026-2027 pack still validates. NOT RUN: PDF cross-check of 2028, upgrade from a real stored 2026-2027 pack in a browser, installed devices | 2028 lunar dates only; no 2028 holiday or observance coverage |
| Stored-pack upgrade (2026-12-17) | PASS in desktop Chrome, development and production preview: a 2026-2027 pack from the previous release (fixture `tests/fixtures/chinese-pack-2026-2027.json`, taken from git history) is seeded into IndexedDB, still answers 2027, reports 2028 unavailable, then `Download / refresh data` upgrades it to 2026-2028, keeps the old pack as the validated recovery copy and survives reload. NOT RUN: a real older installed build with its own service worker, or an installed device | Automated browser evidence only |
| Experimental WASM engine (2026-12-17) | PASS: cargo tests, Rust vs TypeScript on all 73,414 Saka/Hijri days, real-module vitest, Chrome worker round trip P95 1.0 ms, Android001 Node CPU proxy (spot checks PASS, WASM 42-day batch P95 0.064 ms), Android001 Chrome 159 worker round trip P95 3.3 ms with correct lunar/Saka/leap checks (online, temporary tunnel). NOT RUN: installed PWA or offline worker on the phone, Safari/iPhone, offline worker flow | Not used by the UI; TypeScript is the shipped implementation |
| Saka | PASS, 20 reference dates and every day of six selected common/leap/century years compared with ICU | Named national calendar only |
| Arithmetic Hijri | PASS, six independent USNO references and every day of 2000-2030 against ICU; estimated date and SG holiday remain independent | Calculated civil estimate, not a local religious determination |
| Holiday integrity | PASS, 17 jurisdictions; 26 SG official, four SG cultural and 117 MY records; 12 BKPP date/state-column fixtures, real Kedah withdrawal, explicit extra/observed dates, ten total observed links, incomplete/unknown/verified-empty and provisional/disputed states | MY annual snapshots and selected amendments only; remaining source gaps are not complete coverage |
| Storage | PASS, fake IndexedDB transaction abort/recovery/newer-schema rejection; MY import promotion and rollback preserve prior coverage, Chinese data and preferences; real browser persistence, storage denial and eviction | Storage is browser-managed and can be evicted |
| Browser journeys | PASS, 20 dev/production Chrome cases: four locales, three widths, keyboard, 320px reflow, reduced motion, dialog focus, failed validation, stale verification, rapid region switches, reload, three device timezones, Hijri/holiday disagreement, MY correction and region/year source filtering | Desktop automation, not real mobile installation |
| Automated accessibility | PASS, axe WCAG A/AA rule tags on main/settings; keyboard focus and selection | No screen-reader or complete WCAG conformance claim |
| Actual N-to-N+1 lifecycle | PASS, `npm run test:pwa`, builds `test-1794465784763-N` / `-N1`; `/calendar/` base | Local host only |
| Offline/recovery | PASS, warm shell+Chinese+SG+MY packs, corrected Kedah birthday and incomplete notice after offline restart, missing pack after eviction, cold visit fails honestly, explicit defer/update, per-tab reload, worker fetch failure/retry, foreign cache preserved | Actual devices NOT RUN |
| Production dependencies | PASS, `npm audit --omit=dev`: zero findings | Full audit: zero findings on 2026-12-18; see DEVELOPMENT |
| Clean install and reproducibility | PASS, `npm ci --engine-strict`; fixed-build-ID app builds have identical SHA-256 for all 14 output files; data rebuild preserves manifest identity | Same verified local toolchain, not cross-OS reproducibility |
| Human language review, screen reader, installed Android/iPhone/iPad, live application | NOT RUN | Required remaining gates |

Runtime captures are in ignored `test-results/foundation-*/calendar-*.png`.
`test-results/pwa/evidence.json` records exact two-build identities and Chrome
version; `offline-subpath.png` records the warm offline UI. Re-running Playwright
replaces these local artifacts; keep required release evidence separately.

An initial region-switch test used an exact HTML-label locator that included
option text. The accessible combobox name was verified in the browser snapshot;
switching to its role/name locator resolved both failures. The complete 16-case
suite then passed. The later 18-case suite found a narrow-screen source-link target
too close to its adjacent disclosure control. Targets were enlarged to 44px and
all 18 cases, including axe, then passed. An initial Workbox glob combination missed shell entries;
the fixed dependency combination generates populated precaches and passes real
offline relaunch. These failures were investigated, not waived as pre-existing.

The MY extension initially found two test-fixture mistakes: Israk/Mikraj was
mistyped as January 16 instead of January 17 (confirmed against the rendered
BKPP 2026 table), and an assertion assumed an irrelevant order for two coincident
holidays. The data was already correct. A parallel run under concurrent browser
build load exceeded the unchanged five-second limit in two existing tests.
Limiting Vitest to two workers resolved contention; the complete 90-test command
then passed in 4.14 seconds without relaxing assertions or timeouts. All 20 browser
cases passed. The production Kedah correction screenshot was visually inspected;
its source links and incomplete coverage are readable at 390px.

## Local preview artifact

Build `preview-20261112-02` is the current local engineering preview, not a
qualified public release. It contains the uncommitted working-tree implementation
based on `266649144e63`. The ignored archive is
`.site-preview/releases/calendar-preview-20261112-02.zip`; its SHA-256 is
`b76b84e72210c822116bf139425193f0c83a1c2c57b97b68fd72ea5c07613165`.
`artifact.json` records 14 relative file hashes, schema 1 identities and versions:

- Chinese: `hko-2026-2027-862287abf7fa`.
- Holidays: `holidays-2026-2027-2933dc6f80cd`.

The packaged directory passed all file-hash checks, fresh Chrome startup, exact
build identity, corrected Kedah holiday, incomplete coverage notice and warm
offline reload with selected date and region preserved. Evidence:
`test-results/preview-20261112-02.json`. Serve its `app/` directory using local HTTP
or an authorized HTTPS preview; opening `index.html` as a file does not provide
the PWA runtime. `npm run preview:app` serves the matching current `dist-app/` build.
These ignored artifacts are local delivery evidence; rebuild from pinned sources
and curation with a fixed `CALENDAR_BUILD_ID` after a fresh checkout.

The earlier `preview-20261112-01` archive remains untouched as a compatible local
baseline. It predates MY ingestion and is not the current preview.

## Remaining acceptance gates

- Independent four-language content review, including event proper names.
- Screen-reader journeys, actual text zoom and installed safe-area behavior.
- Installed Android, iPhone and iPad launch/offline/update evidence.
- Complete MY special/replacement/amendment reconciliation and broader cultural observances;
  both MY annual schedule snapshots are now ingested.
  Owner-approved arithmetic Hijri estimates replace the regional mapping requirement;
  no MUIS data is distributed.
- Live read-back of the owner-authorized GitHub Pages calendar preview and a
  qualified release artifact after the remaining gates.

The project owner accepted data-maintenance responsibility. These unrun gates
keep T07, T12-T17 and T19-T21 partial or blocked as specified in task.md. T18 is
complete for the revised owner-selected methods. Remaining gates are not converted
to passes by desktop emulation, a successful build or an exception.

## Notes for writing browser tests (learned on GitHub-hosted runners, 2026-12-18)

- **Scripted touch swipes need a pause.** A CDP swipe that ends at speed makes Chrome start a fling; the next
  touch only stops it, so pointer and touch events fire but no `click` does. Reproduced in Linux Chrome (not
  on macOS). Hold about 120 ms before `touchEnd` (see `workspace.spec.ts`, the touch test).
- **Locator.click and tap scroll first, by a layout-dependent amount.** Reset with `window.scrollTo(0, 0)`
  before measuring a bounding box for a manual touch, and tap the coordinates directly when the target is
  already on screen.
- **Reproduce runner-only failures in a Linux container** (`mcr.microsoft.com/playwright:v<version>-noble`)
  before adding waits or retries. It runs Chromium, not the installed Chrome the CI uses, so it can miss
  differences between them.
- **`test:pwa` once failed on a hosted runner** at "A new app version is available." (5 s timeout) and passed on the next
  run of the same code. The cause is unknown. The script now prints the service worker state when it fails;
  read that line before changing the timeout.

Added on 2026-12-25, on a heavily loaded Mac:

- **A fixed bar can hide half of a control.** axe `target-size` counts a control as too small when the fixed
  bottom navigation covers part of it, and that depends on where the page is scrolled. Audit with the page
  scrolled to its end, where nothing may be left under the bar (`workspace.spec.ts`, `foundation.spec.ts`).
- **What a cell holds is an input to Fit screen.** A larger date numeral or one more line raises the smallest
  row a cell can take, and a six-week month then runs below the screen on a tablet or in Cultural. Run
  `viewport-fit.spec.ts` after any change to cell type or content. A 36px numeral pushed the Cultural March
  grid 32px past the limit at 768px.
- **On a loaded computer, raise the limits, then read the log.** Run one group at a time with
  `--timeout=300000` (`--testTimeout` for Vitest). A timeout whose log only says "element is not stable" or
  "waiting for fonts to load" is the load. "Intercepts pointer events", a wrong text or a wrong number is
  the app.
- **Once Heritage is chosen, `/Classic/` matches four radios** in the Layout panel (Classic Navigation and
  the three Classic styles). Name the layout `/Classic Navigation/`.
- **Text for screen readers needs a positioned scroll container.** Absolutely positioned `.sr-only` text
  inside a scrolling pane is placed against the page unless the pane is `position: relative`, and then
  lengthens the page by a few pixels.

## Manual acceptance still required

Scripts and result tables: `docs/MANUAL-VERIFICATION.md`.

| Surface | Environment/build/dataset | Status |
| --- | --- | --- |
| Chrome browser | Windows, Chrome 157.0.8103.51; local build; current manifest | PASS for automated journeys above |
| Installed desktop app | Record OS/browser/build and manifest versions | NOT RUN |
| Installed Android | Record physical device, Android/browser versions and build | NOT RUN |
| Installed iPhone | Record physical device, iOS/Safari versions and build | NOT RUN |
| Installed iPad | Record physical device, iPadOS/Safari versions and build | NOT RUN |
| Screen reader | Record NVDA/VoiceOver version, browser and input method | NOT RUN |

Use an authorized HTTPS preview for physical-device installation. Select
2026-02-17, switch SG/Johor and all four locales, change week start, restart the
installed app offline, then repeat a controlled N/N+1 update. Check safe-area
controls, portrait/landscape, text zoom, keyboard/focus and readable Tamil labels.
With a screen reader, traverse the grid, select a date, open/close settings and
read source/unknown/estimated states. Record expected versus observed results;
do not mark a device PASS from a desktop screenshot or installability metadata.

## T01 foundation verification

Scope: local working-tree application foundation on base commit `2666491`,
2026-11-12. Environment: Windows, Node 25.2.1, npm 11.6.2, installed Chrome
through Playwright 1.65.0. Dataset: none. Production JS artifact SHA-256:
`DDF25420B66D4B422ED8D6B656315874A5D2F4C6F91ADE6D8F1535CBB0BD53F2`.

| Check and observed result | Status | Evidence and limit |
| --- | --- | --- |
| Clean locked install with engine checks | PASS | `npm ci --engine-strict`; installation audit reports zero known vulnerabilities |
| Strict types and lint | PASS | `npm run check:app`; lint also rejects an unused TypeScript declaration supplied on stdin |
| React browser-entry wiring | PASS | One Vitest/jsdom smoke test in `app/src/main.test.tsx`; not calendar correctness |
| Production bundle | PASS | `npm run build:app`; separate `dist-app/` output |
| Dev and production preview | PASS | `npm run test:browser`; six Chrome cases at 390/768/1440 pixels, reload, no horizontal overflow, keyboard skip-link focus, no failed requests or console/page errors |
| Visual inspection | PASS for foundation only | Three production-preview screenshots reviewed in `test-results/foundation-foundation-loads-and-remains-usable-at-{width}px-production-preview/`; the outline shows keyboard focus, not a design frame |
| Existing documentation site | PASS | `npm run build` then `npm run check`; nine pages, local-link/build-identity/allowlist checks |
| Installed devices, screen reader, calendar conversions, region/locale switching, offline and N-to-N+1 updates | NOT RUN | Not established by T01; keep the requirement matrix below open |

The first browser-suite attempt could not bind preview port 4173 because another
process owned it. No browser case ran in that attempt. The app now uses port 4175;
all six cases passed after this configuration correction. Other processes were
not terminated. The test runner owns and stops its isolated servers/profiles.

T01 adds no manifest or service worker. Safe-area CSS and an opaque surface exist,
but installed iOS behavior is NOT RUN. Scroll helpers and dark-theme acceptance are
N/A for this static, light-only foundation screen. These exclusions are task scope,
not exemptions from the later PWA release gate.

## Requirement traceability

| Requirement | Required evidence before claiming completion |
| --- | --- |
| R01: calendar methods | Independent reference fixtures; leap/month/year boundaries; supported-range and unsupported-method behavior |
| R02: cultural festivals | Distinct observance/official labels; stable identities; source and uncertainty presentation |
| R03: MY/SG coverage | Validated jurisdiction list; national/local merge; Johor-to-Singapore switch; all supported subdivisions; verified coverage versus unknown; observed-date linkage |
| R04: four languages | Key completeness, reviewed sample translations, long labels/Tamil glyphs, locale switch without lost context |
| R05: platforms | Primary journeys at desktop/tablet/phone sizes; keyboard and screen reader; actual installed iPhone/iPad/Android checks for claimed support |
| R07 (proposed): solar terms and moon phases | Shown in the day detail via the WASM engine. PASS in `cargo test`, vitest and Playwright (dev and production preview, 4 languages, axe, engine-unavailable case): all 4,824 solar terms within 14.65 min of NASA JPL DE440s with every differing date flagged uncertain; all 9,945 moon phases of 1900-2100 within 1.97 min of USNO; all 804 equinoxes and solstices within 13.32 min of USNO; 119 of 120 solar term dates equal HKO yearly PDF samples for five years (the other is flagged uncertain); phase order and ranges. NOT RUN: full-range comparison with HKO, reading the HKO use conditions, installed-device and offline-reload checks of the new section, screen reader. Planned evidence: computed dates against an independent published table for every year in the range, a midnight-boundary case, no holiday/observance labelling, unavailable outside the range, and the same results from the TypeScript and Rust paths if both exist |
| R06: offline | Warm offline relaunch, cached and uncached year/region, interrupted refresh, storage rejection/eviction and honest recovery |

## Boundary checks

For the owner-selected Chinese-first milestone, use the HKO source/normalization
checks in [data sources and methods](DATA-SOURCES.md). Its Gregorian source coverage
check passed for 365 unique consecutive dates in each of 2026 and 2027; this does
not by itself establish conversion correctness, UI behavior or offline readiness.
Current implementation evidence is recorded above. Remaining source, human and
device checks are still required for full-product completion.

| Area | Cases |
| --- | --- |
| Date model | Regional midnight, device timezone changes, leap day, month/year navigation |
| Data integrity | Invalid dates/IDs, duplicate records, conflicting sources, missing attribution, incomplete coverage, withdrawn record |
| Storage | Atomic pack promotion, failed download, invalid replacement, version migration failure, preference retention |
| Worker update | N -> N+1 discovery, defer, explicit update, visible loader, duplicate click, failure, multiple tabs, reload and preference retention |
| Cache isolation | Delete only app-owned old caches; preserve another same-origin app's entries |
| UI | 390/768/1440 CSS-pixel reference screenshots plus narrower reflow, long content, focus and non-color status cues |
| PWA lifecycle | Manifest scope, start URL, installed launch, safe areas, opaque chrome, no overflow and reduced motion |
| Hosting | Actual deployment subpath, assets, worker scope, navigation/reload and data-pack URLs |

Use unit checks for pure date/applicability functions, integration checks for storage
and pack validation, browser E2E for user journeys, and installed-device checks for
platform-specific behavior. A mocked worker test does not replace a two-build browser
update test. Desktop emulation does not establish installed iOS behavior.

## Evidence format

For each meaningful check record requirement/case, commit/build, dataset version,
environment/device, setup, action, expected/observed result, PASS/FAIL/NOT RUN/N/A,
artifact reference and limitation. N/A needs a reason. A planned test is NOT RUN.
Do not give completion percentages or visual scores without a defined denominator.

## Documentation-only acceptance

Verify referenced local files and headings, code/status claims against the actual
tree, requirement-to-test coverage, source/proposal labels, and diff scope. Existing
`.gitattributes` must remain unchanged. Documentation checks establish only their
scope and cannot substitute for the implemented application's runtime evidence.

## Release gate and recovery

Before an authorized release, resolve relevant PRD decisions, verify data provenance
and licenses, run the affected checks, inspect screenshots and record any explicit
exceptions. Produce a reproducible artifact with app/data/schema identities and a
known previous artifact. Verify the deployed artifact and real user flow separately.

Plan rollback for shell and dataset together. A shell rollback must remain compatible
with stored data; destructive schema downgrade is not an acceptable default. Keep
the last validated compatible pack available and test that recovery path.

The owner separately authorized GitHub Actions/Pages for the introduction and
documentation site. Its workflow and checks are described in [deployment](DEPLOYMENT.md).
This does not establish calendar/PWA release readiness. The T01 evidence covers only the historical foundation. Current domain/PWA results
are recorded above; human/device/live gates remain NOT RUN.

### Holiday filters and state notices (2026-12-27)

The phone case in foundation.spec.ts checks school groups, newest official link, switching between states, past and upcoming holidays, year-specific warnings and overflow. Domain cases assert the exact subdivision for each new observed record. The year selector is for browsing only. Long-weekend suggestions remain forward-looking.

### Compact month labels (2026-12-27)

In a single-region Fit month with enough height, the first unconditional holiday or festival may replace its marker with a short label. A provisional date keeps its question mark. A translation that does not fit leaves the marker intact. The full name, status and secondary events remain in the date description and day details. The phone viewport case exercises the secondary phase, a substitution, a festival, four locales and the short landscape fallback. Dense, compact and comparison modes retain their markers.
