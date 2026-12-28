# Calendar UI and PWA Standard

Status: v1 visual direction APPROVED by the product owner on 2026-11-12.
Baseline: 2026-11-12. Based on the project's selected PWA and visual-design Skills;
their private research records are not part of this public website.

## Local workspace redesign (not release approval)

The implemented layout is described in the [feature map](FEATURE-MAP.md).
Use `app/src/tokens.css` for semantic colors, typography, spacing, motion and
panel dimensions. Vite reads the light background token for the launch surface.
The app uses local font fallbacks; it does not load remote fonts. Day markers
use squares for holiday records, diamonds for festivals, solid circles for solar
terms and rings for moon phases. Presentation order is public/observed holidays,
cultural observances, solar terms and moon phases, preserving region order within
each category. The first two markers are followed by a remaining count. Compact
cells omit the text, not the accessible names or the corresponding day records.
In Fit screen a name is printed only when the measured cell has room for it, clamped
to one or two lines; a row never grows past the screen to show a name.
The day view retains source details even when a display layer is off. An identical
cross-border title may appear once in the phone summary; each jurisdiction retains
its own classification, record, coverage and attribution in the expanded view.

The calendar uses a five-row minimum and a sixth week when the month requires it.
The desktop navigation defaults to 64px at 961–1359px and 200px above that range;
a manual toggle takes precedence. The inspector is normally 320–360px. A narrow
window with explicitly expanded navigation may use 292px for the inspector.
Above 640px and up to 960px the expanded day is a right drawer. At smaller widths
it is a bottom sheet. Both use native dialog focus containment and restoration.
The comparison and planner controls must never generate official holidays.

## Calendar and personal chart previews

