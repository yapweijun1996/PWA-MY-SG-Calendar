# Implementation brief: Malaysia heritage calendar designs

Implement two visually distinct, usable calendar experiences in this repository,
guided by the concepts below and the existing calendar functionality. The images
are visual inspiration, not accurate calendar data or implemented screenshots.
Do not copy their dates, weekday positions, lunar labels, holiday claims, sunrise
times or other incidental text into the product.

## Read and understand first

- Follow the repository's `AGENTS.md` and applicable instructions. Read
  `docs/PRD.md`, `docs/FEATURE-MAP.md`, `docs/DATA-CONTRACT.md`,
  `docs/DEVELOPMENT.md`, `docs/TESTING.md`, and the relevant existing code.
- Inspect `app/src/layouts.ts`, `app/src/LayoutSwitcher.tsx`,
  `app/src/Heritage.tsx`, `app/src/App.tsx`, the calendar grid, date and holiday
  domain modules, localization, preferences, and existing browser tests before
  deciding how to integrate the designs.
- Visual references: `design/malaysia-calendar-concepts/red-tear-off.png` and
  `design/malaysia-calendar-concepts/kalendar-kuda.png`. Both are AI-generated
  concepts with inaccurate example data. Treat typography, texture and decoration
  as adjustable design cues; prioritize clarity, usability and faithful data.

## Desired experiences

1. **Red daily tear-off calendar.** Create a genuinely distinct single-day view,
   inspired by the red Chinese tear-off wall calendars familiar in Malaysia. Show
   a prominent Gregorian day, month, year and weekday, with available Chinese
   lunar date, relevant events and source/coverage information clearly organized
   underneath. Use red and warm paper-inspired styling, with tasteful page-edge
   detail. Provide accessible previous/next day and Today controls; preserve the
   selected date across layout changes. Do not invent almanac auspiciousness,
   zodiac advice, sunrise/sunset or unverified claims to imitate the illustration.
2. **Kalendar Kuda.** Make this a visibly distinct Malaysian wall-calendar-style
   monthly view, not just a palette change: strong month heading, legible
   seven-column grid, large dates, appropriate secondary calendar labels and
   regional holidays. A horse motif may be decorative; do not assign it to race
   dates, display lottery results or assert school holidays without verified data.
   Keep chosen week-start behavior and accessible keyboard/date selection.
3. Integrate both into the existing layout/style chooser in a discoverable way.
   Retain other layouts and support existing saved preferences and migrations.
   Do not assume the concept images specify desktop behavior: design a responsive
   presentation for phone, tablet and desktop, including dark mode and text zoom.

## Data and product constraints

- Reuse the existing authoritative date, data, region, localization and selection
  flows; do not duplicate business rules or hard-code the sample dates. Maintain
  date-only identity across timezones and retain the existing month navigation
  and selection semantics where applicable.
- Keep cultural observances, official public holidays, observed dates and calendar
  conversions distinct. Respect region/year coverage and expose incomplete,
  unknown, unavailable, stale and estimated states rather than inventing dates.
  Arithmetic Hijri is an estimate, not a locally confirmed religious date; the
  existing Saka calendar is not a Tamil religious calendar.
- Preserve support for `en`, `zh-Hans`, `ms`, and `ta`, stable event IDs,
  regional filtering, data-source disclosures, offline use, user-controlled
  updates and existing accessibility behavior. Avoid relying on color alone.
- Use existing data sources and assets where possible. No third-party reference
  artwork or branding should be copied without appropriate rights.

## Acceptance and delivery

- Both designs are accessible through the UI, genuinely different in structure,
  and remain usable at narrow and wide widths, in both themes, and in all four
  locales. Date navigation, Today, focus, touch targets and screen-reader labels
  must be usable; reduced-motion preferences must be respected.
- Verify relevant date boundaries, unavailable/incomplete data, region changes,
  locale changes, persistence and any changed interactions with meaningful
  focused tests and browser checks. Cover existing layouts and preferences for
  regressions. If PWA/offline/update surfaces change, follow the applicable
  requirements in `docs/TESTING.md`, including real offline launch and the
  N-to-N+1 update where relevant.
- Run `npm run verify` locally, diagnose failures, and report actual outcomes and
  limitations. Report automated browser evidence separately from installed-device
  and screen-reader evidence; unrun checks are NOT RUN. Update the owning project
  documentation for implemented behavior and preference/interaction changes.
- GitHub Actions is not used. Do not dispatch or enable workflows, publish the
  site, or use hosted CI. Do not overwrite unrelated user work. Return a concise
  summary of changes, screenshots or other visual evidence, checks and remaining
  limitations.
