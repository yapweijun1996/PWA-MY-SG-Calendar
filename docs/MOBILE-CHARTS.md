# Mobile chart preview

**R08 research implementation including R08.28 · 2026-12-27.** [Development](DEVELOPMENT.md)
lists the commands. The ordinary calendar, six-case example preview, Mac loopback
preview and origin-bound mobile preview are separate outputs. The [fixed mobile preview](https://xingchen-mysg.pages.dev/#home)
uses a dedicated Cloudflare Pages project. It remains a research preview.
See [deployment](DEPLOYMENT.md#fixed-chart-preview) for the origin binding.

## Chart home

The mobile preview starts at `/#home`. Its root and the loopback preview's
`/#home` open the [three choices](../app/src/personal/ChartHome.tsx).
The picture is decorative. The date comes from the calendar's regional day
and uses [D60](../app/src/domain/day-cycle.ts) within 1900–2100. It never
prefills a birth field. Direct `/#charts` and `/#pair` links still open the
single form and couple entry. Entry fragments are removed on opening.

On a fresh Home screen the [encrypted library](CHART-VAULT.md) is available
below the three methods. Expand it to unlock saved text or send a profile
for review. Returning Home locks the panel and offers **Resume** for the
active method. The Home library shortcut is only available before starting
a method.

The Almanac heading appears after leaving the reader. Opening Almanac later
does not launch another reader automatically. Its reader button starts a
new session. On screens at least 560 CSS pixels wide and at most 480 high,
the illustrated
date and the three choices share a row. The library and install status
remain reachable by scrolling. The form grid never wraps the home screen.

While the full-screen reader is open, the [chart styles](../app/src/personal/charts.css)
keep the calendar measured but out of view. The underlying Almanac dialog
does not resize on screen as astronomy data arrives. The root also contains
vertical overscroll to prevent Android pull-to-refresh from discarding
working input. Closing the reader restores the Almanac control, normal
scrolling and keyboard focus. A manual browser reload still loses unsaved
input.

The [couple privacy disclosure](../app/src/personal/PairPrivacy.tsx) explains
permission from both people, clearing working input, deleting separately saved
profiles or report text, and removing exported or synced files. Cancelling a
file picker leaves the chart dialog open. The mobile build excludes the
[development order rehearsal](ORDER-REHEARSAL.md).

## Session and language

R08.28–29 separate working data, saved records and reader preferences.
The following describes the local implementation. Deployment and durable
storage on a specific device need separate verification.

- **Working data.** The [open dialog](../app/src/personal/ChartEntry.tsx)
  owns the individual draft, reviewed birth record and [pair inputs](../app/src/personal/readingSession.ts).
  A draft includes the city, calendar kind, date (even a partial year),
  time field, known or unknown choice and solar option. The individual
  editor and the active pair card have separate drafts. Chart Home hides
  the view. Switching chart tabs retains non-sample inputs, but leaving
  Couple drops its result and exercises. See [pair exceptions](PAIR-CHARTS.md#working-session).
  Successful review replaces a draft with a resolved record. Working data
  is discarded on End, return to Almanac, dialog close, a switch from Device
  to Examples, `pagehide` or reload. Hiding the tab locks the vault but need not end the
  session. Browser restoration, screenshots and external files are outside
  the app's control.
- **Encrypted records.** Only an explicit [vault save](CHART-VAULT.md) or
  confirmed transfer stores a profile or report in the app. Unlocking is
  local to that panel. Ending the reader does not delete saved data.
- **Reader language.** The [preference hook](../app/src/chart-language.ts)
  is enabled for private loopback and origin-bound mobile readers. Only an
  explicit language selection writes one unencrypted string (`en`,
  `zh-Hans`, `ms` or `ta`) to [IndexedDB](../app/src/data/repository.ts)
  database `my-sg-calendar`, store `state`, key `chart-locale`. Opening a
  reader may read this key without writing a default. The key holds no
  draft, chart, pairing, theme or report. It is separate from calendar
  preferences and from the encrypted vault. The ordinary calendar and
  example-only build skip it.
- **Reader appearance.** In the same private and mobile builds, the key
  `chart-appearance` in the same store contains one unencrypted string,
  for example `iris:dark:tight`. Choices are restricted to Amber, Iris or
  Rose, light or dark and roomy or compact spacing. Invalid values are
  ignored. Opening the reader alone stores nothing. **Restore default
  appearance** removes only this key and follows the original calendar mode
  with Amber and roomy spacing. Neither the question context nor the level
  of detail is saved.

A stored reader language applies to the mobile opening message, deep links
and later manual opens. If no valid preference can be read, automatic
launch starts in Simplified Chinese. Manual opening from Almanac then
uses the calendar language. A choice takes effect immediately without
recalculation. A failed write leaves the choice in memory and shows a
localized notice. The next launch may use the previous saved value or a
default. The [app](../app/src/App.tsx) waits for pending language,
appearance and calendar writes before an app-requested update. A failed
preference write blocks that reload. A later successful choice allows retry.

## Birth year entry

The [year combobox](../app/src/personal/BirthYear.tsx) is shared by the
individual and couple forms. Type four digits or select a year. Typing
filters the list by prefix. Up and Down move the active option. With the
list open, Page Up and Page Down move five entries, Home and End reach
the list limits, and Enter accepts the active year. Escape closes an open
list without closing the chart. Leaving the field does not turn a partial
year into a selection. The clear button clears the year. Changing the year
keeps a valid month and day and clears an impossible day such as 29 February
in a non-leap year.

The list stays in the dialog and opens above or below the field according
to the space left by the keyboard. The dialog is full-screen with a fixed
origin. Measure the field and the navigation bar relative to that origin
before comparing them with the visual viewport. In iOS Safari the keyboard
can shift both client rectangles during a pan. Counting that shift twice
can hide all ten matching years while the input is still visible.

If neither vertical edge has room for a full option and space is available
beside the field, the same list uses the wider side. Years wrap in reading
order, with extra room for the check mark when a year is selected. Up and
Down still move by one year. Left and Right keep moving the text cursor.
The list returns above or below the field when the keyboard closes.

The [date controls](../app/src/personal/BirthDate.tsx) keep month and day as
separate choices. The system date picker applies to Gregorian dates only.
Switching between Gregorian and lunar entry clears the date. Lunar entry
allows the leap-month flag and lists years 1899–2100 because the first
supported civil days can fall in lunar 1899. [Review](../app/src/personal/birthCalendar.ts)
must still resolve to a [Gregorian date in 1900–2100](CHART-RANGE.md).
It checks the historical offset. Editing a reviewed record and saving a
profile use that civil date. Selecting unknown time clears the time field
and solar option.

## Access and tasks

| Reader | Entry and permitted actions | Limits |
| --- | --- | --- |
| Example visitor | Pick a labelled case, compare rules and print | No custom birth form |
| Mobile or loopback reader | Choose details on device or switch to examples | Optional encrypted profiles, no sync, analytics, GPS or automatic upload |
| Report reader | Inspect available calculations, add optional layers and confirm printing | Files or print jobs are controlled by the browser and user |

```text
Install help / offline status          [Mobile]
Device | Examples                     [Session]
BaZi | Zi Wei | Couple (device only)  [Method]
City → Gregorian or lunar date → Leap month when applicable → Known time or unknown
Review → Calculate → Inspect → Optional timeline and details → Report → Confirm print
Edit → clear both results             End → clear the session
```

- Use the [year field](#birth-year-entry) and one of the 17 approximate
  [city references](../app/src/domain/capitals.ts). A civil date keeps its
  identity across device time zones.
- Unknown time preserves invariant pillars and prevents an invented Zi Wei
  chart. With a known time the optional [solar clock](PRIVATE-CLOCK.md)
  changes only the BaZi day and hour basis.
- For a [couple comparison](PAIR-CHARTS.md), start at `/#pair` or select
  Couple on Device. Try the synthetic couple, or review both entries and
  compare. The [pair vault](CHART-VAULT.md#two-profiles-in-one-unlock) can
  load two saved records with one unlock and confirmation. Use the single
  card picker if only one record is available. Select any of the sixteen
  cells to check a link. Tap a [radar axis](PAIR-RADAR.md) to trace counts.
  Choose a day in the yearly list to follow its [lunar year](PAIR-CHARTS.md#shared-date-and-dashboard).
  The [paired chart](PAIR-CHARTS.md#shared-date-and-dashboard) and the table share a selection. Use the topic controls below the dashboard to
  read [two letters, discuss family plans and explore the monthly calendar](PAIR-CHARTS.md#letters-family-and-monthly-calendar),
  explore [Closer look and the questionnaire](PAIR-CHARTS.md#closer-look-and-questionnaire),
  try [How you relate](PAIR-CHARTS.md#strengths-and-friction) and
  the [four topics](PAIR-TOPICS.md), discuss [needs](PAIR-NEEDS.md)
  and [married life](PAIR-LIFE.md), compare Zi Wei and its
  [ten-year view](PAIR-DECADE.md), [compare wedding dates](PAIR-WEDDINGS.md), or
  preview the [couple report](CHART-REPORT.md#two-person-report). Only the
  couple report can include both records. Confirm [EPUB download](CHART-REPORT.md#offline-book) separately from print.
- Calculate each single-person tab separately. [BaZi depth](BAZI-DEPTH.md) and [Zi Wei
  relationships](ZIWEI-DEPTH.md) are opt-in. For a combined [report](CHART-REPORT.md)
  calculate both before opening it. Direction, annual year and notes in the
  report are independent choices. An export can outlive the session.
- Expand BaZi details to inspect [seasonal relationships](BAZI-STRENGTH.md).
  Choose a Da Yun direction and enable comparison before selecting two steps.
  In Zi Wei, open [flight paths](ZIWEI-DEPTH.md) to follow a transformation
  or inspect its destination's opposite palace.
- The [timeline](CHART-TIMELINE.md) links available periods to the corresponding
  natal pillar or palace. Changes leave the original birth date intact.
- Before moving to a new origin, arrange an [encrypted transfer](CHART-VAULT.md#encrypted-transfer)
  while the original site and passphrase remain available. It carries
  saved profiles and history, excluding active work and both reader preferences.
  There is no recovery key for forgotten passphrases.

## Learning from a chart

The [comparison reader and pair board](PAIR-CHARTS.md#reader-and-pair-board)
run from the same two inputs. The local, three-step overlay can be paused
or advanced manually. It highlights the text being explained without
capturing the screen. Reduced motion starts in manual mode. The optional
provider preview is a separate loopback build and does not ship here.

The optional [reading guide](../app/src/personal/ReadingGuide.tsx) pairs
each short explanation with evidence from the displayed chart. Where a
question is available, **Quick quiz** lets the reader choose between two
answers and see an explanation immediately. A practice answer is local to
the exercise. It does not change the chart, answer a couple questionnaire,
write to storage or enter a printed report or EPUB.

- [BaZi](../app/src/personal/baziLesson.ts) uses the day pillar to identify
  the day master. Explore the month branch or hidden stems, Ten Gods and
  roots when there is enough evidence.
- [Zi Wei](../app/src/personal/ziweiLesson.ts) follows the selected palace,
  its major stars, its opposite and the two trine palaces. An empty palace
  stays distinct from the stars opposite it.
- [Couple](PAIR-CHARTS.md#shared-date-and-dashboard) follows the selected
  pair of pillars. An unresolved pillar calls for an explanation of the
  missing evidence. The quiz is omitted in that case. The five-element chart explains
  visible and hidden counts independently of that lesson.

For R08.28, use the [language tests](../app/src/chart-language.test.tsx),
[date controls](../app/src/personal/BirthDate.test.tsx) and
[vault checks](CHART-VAULT.md#verification) as focused checks. For browser
acceptance, try an interrupted year entry, a tab switch, Home and Resume,
then End and a fresh offline launch at the same origin. Check that a saved
language returns without restoring an active chart. Verify the list on a
short viewport with the keyboard open and check practice feedback with
assistive technology separately. These steps do not certify a device.

## Reading on a phone

From the review screen with a known time, **Read BaZi and Zi Wei together** calculates both results for that record and focuses the [combined chapter](CHART-REPORT.md#bazi-and-zi-wei-together-in-everyday-life). It uses the current conventions for each method, including the civil clock for Zi Wei. The two requests share cancellation. A failed attempt does not publish a half-updated pair of results. Unknown birth times retain the single-method flow and the report explains the missing information.

On screens up to 740 CSS pixels wide and at least 520 pixels tall, [reading shortcuts](../app/src/personal/ChartJump.tsx) appear with the results. Use them to reach the chart, its interpretation, the date or the report. The active marker follows the visible content. An opened couple section places focus on its own heading. Returning restores the corresponding topic button. Couple shortcuts reach the summary, topics, ceremony or report. Repeated jumps preserve open choices. These controls disappear with the result, including while editing or printing.

The [BaZi reading](BAZI-DEPTH.md) identifies resolved pillars, marks unavailable columns and shows a generating path only when its three visible stems are verified. The [Zi Wei interpretation](ZIWEI-DEPTH.md) follows the selected natal palace and distinguishes a vacant palace from an unavailable result. Returning to the chart restores the selected palace even in the compact list.

The center of the natal Zi Wei grid points toward the selected branch. Selection remains visible without animation. The [motion rules](../app/src/personal/chartJump.css) respect reduced motion. [Text size](../app/src/personal/ReadingSize.tsx) changes the reading view for this report only. The exported book inherits the reader's own type settings.

## Installation and isolation

The mobile preview uses an exact HTTPS origin supplied at build time.
The shell, adapter and worker each restrict execution to this origin. This
avoids accidental use under another host. It is not authentication. Anyone
with the URL may load the same static code. The static host receives ordinary
asset requests and network metadata. Never include birth fields in paths,
analytics, cache keys or test logs. The form cannot submit data over HTTP.
No private record is bundled with the preview.

## Offline files and updates

[Install help](../app/src/personal/OfflineInstall.tsx) asks the controlling
worker to verify its own build and all precached files. Open once online
from the installed icon and wait for offline readiness. See the platform guidance
for [iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27)
and [Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en-EN).
The user chooses whether to install. The [mobile worker](../app/src/pwa/chartWorker.ts)
uses a cache per registration scope and build. The active shell, worker scripts,
images, manifest, notices and three WASM files must match their own
[build-time hashes](../scripts/chart-integrity.mjs). A stale document, a
different build marker or a matching asset in another cache cannot satisfy
the check. Calendar data packs remain subject to the calendar's separate
validation and coverage rules. Offline chart readiness does not imply current
holiday coverage.

If the app is open and a file is missing, reconnect and use the repair
action. A missing shell file can also recover on request. Only a matching
response for the original build is accepted. A retired origin or unavailable
old build may require reopening a current version online. Never clear
storage as a repair step.

The dedicated mobile reader [applies a waiting update](../app/src/pwa/use-pwa.ts)
on a visible, empty chart home after 2.5 seconds of inactivity, or 750 ms
after **End**. Pointer or keyboard input resets the home delay and cancels
the post-End opportunity. Starting a reading, retaining an unfinished session
or using the library keeps the session under manual control. Use the
[update control](../app/src/personal/ChartUpdate.tsx) to pause automatic
updates for this session, resume them or request an explicit update.
The regular calendar and loopback previews retain manual activation.

An active library write blocks the action. An edited library requires
confirmation. Another window in scope blocks immediate activation even
when it is in the background. Finish that work and close the other window
before retrying. A blocked, eligible mobile view can retry after 30 seconds.
The calendar footer also explains a blocked update at
the retry button, even when the top notice is off screen. The waiting
worker rechecks its files before switching.
On success, only the requesting page reloads. A browser may also activate
a waiting version after all windows close. Saved profiles and report
snapshots stay encrypted at the same origin. A reload discards unsaved
input. See the [local exercise](DEVELOPMENT.md#mobile-chart-input).

## Shared visual system

The [calendar foundation](../app/src/tokens.css) supplies spacing, font, radius,
the 44 px touch target and shared colors. The [chart theme](../app/src/personal/chartTokens.css)
maps those roles to paper, ink, wash, muted text, focus, seal, control borders and decorative
lines for light and dark. The [shared control sheet](../app/src/personal/chartControls.css)
owns the entry switch, two view switches, direction and layer choices,
date and time controls, policy selects, report choices and section headings.
Selection uses a filled state with programmatic pressed or selected state.
The [appearance menu](../app/src/personal/ChartAppearanceMenu.tsx) changes the
[reader preferences](#session-and-language) independently of the calendar.
The paper print palette is independent of screen theme.

The form collapses from illustration and form columns to one column at 740 px.
The inspector follows the chart under 961 px. Long localized selectors reflow
at 420 px. Keep date choices and keyboard focus visible through 320 px.
Use the [visual anchors](../design/personal-charts/README.md) for composition
and the [browser checks](TESTING.md) for observed behavior. The
[design check](../scripts/check-chart-design.mjs) verifies semantic colors,
contrast and shared selected styles. Independent language, accessibility and
method review remain open.
