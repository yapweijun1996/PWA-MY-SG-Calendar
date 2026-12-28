# Two-person BaZi report · First-time reader UX audit

**27 December 2026 · Review only · 14 open findings**

A first-time reader has to interpret chart terminology before finding practical guidance. Start with a plain-language takeaway and a clear next step. Keep the full chart available for readers who want to check the reasoning.

## Scope and evidence

This report consolidates the walkthrough and visual review of the Simplified Chinese pairing flow. It covers the [two-person research preview](PAIR-CHARTS.md) (R08.11–R08.25, PC-11), including the [five-element comparison](PAIR-RADAR.md) (R08.13). It does not describe the public calendar build.

- **Live walkthrough** — Entered both profiles using local clock time, kept the default late-night rule and opened the report. Both lunar dates and day pillars matched the supplied screenshot. Both charts showed four counted pillars. Switching from visible to hidden stems and selecting Water and Wood updated the details.
- **Visual review** — Inspected the top, topic grid and cross-table in a 760 × 828 dark-theme browser view. Compared the opening section and radar with the supplied wide light-theme screenshot. No personal birth details are included here.
- **Limits** — Reader difficulties below are hypotheses based on the interface. No participant study, physical phone test, screen-reader test, contrast measurement or independent calculation review was performed. The proposed checks have not been run.

Priorities reflect impact on first-time reading. P0 affects the main reading path, P1 affects interpretation or navigation, and P2 affects visual clarity. These are design priorities, not production incident ratings.

## P0 · Make the first reading useful

### UX-01 · Profile information pushes the takeaway down

The opening repeats navigation, offline and installation controls, tabs, the report title, two full profile cards and a calculation setting. In the narrow view, the day-pillar section starts about 490 pixels down. Practical context only begins near the bottom of the first screen.

**Proposed check** — At the reviewed size, show a short takeaway and one next action without scrolling. Use a compact profile row. Both people remain identifiable and each profile can still be reviewed and edited.

### UX-02 · The opening conclusion assumes prior knowledge

The largest text shows 己丑 and 癸卯. The heading says “日柱未见合冲刑害” and the line underneath repeats “未见以上关系”. Readers may mistake the absence of a listed relation for a verdict about their relationship.

**Proposed check** — Lead with one everyday topic and a question the couple can discuss. Explain that this comparison found none of the listed day-pillar relationships. Preserve the evidence and avoid a compatibility score or prediction.

### UX-03 · Twelve equally prominent choices compete for attention

The two-column grid gives the same weight to 恋爱与婚姻总结, 两封信, 婚后与家庭, 每月日历, 相处深读, 双人问卷, 双方命盘解读, 恋爱安全感, 婚后生活与开销, 紫微合盘, 大运与婚期 and 合盘报告. The grid offers little indication of where to start.

**Proposed check** — Give the summary a clear starting action. Group the remaining entries by reader goal, such as understanding each other, planning daily life and examining chart evidence. Confirm all twelve destinations remain reachable.

## P1 · Explain the evidence and guide navigation

### UX-04 · The late-night rule looks like a required decision

“晚子时规则” appears above the result even with both profiles complete. The selected wording assumes readers know how day and hour stems are calculated.

**Proposed check** — Put the rule in an expandable calculation settings section. Explain when it matters, show the current choice and preserve the existing default. A reader can continue without changing it.

### UX-05 · Technical labels can sound like personal judgments

The opening uses 偏财 and 七杀 alongside everyday interpretations. The terms appear before a beginner knows what the comparison measures or why it differs by direction.

**Proposed check** — Present each person's perspective in everyday language first. Make the technical label, comparison direction and explanation available together. Keep suggestions conditional and distinguish them from chart observations.

### UX-06 · The two counting modes lack an immediate explanation

The radar offers 明干 and 藏干. Switching modes changes the numbers for the same people. The selected detail explains the current calculation, but the toggle alone does not explain the difference.

