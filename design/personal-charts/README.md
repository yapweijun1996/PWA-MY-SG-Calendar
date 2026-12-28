# Personal charts · visual anchors v1

For the subsequent reader palette, hierarchy and paired controls, see the
[palette review](reader/README.md) and the [guided reader and pair board](guided-reader/README.md).

Design review · 2026-12-26 · proposed for [R08](../../docs/PRD.md#r08-personal-charts).
[Open the local gallery](index.html) or select a full-size image below.
These are built-in Codex Image Generator mockups with illustrative content.
They demonstrate layout and hierarchy only. No image is a reference chart, an
approved screen, a browser screenshot or evidence of privacy or calculation accuracy.
The [prompts](PROMPTS.md) record the image passes.

The [local synthetic preview](../../docs/DEVELOPMENT.md#local-chart-preview)
uses live DOM controls and positions calculated by Rust. Its desktop table
also compares visible stem elements and Ten Gods. The [pine landscape](../../app/src/personal/pine.webp)
is an original Codex Image Generator illustration, encoded at 1080 px for the
preview. The seal, chart labels, selection indicators and stellar diagram are
rendered separately. See [browser evidence](../../docs/TESTING.md#local-chart-preview-2026-12-26).

| Frame | Review question |
| --- | --- |
| [01 · Unknown time](unknown-phone.png) | Before calculating, can a reader see which results require an hour? |
| [02 · BaZi](bazi-phone.png) | Can the reader compare the four columns and identify which pillar the detail describes? |
| [03 · Zi Wei](ziwei-phone.png) | Can a reader pick a palace, read its stars and find a list alternative on a phone? |
| [04 · Large screen](ziwei-desktop.png) | Can a reader move between palaces without losing their location in the chart? |

## Reader and flow

A MY/SG calendar reader wants to explore a traditional chart in private, often
on a phone. They may know only a birth date. Make uncertainty visible **before**
the calculation. The primary action is to inspect a pillar or palace and learn
where it came from. Avoid forecasts, auspicious scores and sign-up prompts.

```text
Almanac -> Personal charts -> Example picker [first local milestone]
                          -> Empty form [future opt-in only]
       -> Review date, local clock and zone -> Choose chart and calculate
               |-> BaZi tab -> pillar -> term, rule and limitations
               |-> Zi Wei tab -> grid or list -> palace -> placement evidence
       -> Edit -> invalidate both charts -> review again
       -> End -> clear private session -> restore the original Almanac context
```

The four screens show **separate states**. Frame 01 deliberately omits time.
Frame 02 represents a different, known-time example. Frames 03 and 04 illustrate
the same selection at two widths. Never treat them as the result of frame 01.
In the prototype, Edit selects another synthetic case. In a future private
session, Edit retains the input draft and discards all results.

### Entry and state transitions

- Preserve the existing four navigation destinations. Add one secondary action
  inside Almanac only once enabled. Show user-controlled End throughout. Back to
  Almanac also ends the session. Explain that effect before starting.
- Group place, local zone, Gregorian date, then known local time or explicit
  unknown. Do not preselect either time answer. Show a read-only review summary,
  mode and scope before Calculate. Never infer the birthplace from the calendar
  region. A repeated local minute requires an explicit occurrence.
- Request one calculation at a time. Selecting a never-computed tab shows its
  prerequisites and an explicit Calculate action. A tab switch alone sends no
  input. Restore the last selected item for a completed method on the current
  input revision. During work allow cancellation. End always takes precedence.
- Keep methods, rule revision, calendar source and uncertainty one disclosure
  away. State what changed at a boundary, which fields depend on it and which
  choice can resolve the issue. A diagram or seal never conveys a validity level.

| State | Visible response and recovery |
| --- | --- |
| Empty or invalid | Explain required fields. Link an error summary to each field. Retain valid values only within the open draft. |
| Example | Keep the 示例 label in the heading and accessible name through all views. Never carry its date into a blank form. |
| Unknown time | Offer partial BaZi. Show “时辰未知，无法确定时柱” and withhold any other unstable fields. The Zi Wei tab explains “紫微斗数需要出生时辰” and offers Edit. |
| Uncertain transition | Show “接近交节，月柱暂无法确定” with evidence. Do not silently switch schools or force a choice between two guesses. |
| In progress or cancelled | Announce the busy region once. Cancel returns to review without rendering stale data. Never show the previous person's chart behind a loader. |
| Available, empty or unsupported | A verified empty palace says “无主星”. An unresolved result gives a specific reason. Never substitute zero, a blank square or an invented star. |
| Offline or incomplete bundle | Cached compatible assets work locally. For a missing method show Retry and Return. Failed network, corrupt bundle and unavailable coverage have distinct messages. |
| Update or leave | Offer Later for a waiting update. State that Update ends the session. End returns focus to the entry action. Restoring a page from history starts empty. |

## Layout contract

| Width in CSS pixels | Composition |
| --- | --- |
| 320–640 | Full-width header, two result tabs, chart, inline selection detail, method disclosures. Start with a readable list when four columns do not fit. Keep End reachable above the soft keyboard. |
| 641–960 | Center a bounded chart with detail below. In a short landscape viewport prioritize the selected item and a return-to-chart action. Do not let a floating panel obscure the palace ring. |
| 961 and wider | Use a chart and a 320–360 px inspector when space permits, otherwise stack. Keep both headings and selection in sync. Preserve the same controls, including list mode, even when the concept image omits them. |

- **Zi Wei.** Twelve buttons around a central 2×2 region in a 4×4 grid. Keep
  the branch-to-position map fixed for the reviewed method. Use an ordered
  list of buttons in a predictable reading order and CSS placement. One source
  of data drives grid and list. Provide full palace, branch, life/body markers,
  and all star names in the inspector. A selected button has a visible mark,
  a contrasting boundary and programmatic state. Keep the center for method,
  bureau and example status. Ornament yields to content.
- **BaZi.** Use a real table with row and column headers. Make the column
  heading a button. Highlight the selected column with a bar, text and tint.
  Offer a stacked reading order at high zoom. Keep color decorative unless a
  reviewed mapping and text equivalent exist. Use neutral ink otherwise.
- **Detail.** Default to the known day pillar or life palace. If unavailable,
  lead with the reason. Show the item name, facts, derivation and supporting
  method in order. Previous and Next follow the same order as list mode. A
  disclosure expands in place and never covers its trigger.
- **Input and access.** Use labelled controls at least 16 px for text entry,
  44 px target dimensions, safe-area padding, 200% text and narrow reflow checks.
  Keep logical focus order and a visible ring. Left/Right moves tab focus,
  Enter/Space activates. No automatic computation on focus. Announce changed
  selection concisely, without reading birth details into a live region.
- **Appearance.** Follow the [existing tokens](../../app/src/tokens.css) for
  foreground, background, accent, mint, focus, borders and spacing. Pine ink,
  warm paper and a small seal evoke a printed almanac. Brass lines and clouds
  carry no information. Use local CJK serif fallbacks only for display glyphs.
  In dark mode use semantic dark tokens and omit low-contrast decoration.
  Reflow long English, Malay and Tamil labels into the list before shrinking
  them. Never use PNG text as the implemented UI.

## Interaction references

| Pattern | Adoption and limit |
| --- | --- |
| [GOV.UK date input](https://design-system.service.gov.uk/components/date-input/) | Separate labelled fields suit a remembered date. Respect locale order, preserve a date-only value and validate the complete date. |
| [WAI tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Manual activation separates keyboard navigation from switching charts. Calculation requires its own action. |
| [WAI two-header tables](https://www.w3.org/WAI/tutorials/tables/two-headers/) | Use row and column scope for stem/branch comparison. Palace spatial positions need their own linear reading mode. |
| [WAI modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | For a blocking discard warning, contain focus, support Escape and return focus on dismissal. Keep ordinary details inline. |

## Handoff

Review each frame separately as accept, change or reject. Only explicit acceptance
makes a frame a visual reference for implementation. The [calculation contract](../../docs/PERSONAL-CHARTS-ARCHITECTURE.md)
owns values and errors. The [parallel plan](../../docs/PERSONAL-CHARTS-PLAN.md)
owns verification. Check the implemented experience at 320, 390, 768 and 1440 px,
both themes, large text, keyboard, four locales, installed devices and screen
readers. Verify private-session termination and offline behavior independently.

## Visual review record

**OWNER_REVIEW · v1 · 2026-12-26.** Subjective self-review of the four images
and interaction specification together. The first Zi Wei pass showed thirteen
principal star labels. The revision includes 廉贞 on both screens. The full set
of names now fits. Their positions remain illustrative. Never promote the
placements, sample colors, clock values or decorative center into rule fixtures.

| Criterion | Points | Evidence or reservation |
| --- | --- | --- |
| Task | 14/15 | The review screen explains both outcomes and offers a single available action. Known-time input is specified only. |
| Navigation | 9/10 | Shared tabs, End and Almanac return. Edit changes position between screens and should be standardized. |
| Hierarchy | 14/15 | The table or palace ring leads, with selected detail immediately adjacent. Short screens may require scrolling. |
| Layout | 9/10 | Shared rules keep dense cells legible. Desktop uses spare width for detail. |
| Typography | 8/10 | Large stem and branch glyphs. Check similar glyphs such as 巳, 已 and 己 with real fonts. |
| Feedback | 8/10 | Unknown-time feedback is visible. Cancel and timeout still need interactive validation. |
| Adaptation | 8/10 | Phone stacks the inspector. Tablet and long translations have specifications only. |
| Accessibility | 8/10 | Text labels and list entry support orientation. Implement the additional non-color selection mark and test keyboard use. |
| Trust | 5/5 | Example seals and explicit hour dependency are visible. No claims of fulfilled predictions. |
| Craft | 5/5 | Repeated linework, restrained seals and ink hierarchy keep both charts visually related. |

Total 88/100. Approval is pending. Align Edit in the shared header, use real
localized text and retain the list switch at every width. Do not rely on the
plotted stars or center engraving to convey calculation facts. No interaction,
contrast, installed-device or assistive technology result follows from this score.
