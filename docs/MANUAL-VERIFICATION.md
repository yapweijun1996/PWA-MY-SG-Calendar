# Manual verification checklists

Three checks cannot be done by automated tests or by the agent: a screen-reader pass, installed-device
runs, and independent Malay and Tamil review. This file is the script for each, so someone else can run
it and record the result. Results go in the tables below and in `docs/TESTING.md` and
`docs/ACCEPTANCE-LEDGER.md`. Do not mark a row PASS from a desktop screenshot or an emulator.

Test build: the live preview `https://yapweijun1996.github.io/PWA-MY-SG-Calendar/calendar/`, or a local
`npm run build:app` served over HTTPS. Record the build ID shown by the small version text under the "Check app update" button (`[data-build]`) and
the data pack versions (Settings, Sources).

Reference date: **2026-02-17** (Chinese New Year, Singapore public holiday, new moon) and **2026-02-18**
(solar term Rain Water, plus-or-minus one day).

## 1. Screen reader pass

Run once per pair: NVDA + Firefox or Chrome (Windows), VoiceOver + Safari (macOS and iPhone), TalkBack +
Chrome (Android). Language set to English first, then repeat steps 2 and 3 in 简体中文.

| # | Step | Expected | Observed | PASS/FAIL |
| --- | --- | --- | --- | --- |
| 1 | Open the page, move to the main region | Skip link "Skip to calendar" is reachable; the page title is announced | | |
| 2 | Enter the calendar grid, move to 2026-02-18 with arrow keys (or swipe) | Announced as one item: weekday, full date, Chinese lunar month and day, "Public holiday: Chinese New Year", "Solar term: Rain Water ±1". Coloured dots are not announced separately | | |
| 3 | Press Enter or double-tap | The day details change; the change is announced or reachable without hunting | | |
| 4 | Open "Full day details" | Focus moves into the dialog and the title is announced; Escape or "Close" returns focus to the control that opened it | | |
| 5 | In the details read Saka, Hijri and Astronomy | Hijri is described as an arithmetic estimate; moon phase and solar term uncertainty is stated, not implied | | |
| 6 | Open Settings, change language, week start and "Go to date" with an invalid date | Controls have names; the invalid-date message is announced as an alert | | |
| 7 | Open Layout, move through the seven layouts | Radio group name, each layout name and description, and the current choice are announced; unsupported views are not offered | | |
| 8 | Switch to Comparison | Two grids have distinct names (Singapore and the second region) | | |
| 9 | Switch region to Kedah (MY-02) and read the Planner | Weekend is Friday and Saturday; coverage is read as incomplete, not "no holidays" | | |
| 10 | Trigger "Check app update" | The result ("No new app version found." or the update prompt) is announced | | |

Record: screen reader and version, browser and version, OS, input method (keyboard, touch, braille),
build ID, tester, date.

## 2. Installed devices

Use an HTTPS origin. For each device record model, OS and browser versions, build ID and data pack versions.

| Device | Install | Launch offline | Safe areas | Text zoom 200% | Update N to N+1 | Date |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop (Chrome or Edge, installed app) | | | n/a | | | |
| Android phone (Chrome, Add to Home screen) | | | | | | |
| iPhone (Safari, Add to Home Screen) | | | | | | |
| iPad (Safari, Add to Home Screen) | | | | | | |

Script, per device:

1. Open the site once online and wait for "Saved on this device". Install it.
2. Select 2026-02-17. Switch region Singapore, then Johor. Switch all four languages. Change week start.
3. Turn on airplane mode and close and reopen the installed app. Expected: calendar, lunar dates,
   holidays and the selected date are still there; astronomy and holidays are not replaced by blanks.
4. Rotate to landscape and back. Expected: no horizontal scrolling, bottom navigation is not under the
   home indicator or gesture bar, tap targets are at least 44 px.
5. Set system text size to the largest value (or browser zoom 200%). Expected: no clipped text, Tamil
   labels still readable, the grid is still usable.
6. Layout check: open each of the seven layouts, including all five Malaysia Heritage styles. In
   Red tear-off, use Previous day, Next day and Today, then switch to Kalendar Kuda and confirm
   it retains the selected date. Check that the lunar unavailable and holiday coverage notices are
   readable, and that an event marker on the wall calendar leads to the correct day details.
7. Update: with the device online, publish a new build (or use a local N+1 build), tap "Check app
   update". Expected: "A new app version is available."; "Later" keeps the current build; "Update now"
   reloads into the new build and keeps the selected date and settings.

Mark a cell PASS only with an observation, not an assumption. Note anything unexpected even if the step passed.

## 3. Independent Malay and Tamil review

The reviewer must be a fluent speaker who did not write the strings. Give them the list in
`docs/TRANSLATION-REVIEW.md` and the live app set to their language.

1. For every row in `docs/TRANSLATION-REVIEW.md`, mark Accept, or write the corrected text.
2. In the app, check the strings that are generated, not listed: weekday and month names, the cell
   prefix letters for Hijri and Saka, holiday and observance names, and the "estimate" and "incomplete
   coverage" wording. Official holiday names should follow the Malaysian or Singaporean government
   spelling.
3. Check that no label is truncated at 360 px width and at 200% text size, especially Tamil.
4. Return the corrected list with the reviewer name, language, date and which build they reviewed.

After a review: apply the corrections in `app/src/messages/`, change the status line in
`docs/TRANSLATION-REVIEW.md` from NOT REVIEWED to the reviewer and date, update the in-app notice that
says translations are unreviewed (`translation` string), and update the i18n row in the ledger.

| Language | Reviewer | Date | Build | Result |
| --- | --- | --- | --- | --- |
| Bahasa Melayu | | | | NOT REVIEWED |
| தமிழ் | | | | NOT REVIEWED |
