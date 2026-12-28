# Five-element chart and ink styling

Open **BaZi in depth** to see [the five-element chart](../app/src/personal/FiveElements.tsx) with a complete, consistent Four Pillars result. The chart shares [natal evidence and hidden stems](../app/src/personal/baziStrengthRules.ts) with the seasonal table. An uncertain pillar or inconsistent Ten Gods field suppresses the chart. The report keeps its existing textual evidence.

Each track reads left to right in year, month, day and hour order. The first track marks visible stems, including the day master. The second marks pillars whose branch contains a hidden stem of that element. A branch contributes once per matching element and can appear on several rows. The totals are separate counts of pillars from zero to four. They carry no weight or strength score.

The day master's element starts selected. Choose another row with touch, click, Enter or Space to see the contributing pillars. For each matching branch, the arrow points to its matching hidden stem. Repeated stems in different pillars remain separate. In the synthetic `甲辰 丙寅 甲辰 甲子` example, Wood has three visible stems and three containing branches, while Earth has no visible stems and three containing branches. Metal has zero in both tracks.

[Ink styling](../app/src/personal/ink.css) uses the bundled pine landscape and chart theme tokens. The artwork accepts no pointer input. Reduced motion skips the landscape fade and brush animations. Forced colors suppress the decorative landscape and preserve position marks and selection outlines.

Run `npm run test:app -- src/personal/fiveElements.test.ts src/personal/baziStrength.test.ts src/personal/baziDepth.test.ts` for [position and interaction checks](../app/src/personal/fiveElements.test.ts) plus the underlying rules. Run `node scripts/check-chart-design.mjs` for shared palette checks. Verify browser rendering separately in both themes, all four languages and reduced motion.

## Reader appearance

The [calendar foundation](../app/src/tokens.css) owns shared type, spacing,
radii and control sizes. Change reader color values in the palette blocks
of [chartTokens.css](../app/src/personal/chartTokens.css). The dialog and
menu swatches use those same declarations. Dark palettes inherit a neutral
graphite base. The dialog then maps values to component roles. A compact
spacing override changes gaps and padding without shrinking touch targets.

Use `--pc-text` for copy, `--pc-ink` for accent, `--pc-paper` for
cards, `--pc-wash` for secondary fills and `--pc-control` for control
edges. The paired dial has its own inverse surface with
`--pc-night`, `--pc-ivory` and `--pc-moon`. Its selected title and
caption share the same foreground. The calendar background and paper
exports are independent of reader palette choices.

The [design check](../scripts/check-chart-design.mjs) resolves aliases,
checks foreground and background contrast and rejects hard-coded screen
colors in chart styles. Compare the two modes on the [palette page](../design/personal-charts/reader/palette.html)
and run [the cross-browser test](DEVELOPMENT.md#inspecting-reader-appearance).
Review the [reference captures](../design/personal-charts/reader/README.md)
and test the [appearance menu](../app/src/personal/ChartAppearanceMenu.tsx)
in all four locales. [Reader settings](MOBILE-CHARTS.md#session-and-language)
document persistence and reset behavior.

## Paired view

The [guided comparison references](../design/personal-charts/guided-reader/README.md)
cover the crane reading, two notes, moving annotation and optional question
panel. The particle control samples the same palette as the reader. Its
[canvas animation](../app/src/personal/pairGuideArt.ts) uses a static state
for reduced motion. The notes, headings, focus rings, text and guide
buttons remain live controls in each locale. The portrait is decorative.

The [two-person dashboard](PAIR-CHARTS.md#shared-date-and-dashboard) uses the
[radar](PAIR-RADAR.md) for counts and a separate day comparison for traditional
links. Colors, shapes and line styles keep the two sides distinct. The ink
landscape is decorative. The paired print figure uses a static numeric table.
In Simplified Chinese each [report](CHART-REPORT.md#reading-the-chinese-reports)
explains the result before asking readers to interpret a table.
