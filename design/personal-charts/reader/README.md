# Reader appearance and hierarchy

Local preview review, 2026-12-28 (MYT). [R08.29](../../../docs/PRD.md#r08-personal-charts).
The three directions under review are an editorial reader, a step-by-step
guide and a side-by-side question board. The shared controls below are in
the app. The three alternative layouts and the simulated guide remain
design studies. No provider, voice capture or API key is involved.

## Live palette review

Open [the comparison page](palette.html) directly in a browser. It imports
the real [base](../../../app/src/tokens.css), [reader palettes](../../../app/src/personal/chartTokens.css),
[shared controls](../../../app/src/personal/chartControls.css) and [pair styles](../../../app/src/personal/pair.css).
Refresh it after editing those styles. No app build or saved profile is
required. A change to the palette or density updates both panels. The
example, disclosure and summary are local to this design page.

The footer reads the rendered title, body, secondary text, primary button
and highlighted answer against their backgrounds. Expand it for the ratios.
These samples complement the full token check in `npm run check`. They do
not establish accessibility conformance. This Simplified Chinese review
page is separate from the four-language app and its offline cache.

## Targets and actual screens

| Surface | Earlier build | Generated target | Revised build |
| --- | --- | --- | --- |
| First answer | [Generic opening](before-dark.png) | [Reader and appearance](reader-anchor.png) | [Both chart findings](reader-dark.png) |
| Palette controls | [Narrow choices](before-settings.png) | [Menu on the right](reader-anchor.png) | [Full-width choices](sample-settings.png) |
| Paired selection | [Faint topic under the symbols](before-dial.png) | [Topic above notation](dial-anchor.png) | [Legible topic and smaller symbols](sample-dial.png) |

The two targets were produced with Codex Image Generator using prior
reader captures. Generated names, pillar labels and positions can be
wrong. In particular, the reference dial repeats day labels where the
year and month belong. The live controls show all four distinct positions
and the calculated symbols. The browser uses real translated text, a
scrollable menu when height is limited, a normal focus outline and reduced
motion support. The view exposed behind the menu varies with scroll position.

## Reproduce

Use the [private preview](../../../docs/DEVELOPMENT.md) at `/#pair`.
The synthetic inputs are Johor Bahru, 1992-06-18 at 09:20 and Singapore,
1994-11-29 at 15:45, both on the local civil clock without solar adjustment.
At 390 × 844, start with no assumptions, simple detail, Amber and roomy
spacing. Capture the first answer on [paper](reader-light.png) and graphite.
Open the [palette](reader-settings.png) and capture the [day selection](reader-dial.png).
The day signs occupy opposite positions while
the hour signs form a listed pair. Neither observation establishes consent
or real-life compatibility.

The menu and dial comparisons in the table use the built-in sample pair
on both sides of the revision. The sample has different day pillars from
the manual input above. Run the [appearance regression](../../../docs/DEVELOPMENT.md#inspecting-reader-appearance)
to check both lines on each selected button, the active swatch, all three
chart tabs, keyboard dismissal and the comparison page.

## Brief for the next visual revision

1. Capture the affected state with synthetic inputs and describe the issue.
2. Generate an after image **before editing**. Keep the device dimensions
   and text length representative. Specify the new hierarchy, selected and
   focused elements, palette roles, spacing, sticky controls and safe areas.
   Include dark and narrow layouts. Use a fresh image for a new change.
3. Build with [shared tokens](../../../docs/CHART-VISUALS.md#reader-appearance)
   and real controls. Check simple and advanced modes, all palettes,
   spacing choices and four languages. Compare a matching browser capture
   to the target and explain any deliberate differences.
4. Record product approval separately. A mockup or screenshot cannot
   approve a change, verify calculations or establish user comprehension.
