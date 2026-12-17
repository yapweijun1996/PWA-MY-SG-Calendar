# Calendar workspace — local design review

Base: `b2c4e86`. Local browser evidence, not a release, an installed-device review or owner sign-off.

## Before and after

All comparison images are browser captures at 900 CSS px high. The clock is fixed to February 12, 2026, UTC+8 and the selected date is February 17 in Singapore. These are real pack and worker results, not sample holiday data.

| Layout | Baseline | Light | Dark |
| --- | --- | --- | --- |
| Desktop | [1440](before-1440.png) | [1440](light-1440.png) | [1440](dark-1440.png) |
| Phone | [390](before-390.png) | [390](light-390.png) | [390](dark-390.png) |

Additional touch-size views: [day sheet](sheet-320.png), [leave planner](planner-320.png).

## Audit and information architecture

- The old 390px view spent about 380px above the grid. The selected day was below the first screen. The new grid starts around 174px; the selected day and an expandable summary come next. Bottom navigation keeps core destinations reachable, including safe-area padding.
- The old desktop month showed lunar numbers but no holiday or festival markers; users had to scroll below the grid to inspect local events. The new workspace places region, navigation and layers on the left, a flexible calendar in the center and the day, events, calculated dates and sources on the right. Both side panels collapse. Smaller screens use a header and bottom navigation instead of shrinking three columns.
- Week shows the seven dates and their labeled events. Year shows month pickers with holiday and festival cues. Selecting a day is separate from keyboard focus and browsing. Grid layers do not remove data from the selected day's detail.
- The holiday list, comparison and planner share the regional query. The planner offers natural breaks or one bridging leave day, with an explicit weekend choice. For example, Singapore's February 17–18 records allow a February 14–18 break with February 16 off under a Sat–Sun schedule. This is a planning suggestion, not a replacement holiday.
- `app/src/tokens.css` owns palette, light/dark surfaces, type stack, spacing, motion and panel dimensions. The launch color comes from the same light background. No new application dependency, external font request or calendar algorithm was introduced.

## Verification

See [regression output](regression.txt), [offline/update evidence](pwa.json) and the [acceptance notes](../../docs/TESTING.md). Build WASM first. `npm run test:browser` writes the full screenshot matrix below `test-results/` for development and production preview. Chrome checks date alignment, targets, page width and panel separation at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px in both themes. Automated accessibility checks cover selected states, not all possible combinations.

Issues addressed during review included insufficient contrast during transitions, repeated coverage messages, sub-44px date targets on 320px screens, an accessible name mismatch, and a rapid offline reload losing the last selected date. The last case reproduced twice without an artificial wait. The preference writer now queues before paint, reuses a connection and requests an explicit transaction commit. A touch regression reloads offline without a delay and checks date, theme, phase and leave suggestion.

## File inventory

- Shell and display: `app/index.html`, `vite.app.config.ts`, `app/src/{App,CalendarGrid,Icons,Planner,RegionalDetails,AstronomyDetails}.tsx`, `app/src/{styles,tokens}.css`.
- Logic and storage: `app/src/domain/planning.ts`, `app/src/messages/workspace.ts`, `app/src/wasm/use-astro.ts`, `app/src/data/{repository,use-calendar}.ts`.
- Tests: `app/src/domain/planning.test.ts`, `app/e2e/workspace.spec.ts`, `scripts/test-pwa.mjs`.
- Documentation and captures: `docs/{FEATURE-MAP,UI-STANDARD,TESTING,DEVELOPMENT}.md`, `design/workspace/`.

## Limits

No personal event or reminder store exists. The current astronomy ABI supplies dates and uncertainty, not event times. The planner does not optimize a multi-day annual budget or model an employer's roster. SG/MY packs span 2026–2027; Malaysian amendments and cultural observances are incomplete. The current HKO table spans 2026–2028. No new dates were inferred. Physical installations, low-end Android performance, screen readers, independent translation review and full WCAG conformance remain unverified.
