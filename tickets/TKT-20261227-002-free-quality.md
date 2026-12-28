---
id: TKT-20261227-002
title: "Free chart reading and mobile production quality"
type: feature
priority: P0
status: PR_READY
owner: "Calendar engineering"
requestor: "Project owner"
risk: HIGH
scope:
  in: ["Free build integrity", "BaZi, Zi Wei and couple explanations", "Android device and iOS simulator acceptance"]
  out: ["Merchant selection", "Commerce integration", "Deployment", "Physical iPhone sign-off"]
constraints:
  - "Local first. Use only synthetic profiles on isolated test origins."
  - "Preserve the previous sales assessment as history. Do not mix its denominator with the free app."
acceptance_criteria:
  - "Use derived, traceable everyday language in individual and couple readings. Preserve methods, uncertainty and all four languages."
  - "Show the absence of commerce and data upload in the free build. Protect offline reads, consent, update control and other origin data."
  - "Record observed device modes, cold starts, exports and limits. Report physical iPhone separately as pending."
test_plan:
  - "Use focused fixtures, npm run verify, private and exact-origin mobile build checks, and synthetic device flows."
  - "Check missing and mixed readings, multiple viewport widths, export consistency and origin isolation."
rollback_plan:
  - "Retain a baseline snapshot, restore only this ticket's hunks if needed, and keep previous outputs separate without clearing any user storage."
notes:
  - "No hosted CI, production change, actual payment, external messages or release authorization."
---

## Context

The owner wants production quality for the free MY/SG calendar and chart
reader. This supersedes the earlier commercial direction. No merchant or
commercial sign-off is a prerequisite for testing the free product.

## Requirements

The STATIC_OFFLINE mobile build must stay independent of the order lab.
Use the existing mobile target of 320 CSS pixels, 44 px controls, 4 MiB
static budget, local-only private records and explicit exports. Target
Android Chrome, iOS Safari and Home Screen, and desktop browser regressions.
Handle unresolved time, optional data, contradictory links and export
privacy without shifting calculation rules.

## Non-Goals

No changes to prediction policy, calculations, origin trust, sales, user
records or the live preview. Do not equate automated tests with human
understanding, screen reader use, licensed review or physical iPhone proof.

## QA Checklist

- Verify real and missing chart evidence, link consistency and action text.
- Check free artifacts, on-device state, install eligibility, offline reopen,
  old to new worker activation and cross-tab behavior.
- Retain evidence of synthetic outputs and their limits with build identity.

## Outcome

Ready for local change review. **HOLD for general release.** The
[verification record](../docs/TESTING.md#free-chart-reader-2026-12-27)
describes the 15 accepted items and five open items. The temporary reader
was checked against the 26-file inventory for `free-mysg-1227-g`. Physical
Android checks used staged builds on that origin. The installed iOS
Simulator used an isolated build pair. No physical iPhone result is claimed.

Run the [local checks](../docs/DEVELOPMENT.md#mobile-chart-input) with
fictional data. Retain the existing origin for update tests. Record the
build and check a new offline calculation after reopening the app. The
local evidence index is `target/free-readiness/qa-evidence.json`. It is
excluded from distribution. Couple exports still include chart details.

For rollback, restore only this change's source hunks against the recorded
baseline. On the same test origin, restore a verified earlier archive,
accept the update explicitly and verify offline launch and saved records.
Do not clear storage or reuse an existing ID for rebuilt bytes.