[Calendar tokens](../app/src/tokens.css) supply typography, spacing, control
dimensions and the calendar palette. [Chart tokens](../app/src/personal/chartTokens.css)
own the reader palettes and map their values onto the same roles within the
dialog. Amber, Iris and Rose each support light and dark surfaces. The default
is roomy Amber following the calendar's initial light or dark mode. Reader
[preferences](MOBILE-CHARTS.md#session-and-language) can override these choices.
The [shared controls](../app/src/personal/chartControls.css) use common focus,
selection and disabled cues across BaZi, Zi Wei and Couple. Native date fields
retain the browser's locale-specific appearance.

Use a separate year, month and day for birth input, with a system picker for
Gregorian dates and an explicit checkbox for lunar leap months. Keep the
timeline's target date distinct from the reviewed birth date and the general
calendar's current selection. The [mobile workflow](MOBILE-CHARTS.md) describes
responsive limits, offline states, the encrypted vault and the print palette.
The [visual anchors](../design/personal-charts/README.md) are design references.
Use the [live light and dark comparison](../design/personal-charts/reader/palette.html)
to review each palette and [the regression check](DEVELOPMENT.md#inspecting-reader-appearance)
to exercise touch selection and color isolation.

The [chart home](MOBILE-CHARTS.md#chart-home) uses the [moonrise illustration](../design/personal-charts/chart-home.md)
as a decorative background with a separate live title and date. Its three
method buttons use the shared paper and theme roles. They stack below 951 px.

The [element figure](CHART-VISUALS.md) and [two-person comparison](PAIR-CHARTS.md)
pair visible selection with button state and a text detail. The comparison
uses the same date controls for either person. Keep all four row and column
headers in the matrix, with a locally readable description for each cell.
The [paired panels](../app/src/personal/PairPanels.tsx) place the summary above six controls
in two wide rows or three narrow rows below the day summary and [radar](PAIR-RADAR.md).
The two sides share their order, ink and seal colors, and distinct radar
markers. The dashboard places the landscape outside text. Reduced motion
suppresses the seal, radar and panel entrance effects. On narrow screens
a keyboard-accessible shortcut skips the chart and focuses the tools. Only one detail view
is visible at a time. Keep example labels visible in both screen and
print tables. The print sheet uses the shared paper palette and pine
landscape. Its privacy options and confirmation controls stay off paper.
The optional [crane cover](../design/personal-charts/couple-cover.md) uses
real headings and a decorative illustration. Keep the opening exercise
readable without the image. The four-topic selector shows one topic at a
time on screen and four blocks on paper. The ten-year table preserves the
order of the two people and replaces interactive controls with plain rows
in the report. The book contents use the home landscape with live text,
numbered buttons and a progress indicator in single-chapter mode. The
EPUB shelf jacket reuses the crane illustration with pine cloth, gold
rules and a binding motif. It contains no personal labels.

The December 27 refinement aligns the calendar view switch, weekday bar,
selected day, heading ink and mobile navigation with the same theme roles.
Month, week and year switches retain 44 px hit areas. Localized phone legends
can use two columns. The chart header groups device/example choice and
encrypted profiles. Results place timeline and report side by side when they
fit. Opening either expands the panel across the row. In a short landscape
viewport the header scrolls with the page and setup controls share a row
when space permits.

## Approved direction v1 (historical reference)

Preview source: `design/preview.html`; anchors: `design/calendar-v1-390.png`,
`design/calendar-v1-768.png`, `design/calendar-v1-1440.png`. These are local review
artifacts, not public-site pages. Sample content is explicitly labelled. Owner
feedback: "采用此方向（推荐）". This approves the direction; runtime accessibility
and installed-device acceptance still require their own evidence.

The primary job is selecting a civil day and understanding its lunar label and
source. A month grid is the main surface; day/source detail is adjacent on desktop
and follows the grid on mobile. Approved defaults: light theme, Monday week start
(configurable), English initial locale with four-language selection. No region
selector until region-dependent data is implemented.

| Reference pattern | Application and limit |
| --- | --- |
| [WAI date-picker grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) | One tab stop within the grid; arrows, Home/End and Page Up/Down move focus. This is an inline calendar, not a modal date picker; do not copy its focus trap. |
| [GOV.UK date input](https://design-system.service.gov.uk/components/date-input/) | Explicit labels for a known-date jump; month browsing remains the main interaction for exploratory use. |
| [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) | Readable text and alternatives to visual cues; actual installed-device acceptance is separate. |
| [WCAG target sizes](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | Aim for 44px main controls; preserve reflow and usable date cells at narrow widths. |

Keyboard specification: arrows move by 1/7 civil days, Home/End to week edges,
Page Up/Down by a month, Shift+Page Up/Down by a year; Enter/Space selects. Focus
and selection are separate. Today selects regional today even outside data coverage,
where a typed unavailable state is shown. Settings uses a labelled native dialog,
Escape closes and restores focus. Date/region/locale changes retain user context.

Agent self-review (subjective design rubric, not runtime or owner approval):

| Criterion | Score | Evidence/limitation |
| --- | --- | --- |
| User purpose | 13/15 | Month grid dominates; selection reveals date/source detail. |
| Information architecture | 9/10 | Calendar, detail, language and settings; no unrelated dashboard. |
| Visual hierarchy | 13/15 | Month then dates, selected day, provenance. |
| Spacing/density | 9/10 | Consistent spacing; desktop two columns, mobile stacked. |
| Typography/content | 8/10 | Readable major text; compact lunar labels require real-language testing. |
| Feedback/recovery | 8/10 | Selection and unavailable-data sample; production states specified above. |
| Responsive | 9/10 | 390/768/1440 captures inspected; no horizontal overflow. |
| Accessibility | 8/10 | Labelled controls and visible focus; full grid and screen-reader tests pending. |
| Trust | 5/5 | Preview/sample status and calendar-versus-holiday distinction explicit. |
| Consistency | 4/5 | Restrained neutral/green palette and reused controls. |

Total: 86/100, agent self-review. Owner accepted the direction on 2026-11-12. The preview
demonstrates layout only; its toolbar and language choices are illustrative.

First milestone: Gregorian + Chinese lunar calendar, per the owner's Chinese-first
direction. Build month/day navigation and source/range visibility first; regional
holiday selection and other calendar methods are later flows. Do not display
unimplemented selectors or imply those later capabilities already work.

The main task is to understand a date and its applicable local holidays.
Prioritize region + month, the calendar, selected-day details, then provenance and
settings. Avoid imposing an ERP sidebar or KPI-card dashboard on this task.

Proposed screens: month calendar, day/event detail, region selection, and settings
with language/data availability/update information. On small screens, retain
legible day cells and move long event descriptions to an accessible detail view.
Do not hide the selected region or imply that a cultural badge means a day off.

## Interaction acceptance

- Today, previous/next month and day selection are operable by keyboard and touch.
- Region switching updates applicability and does not retain stale region results.
- Locale switching retains context and handles longer Malay/Tamil labels.
- Keyboard focus, selected day and today have distinct non-color-only cues.
- Define calendar-grid keyboard behavior before implementation; manage focus when
  opening/closing detail dialogs and when changing months.
- Announce relevant date/selection changes without excessive screen-reader noise.
- Source/status details are reachable without hover and remain readable offline
  when included in the cached pack.

## States

Design initial selection, loading, covered/no events, incomplete coverage, offline
cached, offline uncached, stale pack, source conflict, storage unavailable, update
available, updating and update failed states. Unknown data must never look like a
verified empty day. Errors should state what happened and a useful recovery action.

## PWA acceptance inherited from the selected Skill

- Treat iPhone installed behavior as a primary target. Use safe areas for all
  affected controls/overlays and an intentional opaque, theme-aware top surface.
- Match manifest, launch appearance and app chrome. Test light/dark coherence if
  both themes are implemented. Avoid horizontal overflow.
- Offer updates explicitly, show immediate loader feedback, prevent duplicate
  activation and reload only after the update transition is ready.
- Define offline capability by actual cached coverage and show failure recovery.
- Smart hide/reveal top bars apply only where meaningful scrolling exists;
  contextual scroll-to-top applies to long screens, not automatically to a month grid.
- Target approximately 44x44 CSS-pixel primary controls; preserve readability,
  visible focus and reduced-motion behavior.

These are project applications of `pwa:product-standard`; its canonical procedure
remains in KB. See the testing matrix for required evidence and unrun states.

## Visual design workflow

For each visual amendment, start with a screenshot of the affected state
using synthetic data. Before changing the UI, use Codex Image Generator to
produce an **after** image of that state. Show the intended change in
context, including the relevant small screen, dark theme and interaction
states. Keep the current screenshot, intended result and review status
distinct. For a further design change, generate a revised target first.

Build against that target using shared roles and live controls. Keep chart
calculations, translated content and accessibility semantics in code. Generated
text and images cannot establish facts or replace interactive elements.
Compare matching browser captures against the target. Record deviations,
check keyboard and touch behavior, then keep a reproducible reference with
the owning design notes. See the [reader comparison](../design/personal-charts/reader/README.md) and
[guided comparison references](../design/personal-charts/guided-reader/README.md).
The historical v1 calendar direction remains separate from reader drafts.

Use a small consistent spacing/type system, plain action labels and deliberate
density. Review real desktop, tablet and mobile screenshots; machine checks cannot
establish visual quality. The canonical UI workflow owns any detailed scoring.

Accessibility target: WCAG 2.2 AA, with keyboard, focus, contrast, zoom/reflow,
text sizing and screen-reader journey checks. This is a target, not a conformance
claim. See [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/).
