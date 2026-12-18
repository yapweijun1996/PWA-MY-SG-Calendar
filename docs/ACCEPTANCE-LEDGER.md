# Layout and Malaysia Heritage acceptance ledger

Scope: "Multiple Layout & Malaysia Heritage System V2.0". Status values: PASS (evidence named),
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
| Layouts | L03 Compact | PARTIAL | Icon rail and dot markers on desktop. On phones it looks the same as Classic. |
| Layouts | L04 Comparison | PARTIAL | SG plus one second region, Month and Week. Not a separate two-grid view. |
| Layouts | L05 Planner | PARTIAL | Planner pane inline under the grid; reuses the existing planner. No new planning features. |
| Layouts | L06 Cultural | PARTIAL | Lunar, Hijri estimate and Saka in cells. No festival-detail redesign. |
| Layouts | L07 Malaysia Heritage, four styles | PASS | e2e style cycling, axe in light and dark, screenshots in `design/heritage/` |
| Heritage | Token colours per style (H01-H04) | PASS | Values in `styles.css` per `data-style`; hex values from the spec |
| Heritage | Sat blue / Sun red, Hijri label (H04) | PASS | Screenshot `kalendar-kuda-*`; Hijri value matches the day-detail panel |
| Heritage | Week and agenda views | NOT IMPLEMENTED | By design: falls back to Month |
| Heritage | Pixel comparison with the reference calendars | NOT VERIFIED | Reference artwork and branding deliberately not copied |
| Preferences | Layout, style, density persisted, validated, migrated | PASS | `repository.test.ts`: round trip, `full` migration, invalid values dropped individually |
| Preferences | Theme as a per-layout option | NOT IMPLEMENTED | Global light/dark only |
| Data | Calendar algorithms unchanged, no fabricated data | PASS | Domain code untouched; Hijri stays labelled as an estimate; existing domain tests pass |
| Data | Official holidays, observances and estimates stay distinct | PASS | Existing e2e "calculated Hijri never creates or moves an official holiday" passes |
| i18n | en / zh-Hans / ms labels | PARTIAL | Present, but ms and ta strings have no independent review (app-wide caveat). Cell prefixes H / S / M are not localized. |
| Accessibility | axe WCAG 2.1 AA, no violations | PASS | All seven layouts, 390 and 1440 px; Heritage in both themes (`layouts.spec.ts`) |
| Accessibility | Screen reader and keyboard pass on real devices | NOT VERIFIED | Only automated checks run |
| Responsive | No horizontal overflow | PASS | 390 and 1440 px for all layouts, plus existing 320-1920 px test for Classic |
| Responsive | Full 320-1920 matrix for every new layout | NOT VERIFIED | Only 390 and 1440 px |
| PWA | Offline and update behaviour unchanged | PASS | `npm run test:pwa`, 8 checks |
| Performance | Layout switch cost, bundle size | NOT VERIFIED | Not measured |
| Compliance | No proprietary branding; no gambling features | PASS | No brand names, logos or draw/number content added |
