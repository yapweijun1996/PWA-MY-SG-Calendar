---
id: TKT-20261227-003
title: "Chart-specific interpretations across BaZi, couple and Zi Wei reports"
type: feature
priority: P0
status: PR_READY
owner: "Calendar engineering"
requestor: "Project owner"
risk: HIGH
scope:
  in: ["Individual readings", "Mutual analysis", "Cross-chart synthesis", "Report and export parity", "Mobile reading layout, navigation and UI issue review", "First-time guidance", "Session input, language and encrypted profile reuse"]
  out: ["New calculation schools", "Online inference", "Commercial work", "Permanent release"]
constraints:
  - "Local computation, synthetic checks, four locales and existing publication boundary."
  - "Derive observations from resolved facts and keep interpretive limits visible."
acceptance_criteria:
  - "Replace the shared meal dialogue and generic readings with analysis derived from multiple chart facts."
  - "Explain the significance, supporting placements, competing interpretations and limits in professional, readable language."
  - "A meaningful change of chart must alter the appropriate conclusions, beyond interpolating new glyphs."
  - "Withhold unsupported statements and preserve individual, couple, print, history and ebook privacy boundaries."
  - "Review real screenshots across three independent agents, use a generated design reference, and verify responsive improvements against the original UI."
test_plan:
  - "Test contrast pairs, swapped roles, missing time, competing links, empty palaces and repeated evidence."
  - "Run focused tests, full local verification and mobile browser, offline and export checks."
rollback_plan:
  - "Use the isolated baseline to reverse only this ticket's hunks. Retain the previous temporary archive and preserve local storage."
notes:
  - "No hosted CI, permanent site switch, data collection or store changes."
---

## Context

The previous screen used a fixed dinner dialogue for each visible Ten God.
Different charts with the same two terms reproduced the same sentences.
The owner requires professionally written, plain-language interpretations
of actual BaZi, couples and Zi Wei placements.

## Requirements

Keep the existing chart engines authoritative. Distinguish objective placement
from a traditional interpretation and from claims about real people. Lead with
why the specific combination matters. Separate evidence from optional exercises.
Use the same tested presentation logic on screen and in selected report chapters.

The reader extension in [R08.28](../docs/PRD.md) keeps ongoing inputs in
the open dialog and restores the chosen interface language. Only explicit
encrypted profile saves can restore birth inputs across sessions.
See the [second review](../docs/CHART-READING-REVIEW.md#first-time-reader-audit).

## Non-Goals

No remote inference, implicit personal data persistence, predictions of outcomes,
new scores, or substitution of missing time or partner data.

## QA Checklist

- Compare charts that previously produced the same dialogue.
- Inspect changed conclusions and preserved limits, including offline exports.
- Check all supported locales and compact screen layouts.

## Verification

On 2026-12-27, local `npm run verify` passed 782 unit tests in 88 files,
112 browser cases and 11 PWA checks. The offline release-mode Rust suite
passed 123 tests. Separate checks passed 20 local and 10 served mobile
scenarios, nine private profile scenarios and four example-only scenarios.
These groups overlap.

The [feature checks](../docs/TESTING.md#reader-verification-on-2026-12-27)
cover the temporary L preview, comparison inputs, offline exports and
device scope. Physical Android evidence is from K. Safari on the iOS
simulator was checked again on L. Physical iPhone, assistive technology,
first-time human comprehension, native-language and independent method
reviews remain open. No hosted CI or permanent publication was performed.