**Proposed check** — Explain both modes next to the control. Keep the selected element when switching and update the counts, sources and explanation together. Verify both directions.

### UX-07 · Radar shape can be mistaken for a rating

Counts, two outlines and “4/4” appear together. A reader may infer that a larger area or greater overlap indicates a better match. The source details explain counting but leave that question open.

**Proposed check** — State near the chart that the axes count occurrences, that 4/4 describes pillar coverage and that area and overlap do not measure relationship quality. Retain the distinct line styles, symbols and numeric values.

### UX-08 · The cross-table gives empty matches the same affordance as findings

Many cells display only “·” inside button outlines. The highlighted day-pillar cell in the reviewed view shows a dot and the detail below says “未见以上关系”. The reader has to connect the rows, columns and legend to understand the result.

**Proposed check** — Summarize meaningful matches before the optional matrix. Explain the dot and identify the two compared pillars in the selected detail. Keep empty results inspectable and distinguish them from unavailable data.

### UX-09 · Similar entry labels obscure the destination

“双方命盘解读” appears near the opening and again in the topic grid. “相处深读”, “恋爱与婚姻总结” and “合盘报告” also sound like plausible places to read the main result. Destination equivalence was not tested.

**Proposed check** — Verify where each entry leads. Use consistent names for shortcuts to the same content and short descriptions for distinct destinations. A reader can distinguish the overview, individual readings and full report before opening them.

### UX-10 · The long report provides little orientation

While viewing the lower matrix, the persistent header still offers global controls such as 首页 and 结束. The current report section and route back to the summary are unclear. Leaving the pairing flow can clear the current pair according to the entry notice.

**Proposed check** — Provide an in-report route back to the summary and a visible current section. Verify that moving among sections preserves both profiles and that the fixed header leaves destination headings visible.

## P2 · Improve visual hierarchy

### UX-11 · Repeated borders make unrelated elements look equally important

Profile cards, topic controls and individual matrix cells all use outlines. In the topic area, adjacent borders dominate the grouping.

**Proposed check** — Use spacing and headings to group related material. Reserve stronger outlines for interactive controls and selected states. Check that removing decorative borders does not obscure keyboard focus.

### UX-12 · Text styles do little to distinguish actions from explanations

In the dark view, several headings, descriptions and action labels share similar light green text. The technical pillar names attract more attention than the practical interpretation.

**Proposed check** — Establish distinct styles for the main takeaway, section titles, supporting evidence and actions. Verify that the hierarchy remains readable without color.

### UX-13 · Dark surfaces have weak visual separation

Several panels and the surrounding dark green background look similar in the reviewed view. This is a visual observation. No contrast failure has been established.

**Proposed check** — Review adjacent surfaces and measure text, control boundaries, focus and selected states in both themes. Record actual contrast values before claiming accessibility conformance.

### UX-14 · Repeated findings increase reading effort

The opening and later summary both refer to the same family and daily responsibility example. Long strings of pillar names and technical relationships appear alongside the practical point.

**Proposed check** — Give the opening a short summary, the topic section a concrete example and the evidence section the full calculation. Remove repeated sentences while retaining access to the [interpretation and uncertainty notes](PAIR-INTERPRETATION-REVIEW.md).

## Suggested follow-up test

1. Ask a first-time reader to explain one takeaway and find the next action within ten seconds. Record their wording and elapsed time. This is a proposed target, not a measured result.
2. Ask what 4/4 means, whether radar overlap measures compatibility and how to find the sources for one element.
3. Ask the reader to inspect a matrix cell, return to the summary and edit one profile without losing the other.
4. Repeat at phone and desktop widths in both themes, then check keyboard navigation and screen-reader announcements separately. Record device and browser evidence separately from participant feedback.

Preserve the existing visual identity, local processing, user control over saved data and access to detailed evidence. Keep the [overview](PAIR-OVERVIEW.md) distinction between chart observations and explicit answers to exercises.
