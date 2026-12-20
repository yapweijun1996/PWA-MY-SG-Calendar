# Layout and Malaysia Heritage acceptance ledger

Historical baseline for "Multiple Layout & Malaysia Heritage System V2.0". For the later
Red tear-off and Kalendar Kuda implementation, see [Testing](TESTING.md#malaysia-heritage-calendars).
Status values: PASS (evidence named),
PARTIAL (what is missing is stated), NOT VERIFIED (not run), NOT IMPLEMENTED.
Evidence commands: `npm run check:app`, `npm run test:browser`, `npm run test:pwa`;
screenshots: `node design/heritage/capture.mjs`, `node design/heritage/layouts-capture.mjs`
(set `APP_URL` to a running dev server).

| Area | Requirement | Status | Evidence / gap |
| --- | --- | --- | --- |
| Registry | Seven layouts with stable IDs in one place | PASS | `app/src/layouts.ts`, `layouts.test.ts` |
| Registry | Layout/view compatibility with deterministic fallback | PASS | `resolveView` tests; e2e week/year fallbacks |
| Registry | Unsupported combinations never shown as working | PASS | Heritage and Cultural hide Week; Comparison hides Year; Planner is Month only (e2e) |
| Layouts | L01 Classic, L02 Focus | PASS | e2e `workspace`, `layouts` |
| Layouts | L03 Compact | PASS | Desktop: icon rail and dot markers. Phone: 46 px rows, lunar label hidden (still in accessible label); e2e checks rows are shorter than Classic and at least 44 px. |
| Layouts | L04 Comparison | PASS | Month shows one grid per jurisdiction (Singapore and a second region) side by side when the column is at least 700 px wide, stacked otherwise; Week keeps one merged grid. Cells use dot markers; names are in each cell's accessible label and the day details. e2e checks two named grids, side-by-side and stacked positions. |
| Layouts | L05 Planner | PARTIAL | Planner pane inline under the grid; reuses the existing planner. No new planning features. |
| Layouts | L06 Cultural | PARTIAL | Lunar, Hijri estimate and Saka in cells. No festival-detail redesign. |
| Layouts | L07 Malaysia Heritage, four styles | PASS | e2e style cycling, axe in light and dark, screenshots written to `design/heritage/` by the capture scripts (the PNGs are git-ignored and not tracked; regenerate them, they remain in earlier commits) |
| Heritage | Token colours per style (H01-H04) | PASS | Values in `styles.css` per `data-style`; hex values from the spec |
| Heritage | Sat blue / Sun red, Hijri label (H04) | PASS | Screenshot `kalendar-kuda-*`; Hijri value matches the day-detail panel |
| Heritage | Week and agenda views | NOT IMPLEMENTED | By design: falls back to Month |
| Heritage | Pixel comparison with the reference calendars | NOT VERIFIED | Reference artwork and branding deliberately not copied |
| Preferences | Layout, style, density persisted, validated, migrated | PASS | `repository.test.ts`: round trip, `full` migration, invalid values dropped individually |
| Preferences | Theme as a per-layout option | NOT IMPLEMENTED | Global light/dark only |
| Data | Calendar algorithms unchanged, no fabricated data | PASS | Domain code untouched; Hijri stays labelled as an estimate; existing domain tests pass |
| Data | Official holidays, observances and estimates stay distinct | PASS | Existing e2e "calculated Hijri never creates or moves an official holiday" passes |
| i18n | en / zh-Hans / ms labels | PARTIAL | Cell prefixes for Hijri and Saka follow the language (e2e, four locales). ms and ta strings have no independent review; the list to review is `docs/TRANSLATION-REVIEW.md`. |
| Accessibility | axe WCAG 2.1 AA, no violations | PASS | All seven layouts, 390 and 1440 px; Heritage in both themes (`layouts.spec.ts`) |
| Accessibility | Screen reader and keyboard pass on real devices | NOT VERIFIED | Only automated checks run. Script and result table: `docs/MANUAL-VERIFICATION.md`, section 1 |
| Responsive | No horizontal overflow | PASS | 390 and 1440 px for all layouts, plus existing 320-1920 px test for Classic |
| Responsive | Full 320-1920 matrix for every layout | PASS | `design/heritage/matrix.mjs`: 7 layouts x 9 widths (320, 375, 390, 430, 768, 1024, 1280, 1440, 1920), no overflow, all day targets at least 44 px, no console errors |
| PWA | Offline and update behaviour unchanged | PASS | `npm run test:pwa`, 11 checks |
| Performance | Bundle size | PASS | Production build vs commit 0aea8d3 (before the layout work): JS 98.98 to 101.11 kB gzip (+2.1), CSS 5.66 to 6.96 kB gzip (+1.3) |
| Performance | Layout switch cost | PASS (lab) | 2026-12-18, Chrome, production build: click to second animation frame has median 31 ms and P90 33 ms (1280 px, one display frame is about 16.7 ms, so this is the two-frame floor of the method); with 4x CPU throttling median 40 ms, P90 65 ms, max 74 ms (28 switches over 7 layouts). Not a device measurement. |
| Compliance | No proprietary branding; no gambling features | PASS | No brand names, logos or draw/number content added |
