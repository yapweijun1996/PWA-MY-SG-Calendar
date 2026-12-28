---
id: TKT-20261227-001
title: "Advance the couple report production checklist"
type: feature
priority: P0
status: PR_READY
owner: "Calendar engineering"
requestor: "Project owner"
risk: HIGH
scope:
  in: ["Independent technical cross-checks", "Review materials", "Privacy", "Order and fulfillment rehearsal", "Operations"]
  out: ["Live charges", "Public release", "Commercial or professional sign-off"]
constraints:
  - "Local first. Preserve the free report and existing offline behavior."
acceptance_criteria:
  - "Retain the original forty checks and count only demonstrated passes."
  - "Exercise separation between locally computed records and order handling with synthetic examples."
  - "Demonstrate recovery, denied delivery, cancellation and refund behavior without merchant credentials."
  - "Record outstanding decisions and physical, commercial or independent review gaps."
test_plan:
  - "Test the affected calculation, content and order paths, local browser, app and PWA verification."
rollback_plan:
  - "Stop the local rehearsal and use the previous static build without touching chart storage."
notes:
  - "Goal 90 percent or more. External evidence cannot be supplied by a local simulator."
---

## Context

The fixed research preview exports a free report. The owner selected parallel
work against the 21 of 40 readiness baseline for MY and SG self-service sales.

## Requirements

Keep the existing report accessible. Establish what a separate purchase
provides. Protect both people's private data and preserve honest unknowns.
Exercise the withdrawal of access and recovery with synthetic orders only.
Keep the public research preview independent of commerce.

## Non-Goals

No legal clearance, practitioner endorsement, merchant onboarding, live
payment, production changes, external messaging, hosted CI or publication.

## QA Checklist

- Check boundary cases, evidence and permission status.
- Inspect order state transitions, error and recovery paths and data isolation.
- Check mobile layout, keyboard, localization, offline operation and updates.
- Compare the same forty criteria to the recorded baseline.

## Design and test boundary

The existing STATIC_OFFLINE chart preview remains free. The opt-in loopback
build adds a CONNECTED_TRANSACTIONAL rehearsal of a four-week workbook on
the couple report. Desktop Chrome, WebKit and Firefox are lab targets.
The mobile target is a 320 px or wider iOS/Android browser and standalone
PWA with 44 px controls and a 4 MiB static asset budget. Real devices,
reader use and field performance need separate evidence.

Only the reviewed order reference, a digest of a high-entropy bearer code,
test currency and price, terms version, timestamps, status and case metadata
belong in the local order store. Birth details, answers, report text, raw
codes and payment credentials must not be in the ledger, logs or worker
caches. No order operation can be queued offline. Export remains local.
The server owns the price and payment record. No URL, browser flag, failed
write, late callback, duplicate or wrong currency may grant access.

Before enabling any sales, check repeated creation, isolated recovery,
payment loss before acknowledgment, mismatched callbacks, duplicate and
late notifications, expiry, paused sales, refunds, failed fulfillment,
interrupted updates and rollback with the same store. Test that production
and standard previews exclude the lab, that the free book remains accessible,
and that a report printout never embeds the order code or receipt.

## Review handoff

The local engineering slice is ready for owner review. No pull request,
merge, hosted run, publication or live checkout is implied by this status.
See [R08.25](../docs/PRD.md#r08-personal-charts), [test results](../docs/TESTING.md),
[order handling](../docs/ORDER-REHEARSAL.md), [technical comparisons](../docs/CHART-CROSS-CHECKS.md),
[interpretation review](../docs/PAIR-INTERPRETATION-REVIEW.md) and
[distribution rights](../docs/CHART-DISTRIBUTION.md).

The existing equal-weight 40-item score increased from 21 passes to 26
(52.5% to 65%). The five new passes were 10 (rule and wording review),
20 (mock-order isolation), 29 (frozen local rollback), 31 (defined
candidate offer) and 34 (interrupted and repeat delivery). The latter four
cover local prototypes or explicit simulations. Live acceptance is separate.
The interactive checklist, printable review, independent review form, trial
worksheet, samples and machine evidence are under the ignored local folder
`target/production-readiness/`. No actual reader decisions were fabricated.

The 90% target remains open. Ten required checks need external evidence.
These are 9 (independent chart review), 19 (actual privacy flow), 23 and 24
(devices and installed modes), 32, 33 and 35 (provider acceptance, verified
settlement, refunds and disputes), 37, 38 and 39 (rights, operator and terms).
Items 15, 25, 30 and 40 cover readers, accessibility, on-call response and
willingness to pay. Keep free use available while these are resolved.

## Verification and rollback

Review found and fixed dropped payment confirmations, stale receipts after
uncertain refunds, interference between support tickets, unclear compound
relations, a covered download button and a file-picker cancellation that
closed the parent dialog. The same test version passed the local app,
browser, recovery, reader, export and worker checks. The physical Android and
iOS simulator runs preceded the final file picker. Record that gap separately.

The [rollback exercise](../docs/ORDER-ROLLBACK.md) repeated a byte-identical
client, rejected damaged input, reopened the same test database after a
server stop and returned to the retained client on explicit user acceptance.
Two modified scratch copies failed retained-hash checks. The unchanged
database schema and loopback host do not test a hosted migration. To stop
the rehearsal, close its dedicated listener. Leave both the order store
and encrypted browser profiles untouched.
