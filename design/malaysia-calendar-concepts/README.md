# Malaysia calendar design concepts

Status: **the layouts are implemented; the original images remain concepts**.
Open **Layout → Malaysia Heritage**, then choose **Red tear-off calendar** or
**Kalendar Kuda**. The experiences are described in the
[feature map](../../docs/FEATURE-MAP.md). The two reference images were generated
for discussion on 2026-12-18.

| Concept | Reference | Design intent |
| --- | --- | --- |
| Red tear-off daily calendar | [red-tear-off.png](red-tear-off.png) | One prominent civil date per page, red frame and paper texture. |
| Kalendar Kuda | [kalendar-kuda.png](kalendar-kuda.png) | A traditional Malaysian wall-calendar-inspired month grid with multilingual date details. |

The generated images contain **incorrect calendar details**, including dates,
weekdays, lunar labels and holiday claims. They are not data sources, precise
specifications, screenshots of the app, or evidence of implemented behavior.
Decorative elements and incidental text are suggestions, not new product
requirements. Use the repository's actual data and contracts for implementation.

The [implementation brief](IMPLEMENTATION-PROMPT.md) records the original scope.

## Implemented screenshots

The redesigned hanging calendar, in **Fit screen** mode: [desktop, 1440 × 900](evidence/hanging-1440.png) and [phone, 390 × 940](evidence/hanging-390.png). These Chrome production-preview captures use Simplified Chinese, light theme, Johor and 17 February 2026. The carp and 福 are decorative; dates and coverage come from the app.

Earlier production-preview Chrome captures, with Johor selected and data from the app:

| Layout | Desktop / light / English | Phone viewport / dark / Simplified Chinese |
| --- | --- | --- |
| Red tear-off | [1440px](evidence/red-tear-off-1440.png) | [390px](evidence/red-tear-off-390.png) |
| Kalendar Kuda | [1440px](evidence/kalendar-kuda-1440.png) | [390px](evidence/kalendar-kuda-390.png) |

Generate app screenshots with `npm run build:app` followed by
`npx playwright test app/e2e/heritage.spec.ts --project=production-preview`.
The reflow journey saves desktop/light and phone/dark captures of both layouts
in `test-results/`.
