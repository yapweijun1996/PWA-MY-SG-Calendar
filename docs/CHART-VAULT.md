# Encrypted local profiles and report history

## Use and limits

[ProfileVault](../app/src/personal/ProfileVault.tsx) is optional on private
loopback and mobile builds. Opening the panel checks the local vault.
Entering or reviewing birth data, unlocking and calculating do not save a
profile. On first use, review the record, enter the same new passphrase
twice and explicitly save. **Encrypt and save as new** in the individual
flow appends one profile. The [two-person flow](#two-profiles-in-one-unlock)
checks for duplicates first. The limit is 25 profiles per vault. Nicknames
are optional and limited to 40 UTF-16 code units.

Unlock to load an individual profile from a fresh [chart home](MOBILE-CHARTS.md#chart-home),
the editor or the review step. Selecting one locks the panel and sends the
normalized Gregorian record through [civil review](../app/src/personal/birthCalendar.ts)
to resolve the birth time and offset again. A profile contains a nickname,
city ID, civil date, minute or unknown time, region, optional longitude and
optional Favorite and Partner flags. Calculations, offsets, report settings,
lunar input text and interpretations stay out of profiles. Separately saved
reports may include those details. To change a profile, edit the loaded
details, review and save a new copy, then confirm removal of the old one.

After saving, use the **Favorite** and **Partner** buttons to mark a profile.
Each button explicitly saves only that change. A profile can have either,
both or neither flag. The filter shows all, favorites or partner profiles
without changing storage or the order of the original list.

Closing a panel, loading through it, hiding the page, returning to chart
Home or ending the session discards that panel's unlocked state. The
five-minute timer starts when the panel expands. Locking or deleting an
entry leaves any active chart visible. Use **End** to discard working data.
Switching methods or hiding the tab is not a way to clear the working
[session](MOBILE-CHARTS.md#session-and-language).

## Two profiles in one unlock

For R08.28 the [pair panel](../app/src/personal/PairVault.tsx) uses the same
local vault. It is available outside the individual card editor when neither
card is marked as a sample, both before comparison and on the results screen.
It has no deletion, tag, history or backup
controls. A card's own load-only picker remains available for one saved
person and supports the existing filters. Each expanded panel unlocks
separately.

**Load both.** With exactly two saved profiles, the panel initially displays
them in stored order. Check the names, dates, times and cities against the
two labelled positions. Swap if necessary. With more than two profiles,
select two distinct entries. Changing a selection or swapping only changes
the proposed assignment. Neither names nor flags determine a person's
position. Confirm to close the panel and replace both current cards after
both civil reviews succeed. A failed or cancelled review cannot load just
one side. The comparison receives only the two birth records. Confirming
a load discards the previous comparison after both reviews succeed.
The user runs a new comparison separately. The assignment is never saved.

**Save both.** Obtain both people's consent. With two reviewed, non-sample
records, unlock once or set up a new passphrase. Review the proposed
additions, optionally enter nicknames and explicitly save. Blank names
display a localized profile number in this panel. The number is not stored
as a name. The [duplicate check](../app/src/personal/privateInput.ts)
compares city, civil date, minute (including unknown), region and longitude.
A matching profile keeps its existing nickname and tags. Identical inputs
produce at most one new entry. Existing duplicates are left intact. With
no additions there is no write. If there is room for only part of the
batch, no part is saved.

Both additions use one encrypted write preserving the original profiles,
flags and snapshots. Wrong passphrases do not unlock the list. Write
failures, including insufficient storage, leave the prior data in place.
A conflicting write locks the panel and requires reopening. During a busy
operation the reader cannot apply a new assignment or save another batch.
**Clear both entries** and **End** leave saved profiles and reports intact.
The [working session](PAIR-CHARTS.md#working-session) has its own clearing
rules.

## Saving and reading report history

In the private [report preview](CHART-REPORT.md), choose the desired
chapters and language. Open **Save or read encrypted reports** and unlock
the same local vault or enter a new passphrase twice. Unlocking alone
does not write data. Check the consent box and press **Save encrypted
report** for each save. Ask each person involved for permission first.
The selection may include birth details, personal answers or other
identifying content. Opening, printing and switching chapters do not
save a copy.

[History](../app/src/personal/History.tsx) stores the [selected sheet's text](../app/src/personal/historyText.ts)
at the time of the click, the original locale, report type and save time.
All included chapters are retained even when the book shows a single page.
Controls, HTML, attributes and vector graphics are excluded. Tables and
layout are reduced to text. History is neither a PDF nor a replacement
for the original birth record. It is never recalculated from current inputs.
A maximum of ten snapshots of up to 131,072 UTF-16 code units each is
allowed. Empty or oversized reports are rejected without truncation or
automatic deletion.

After reopening the same site, unlock the original profile panel or a
report history panel. Choose **Read saved text** to see the old text in
its original language. A report does not need a corresponding profile.
Deleting a profile leaves every report intact, including any saved birth
details. To remove a report, choose **Delete** and confirm that individual
entry. Cancel preserves it. Only after the last profile and the last
snapshot are gone is the vault entry removed.

**There is no account, sync, recovery key or remote backup.** Keep a strong unique passphrase somewhere safe. Browser storage belongs to the browser profile and [site origin](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API). A temporary tunnel changing hostname makes old records inaccessible at the new address. A different port or protocol also changes the origin. Clearing site data, private browsing cleanup or [browser eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) can remove the database. Clearing all site data may remove unrelated calendar preferences too.

## Implementation and trust boundary

The vault is separate from [reader preferences](MOBILE-CHARTS.md#session-and-language).
Two unencrypted keys can hold a supported language (`chart-locale`) and a
validated palette, theme and spacing string (`chart-appearance`). Neither
contains a person, question, pairing or result. Neither can unlock the vault.
Changing the appearance, deleting the vault and transferring records affect
only their respective data.

- [vault.ts](../app/src/personal/vault.ts) uses built-in [Web Crypto key derivation](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey) in a secure context. The passphrase must have at least 15 Unicode code points after trimming leading and trailing whitespace. The original input is limited to 256 UTF-16 code units. It derives from the exact UTF-8 input, including spaces. A new vault uses a [random 16-byte salt](https://developer.mozilla.org/en-US/docs/Web/API/Pbkdf2Params). PBKDF2-HMAC-SHA-256 runs for [600,000 iterations](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#pbkdf2) to derive a non-extractable AES-256-GCM key.
- Every write that retains data encrypts the full collection with a [fresh random 96-bit IV and a 128-bit authentication tag](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams). The application and format version are bound as additional authenticated data. The sole vault entry in IndexedDB database `my-sg-calendar-chart-vault`, store `encrypted`, key `profiles`, contains version 1, salt, IV and authenticated ciphertext. Its existence and approximate size remain observable. The app persists no passphrase, derived key or plaintext profile or report.
- The existing encrypted profile array remains readable. Unlocking never rewrites it. A save with history uses an encrypted object containing profiles and reports inside the same authenticated envelope. Without reports, saves use the array format. Older clients may reject new flags or history and should be updated before use. The encoded envelope is bounded at 12 MiB.
- Each write compares the previous envelope inside the same read-write transaction. A conflicting update in another tab requires reopening. Each tab has its own in-memory copy and lock state. The final deletion removes this entry only when both lists are empty. Missing APIs, authentication errors, unsupported versions, invalid data and storage failures have no plaintext fallback. Existing profiles must pass [current input checks](../app/src/personal/privateInput.ts) including region and city consistency.
- Encryption protects stored records. It cannot protect an unlocked session against compromised same-origin scripts, a malicious extension, an untrusted device or someone viewing the screen. The browser or password manager can ignore autocomplete preferences. JavaScript cannot guarantee memory erasure. Exported PDFs, browser backups and print history are outside this database.

## Encrypted transfer

Browsers isolate records by origin and storage context. At the original address, unlock the vault and open the [backup panel](../app/src/personal/VaultBackup.tsx). Download `xingchen-backup.json` before losing access. It copies the saved encrypted envelope including flags and history. Unsaved edits are excluded. Keep the file and the original passphrase separate. No server copy or password recovery is provided.

At the destination, open the vault from chart home. Unlock existing records first if present. Choose the file, enter the original passphrase, check the counts and confirm. A fresh vault keeps the original passphrase. An existing vault keeps its own. Cancel before confirmation to leave storage untouched. Reopen the destination and verify the records before removing any original copy.

The [merge plan](../app/src/personal/backupPlan.ts) matches profiles by nickname and all stored birth fields. Matching flags are combined. Reports match by kind, language, save time and text. A merge exceeding 25 profiles or 10 reports is rejected in full. Invalid files, wrong passphrases, envelopes over 12 MiB and changes in another tab cannot silently overwrite existing records. See the [transfer tests](../app/src/personal/backupPlan.test.ts).

## Verification

Run `npm run test:app -- src/personal/vault src/personal/backupPlan.test.ts --maxWorkers=1 --no-file-parallelism`
for [storage and encryption tests](../app/src/personal/vault.test.ts),
[panel checks](../app/src/personal/vaultPanel.test.ts) and
[backup checks](../app/src/personal/backupPlan.test.ts). These use synthetic
data, Web Crypto and simulated IndexedDB. A simulated storage failure does
not establish how a particular browser handles quota pressure.

For browser acceptance, use a disposable browser profile and test records.

1. Check that a sample couple offers no batch save. Enter two test records
   through the ordinary form and explicitly save without typing names.
   Repeat to check that the count stays at two.
2. Reopen offline at the same origin. Try a mistyped passphrase. Unlock
   once with the correct one, swap the two positions and confirm. Verify
   the resolved civil details on both cards before running the comparison.
3. Try a third record and confirm that selecting profiles does not change
   the cards before confirmation. Check the single-card picker separately.
4. Verify that flags and saved report text survive adding a new record.
   Check lock on hide, Home and timeout. Confirm that cancelling deletion
   retains an entry. Remove the disposable test records and reports.

Record installed-device behavior and assistive technology checks separately.
