# PWA-MY-SG-Calendar

An offline-capable Malaysia and Singapore multicultural calendar in preview.

## Status

Local implementation, 2026-11-12: month/day navigation, HKO Chinese lunar dates
for 2026-2028, Indian national Saka and estimated arithmetic Hijri dates for
1900-2100, four UI locales,
17-region selection, Singapore public holidays, and Malaysian 2026-2027 annual
schedules with selected verified amendments. IndexedDB storage,
a scoped Workbox shell and user-controlled updates are implemented and tested in
Chrome. The owner approved the light neutral/green visual direction.

This is a partial product. Complete Malaysian special/replacement holiday coverage,
curated observances, independent language review,
screen-reader testing and installed-device acceptance remain incomplete. Incomplete
and unknown coverage are shown explicitly. The [calendar preview](https://yapweijun1996.github.io/PWA-MY-SG-Calendar/calendar/)
is published from the `gh-pages` branch by `scripts/publish-gh-pages.sh` (no GitHub Actions).
See [task status](task.md) and [evidence](docs/TESTING.md).

The owner-selected first milestone is the Chinese calendar: Gregorian + Chinese
lunar month/day views. The engineering target is 2026-2028 using HKO annual data (2028 added 2026-12-17; holidays remain 2026-2027);
Saka and estimated Hijri are now implemented. Solar terms and moon phases (R07, 1900-2100, computed by the Rust/WASM engine, shown as dates with an uncertainty flag; live 2026-12-17) are astronomy, not holidays. Full regional public holidays remain pending.

## Product intent

Bring Gregorian dates, Chinese lunar dates, Islamic Hijri dates, Indian cultural
festivals and verified regional public holidays into one calendar. Users select
Singapore or a Malaysian state/federal territory to view applicable information.
The target languages are English, Simplified Chinese, Bahasa Melayu and Tamil.
Target devices include desktop, Android, iPhone and iPad; platform support must be
proven through the acceptance matrix, not inferred from using web technology.

## Technology

| Responsibility | Current choice |
| --- | --- |
| UI | React + TypeScript |
| Build and PWA | Vite + Workbox |
| Calendar logic | Testable JavaScript/TypeScript adapters |
| Offline storage | IndexedDB |
| Static hosting | GitHub Pages preview under `/PWA-MY-SG-Calendar/calendar/` |
| Astronomy | Rust/WASM engine in a worker for solar terms and moon phases (see ARCHITECTURE); lunar, Saka and Hijri come from the TypeScript domain |
| Optional future work | PostgreSQL-backed services |

Dependencies are pinned in `package.json` and `package-lock.json`.
GitHub Actions is not in use (billing); the Pages workflow is manual-only and `npm run verify` is the local release check. The live preview is published from the `gh-pages` branch with `scripts/publish-gh-pages.sh` (see DEPLOYMENT).
See DEVELOPMENT for executable commands.

## Documentation map

| Document | Owns |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Project-specific agent constraints |
| [Feature map](docs/FEATURE-MAP.md) | User journeys, screen layout, calendar and regional holiday logic, and coverage limits |
| [PRD](docs/PRD.md) | Requirements, proposed release scope and open product decisions |
| [Requirement checklist](REQUIREMENT.md) | Acceptance examples and the smallest complete change for each user task |
| [Architecture](docs/ARCHITECTURE.md) | Implemented boundaries, state ownership and remaining proposals |
| [Data contract](docs/DATA-CONTRACT.md) | Date, holiday, source and coverage semantics |
| [Data sources and methods](docs/DATA-SOURCES.md) | Chinese-first scope, selected method and source verification |
| [UI standard](docs/UI-STANDARD.md) | Calendar interaction, accessibility and PWA UX acceptance |
| [Desktop and mobile layout guide](UIUXLAYOUT.md) | Screen diagrams, layout trade-offs and tasks for evaluating the design |
| [Testing and release](docs/TESTING.md) | Requirement checks, evidence and release readiness |
| [Development](docs/DEVELOPMENT.md) | Workflow, coding conventions and roadmap |
| [Completion tasks](task.md) | Actionable backlog, dependencies, decision gates and completion evidence |
| [Skills and evidence](docs/SKILLS-AND-EVIDENCE.md) | KB research, user preferences, applicability and references |

## Getting started

Use `npm ci`, then `npm run dev:app` for the local app. Run `npm run check:app`
and `npm run build:app` to validate the application. `npm run build` and
`npm run check` continue to build/check the documentation website. See
[Development](docs/DEVELOPMENT.md) for runtime requirements and preview commands.

Run `npm run data:build` to reproduce packs from pinned sources,
`npm run test:browser` for Chrome journeys and `npm run test:pwa` for real
N-to-N+1 updates and offline launch. These tests do not establish installed-device
or screen-reader support.

Code and original icons: [MIT](LICENSE). HKO and MOM data retain separate terms;
see [data sources](docs/DATA-SOURCES.md). Dependency notices are generated into
`app/public/THIRD-PARTY-NOTICES.txt`. The project owner is the data-maintenance owner.
