# Couple workbook order rehearsal

[R08.25](PRD.md#r08-personal-charts) · [TKT-20261227-001](../tickets/TKT-20261227-001-pair-readiness.md) · Local prototype, 27 December 2026

**Decision. Keep the public preview free.** This separate development build exercises checkout, recovery and operations using synthetic money on a loopback server. There is no merchant, gateway, public API, live mode, email service or automatically staffed support desk. Do not tunnel or publish this build. A person controlling the local machine can control this simulation.

## One product and a free comparison

The [existing couple comparison](PAIR-CHARTS.md), letters, household chapter, questionnaire and [PDF and EPUB exports](CHART-REPORT.md#two-person-report) remain free. The optional product is a single four-week conversation workbook. Both people can try a listening exercise before choosing. It covers listening, chores and rest, family boundaries and reconnecting after conflict. It adds a single chapter to the reader, print sheet and ebook. The text is the same for every couple in a language. There is no personal prediction or compatibility percentage.

The [catalogue](../app/src/personal/pairOffer.json) owns the SKU, current terms version, currency totals and time limits. The test totals are MYR 19.90 or SGD 6.90 for one workbook. No renewal. Amounts are integers in minor units. The totals are examples for price testing. The owner has not approved live prices, tax treatment or seller terms. The test buyer selects one currency and acknowledges the displayed terms. A currency change clears agreement. A receipt is a rehearsal record with a reference and status. It is unsuitable for accounting or tax filing.

1. Open [the local report](http://127.0.0.1:4191/#pair), select the sample, calculate, open the report and preview the exercise. The [setup](DEVELOPMENT.md#local-order-rehearsal) requires the loopback server.
2. Create a synthetic order. Save its private TXT separately and confirm storage before simulating success or loss of the response. A pending order expires 30 minutes after creation. A receipt does not contain the code.
3. After a lost reply, use status lookup. Never start another payment to recover. After payment confirmation, claim while connected to the service. The client validates four weeks and acknowledges receipt. This event cannot prove someone read the material, saved a file or received a correct printout.
4. Optional voice lines use only the specific locally chosen preferences. The exercise does not include questionnaire responses or chart fields. Other chapters have independent controls. Review both people's choices before export.
5. Leave the report or try another browser connected to the same store. Open a new report, choose recovery, then enter the code manually or select its original TXT file. Explicitly submit the lookup. The file is read locally and only the code travels with the request. Use the code for repeated claims until 30 days after the test payment. It does not recover birth records or past answers.
6. Refund simulation requires confirmation within seven days of payment. A refund denies new claims. The next successful status lookup updates the page. Other open offline sessions, already exported files, synced copies and user-saved text cannot be recalled. In a shared browser avoid saving private codes to the password manager. Keep the TXT under the buyer's control. There is no recovery by reference alone.

## Data boundaries and deletion

| Data | Who can access it and why | Lifetime and controls |
| --- | --- | --- |
| Birth records, input, local answers and charts | The people using this browser. The form asks for both people's permission. Confirmation is a UI choice, with no identity verification. | End or clear the pair. Home can resume a working session. Changing away from Couple clears it. [Saved copies](CHART-VAULT.md) require separate per-item removal. |
| Downloaded reports, TXT codes, backups and printed copies | The device owner and anyone with access to their downloads, reader, printer or synced storage. | Users delete their own copies and related backups. Removal from the app does not erase these. Report contents can identify people despite hiding dates. |
| Recovery | The [browser](../app/src/personal/orderClient.ts) generates 16 random bytes. The holder can read or refund that order. The [server](../scripts/pair-orders/server.mjs) needs the code only to perform a lookup. It is omitted from URLs, receipts, operator output and application logs. | A received code is hashed. The ledger retains the digest. Display is masked on Home, tab hiding and panel collapse. Exit the order or leave the report to discard the in-memory credential. File selection resets after each read. |
| Order and test provider | [Local ledger](../scripts/pair-orders/ledger.mjs) stores reference, digest, SKU, terms version, currency, amount, timestamps and state. It tracks synthetic provider event IDs and delivery attempts. The browser never supplies a trusted amount or processor record. | Due for removal 45 days after creation. Startup, hourly checks while running and explicit pruning remove expired orders with their related events, dispatches and cases. A stopped service cannot perform cleanup. SQLite secure deletion does not erase independent backups or prove physical media erasure. |
| Support | A person with the code selects download or billing. Local operations sees case ID, order reference, category and time. There is no free text, identifying form, email or external message. | One open case per order. Resolving a specific ticket retains a closed record until the same cleanup deadline. A later ticket gets a new ID. No public order-deletion or appeal service exists. |

The free PWA is static. Requests to the order routes are strict JSON POSTs to the same loopback origin, limited to 512 bytes with a field allowlist. The client forbids redirects, omits cookies and supplies only the origin as referrer. Responses use `no-store`. No service worker queue, automatic payment retry, analytics or chart upload is used. Claim results are delivered by the server and kept in page memory until the session changes. Only the dedicated build contains the order UI. Verify the [distribution boundary](CHART-DISTRIBUTION.md) independently.

These are design records for a local rehearsal. For a launch, identify the actual operator, support contact, processors, hosting locations and affected people. Review notices, lawful handling, data access, correction, deletion, retention, transfers, incident response and vendor contracts for the actual service. Retention periods in the lab are product assumptions. Start with the [Malaysian commissioner's principles](https://www.pdp.gov.my/en/principles-of-personal-data-protection/) and [Singapore PDPC obligations overview](https://www.pdpc.gov.sg/-/media/files/pdpc/pdf-files/resource-for-organisation/data-protection-obligations-under-the-pdpa.pdf). No legal or regulatory clearance is asserted.

## Operations drill

Run from the repository root with Node 24. The operator commands below address only `target/order-state/rehearsal.sqlite`. The CLI creates restricted local files. Do not copy this directory to a static site. For a repeatable incident use `npm run test:orders`, which uses disposable data. Manual commands on an active reviewer instance affect that reviewer's synthetic orders.

| Command after `node scripts/pair-orders/local.mjs` | Action |
| --- | --- |
| `watch` | One probe. A missing or mismatched site, balance gap, unapplied event, overdue delivery, open case or retention risk returns exit 1. Output contains aggregate flags. A pause is reported independently. |
| `report` | Check per-currency captured, refunded, net and test-provider balances, unconfirmed events, unacknowledged deliveries, urgent records and support queue. Amounts are minor units within the retention window. |
| `pause` | Stop new orders and captures. Keep lookup, recovery, already-recorded confirmations, claims, support and refunds available. |
| `reconcile` | Apply outstanding events already known to the simulated processor. Repeated events cannot grant a second payment. A mismatched or invented event fails. |
| `resolve <ticket>` | Close one verified support ticket, using the case ID from the report. An old ID cannot close a new case. |
| `resume` | Restore test intake after balancing, checking delivery and confirming the site. |
| `prune` | Apply the documented expiry policy to the test store. This removes due records. |

Suggested operational ownership for a future service follows. These are proposed roles. No real on-call team or alert receiver has been connected.

- **Engineering** handles `site` and coordinates a pause. Keep the last working artifact. Follow the [release drill](ORDER-ROLLBACK.md) with its matching operator version. Never clear unrelated storage or recreate the database.
- **Payments operations** handles `unconfirmed` and `balance`. Pause new captures, compare independent provider records by reference, outcome, currency and exact amount, reconcile and verify a single net capture. Never trust a redirect as payment evidence. Review the [OWASP integration guidance](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.html) before selecting a real provider.
- **Support** handles `delivery` when a paid order has no acknowledgment after five minutes. `export` means a person reported a failed download. Browser or disk failures are not silently uploaded. `support` covers open cases. Ask the holder to use the original code privately. Never request the code, birthdays, answers or an unredacted report. Confirm a new download before closing a case.
- **Privacy operations** handles `retention` for unresolved records within three days of deletion. Resolve eligible issues early. An expired claim or lost recovery code has no administrative bypass here. Live exceptions and staffed remedies need an explicit policy.

Before any sale, obtain actual merchant acceptance for the described service, define a compliant receipt and refund process, test independently authenticated payment and dispute events in the selected provider's sandbox, establish support escalation and real alert delivery, and repeat on the intended hosted topology and devices. Keep [technical chart checks](CHART-CROSS-CHECKS.md), [reading review](PAIR-INTERPRETATION-REVIEW.md), rights, user studies and commercial approval separate. The [verification record](TESTING.md) distinguishes those boundaries.
