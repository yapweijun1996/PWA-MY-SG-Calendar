# Order preview release and rollback rehearsal

[TKT-20261227-001](../tickets/TKT-20261227-001-pair-readiness.md) · check 29 · local only

This drills a PWA client update and rollback on one loopback origin. A and B have the same application source and distinct build identities. The [local server](../scripts/pair-orders/server.mjs), [synthetic ledger schema](../scripts/pair-orders/ledger.mjs) and SKU stay compatible. One step restarts the server from the retained operator files against the same test store. The rehearsal makes no live payment, deployment, DNS change or hosted CI request.

## Run

Use Node 24, the locked npm dependencies, Chrome and the prebuilt calendar, personal and private WASM inputs from [development](DEVELOPMENT.md). Run in a stable local checkout. Supply a short nonpersonal runner label so evidence from different runs remains distinguishable.

```sh
node scripts/pair-orders/release.mjs local-node24
```

The [runner](../scripts/pair-orders/release.mjs) uses Vite's production build API in `private-charts` mode with `PAIR_ORDER_LAB=1`. Each compilation gets a fresh `target/order-release-*` directory through `PAIR_BUILD_OUTPUT`. It checks the resolved destination before writing. It never builds into the shared preview or public outputs.

1. Fingerprint the source tree, configuration, dependency lock and local WASM inputs. Use that fingerprint and version letter for a fixed `CALENDAR_BUILD_ID`. Build A twice and B once. Compare sorted path, byte count and SHA-256 for every A file. Require distinct A and B manifests and matching worker and HTML identities. Interruptions, changed inputs or differing rebuilds invalidate the attempt.
2. Start A in an isolated temporary Chrome profile. Use a synthetic encrypted chart profile, an unrelated cache marker and a single simulated paid MYR order. Claim its four weeks and acknowledge delivery.
3. Serve B's genuine worker with an altered copy of its private WASM. Require a fetch of that damaged asset, a redundant candidate, no B cache and no waiting worker. A must still run offline. [Manifest integrity](../scripts/pair-orders/integrity.mjs) and [cached-byte checks](../app/src/pwa/precacheIntegrity.ts) apply to the rehearsal. The worker itself remains a trust assumption.
4. Restore intact B. Check that it waits behind A. Choose **Later**, verify the old page, active worker and waiting worker identities, then choose **Update now**. Confirm the page and controller both advance to B.
5. Freeze the five runtime scripts and offer catalogue separately from the static clients. Stop the test server, close its SQLite handle and reload B from cache. Reopen the original test database with the newly frozen operator on the same origin. Confirm the same receipt and chapter.
6. Switch back to the preserved A snapshot. Repeat the waiting, deferral and explicit update checks for B to A. After each failure or accepted switch, reload offline, unlock the original profile, verify the encrypted envelope is unchanged, check the unrelated cache, reconnect and reclaim the original receipt and compare all four weeks of text without a new charge.

## Evidence and operator decision

A successful run prints a fresh folder under `target/production-readiness/release-<runner>-<suffix>/` containing A, B, a six-file operator copy and `evidence.json`. The files are read-only. The manifest records the runner, source fingerprint, versions, steps, file hashes and repeated A hash. The scratch database, Chrome profile, credentials and encrypted profile are excluded. Keep the evidence folder private and outside the site root.

Use the reported folder path to verify both clients and the operator before reuse. Verification hashes the private files without executing them. Older results with no operator files are marked client-only.

```sh
# Replace the example folder with the path reported by your run.
node scripts/pair-orders/release.mjs --verify target/production-readiness/release-integrated-node24-tRWpFH
```

The 2026-12-27 local run above used Node 24.21.0, Vite 8.3.8 and headless Chrome 159.0.8154.113 on macOS arm64. A and B each contained 28 files. A repeated exactly. The operator restarted on the original port and the order reconciled to one payment in the reopened store. The browser rejected the damaged candidate and completed both requested switches. The profile, unrelated cache and paid claim checks passed. A separate temporary copy with a modified B module failed the retained-hash check. A concurrent edit during an earlier attempt prevented evidence from being recorded for that attempt. Later source changes require a new run.

## If a candidate fails

If an install fails, keep or return to the last verified complete artifact. If its saved hash fails, stop and locate a trusted matching copy. Do not mix individual files, regenerate A as a rollback shortcut, reset the ledger, delete a profile or clear unrelated caches. A newer worker may already control some clients. Offer the previous version through the same user-controlled update flow and check the restored identity and entitlement after reconnecting.

Read-only files and local hashes allow a consistency check. They do not authenticate an untrusted manifest. This same-source rehearsal does not test incompatible client changes, Rust compilation reproducibility, a database schema downgrade, a production deployment, multi-host failover or an installed phone. Any real release needs evidence for those applicable boundaries and an independently retained trusted manifest.
