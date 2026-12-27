# Holiday Research 2026-2027

## Recheck on 2026-12-27

The production holiday pack matched the local build byte for byte. All 26 Singapore
rows in the [live MOM dataset](https://data.gov.sg/datasets/d_8ef23381f9417e4d4254ee8b4dcdb176/view)
matched the pinned rows for both years. The [2026](https://www.mom.gov.sg/newsroom/press-releases/2025/0616-public-holidays-for-2026)
and [2027](https://www.mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027)
notices give 11 holidays each year, with three and one additional observed dates respectively.

For Malaysia the [2026](https://www.kabinet.gov.my/storage/2025/08/HKA-2026.pdf) and
[2027](https://www.kabinet.gov.my/storage/2026/08/HKA_2027.pdf) BKPP PDF hashes matched.
The combined tables on pages 4–6 were extracted again. The dates and state columns
of all 49 and 52 rows agreed with the 99 normalized base records, including the two
merged pairs in 2027. The effective pack contains 66 records for 2026 and 50 for 2027,
including six and zero explicit observed records respectively. These counts are across
jurisdictions, not days off for any one person.

Of 21 Malaysian source references, 14 matched the stored fingerprint, four were
checked by date on live pages and three original URLs could not be revalidated.
Alternative official references corroborate [Kelantan on 19 March](https://ecukai.kelantan.gov.my/index.php/arahan-psuk/96-2026?download=554%3Acutiraya2026),
[Selangor on 1 September](https://jtksm.gov.my/ms/kenyataan-media/cuti-peristiwa-negeri-selangor-pada-1-september-2026)
and [the Selangor jubilee notice](https://jtksm.gov.my/ms/media/kenyataan-media).
The [private-sector notice](https://jtksm.gov.my/sites/default/files/2025-12/251218-%20Kenyataan%20Cuti%20Am%201%20Feb%202026%20%281%29.pdf)
describes employer-specific conditions. Do not infer a universal additional day.
Two 2026 and six 2027 base dates remain provisional. All 32 Malaysian region-year
coverage entries remain incomplete pending the jurisdictional reviews in DATA-SOURCES.md.
No dates or eligibility rules were changed.

## Historical research on 2026-12-23

Status: research of 2026-12-23. C1-C9 were ingested the same day after the documents were read again
and their SHA-256 matched; see [the register](DATA-SOURCES.md#my-annual-schedules-and-selected-amendments).
School holiday dates are not in this repository; the app links to the official pages. Everything else stays outside the data.
"Confirmed" means the official page or document was opened and read. It does not mean it has
passed a second review.

## Summary

- Nine confirmed additions were found for Malaysia, all for 2026. None were found for 2027.
- One is a clear gap in the current pack: Sarawak's additional Aidilfitri holiday on 2026-03-20.
- Both BKPP annual PDFs still have the recorded SHA-256. Their state columns were re-read
  programmatically (101 table rows) and matched `data/curated/my-holidays.json` with no differences.
- State lists from Johor (2026, 2027), Kedah (2027) and Pahang (2026, 2027) matched the base schedule.
- Singapore: the live data.gov.sg response has the same 26 records for 2026-2027 as the pinned file.
  MOM's four observed days match.
- School calendars for both countries and both years were retrieved from KPM and MOE.
- Every Malaysian public-holiday coverage row should stay `incomplete`.

## Confirmed changes to make

Kinds are the existing contract kinds. "Sunday states" means Sunday is the weekly holiday.

| # | Jurisdiction | Date | Event | Kind | Source ID | Supported wording |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | MY-13 | 2026-03-20 | Additional Aidilfitri | public-holiday | SWK-LN69, existing `my-eid-announcement-2026` | Gazetted additional Sarawak holiday, conditional on Raya falling on 21 March |
| C2 | MY-01, 04-10, 14-16 | 2026-06-02 | Replacement for Wesak (31 May) | observed-public-holiday | BKPP-WESAK | Replacement holiday in states with a Sunday weekly holiday |
| C3 | MY-13 | 2026-06-03 | Replacement for Wesak (31 May) | observed-public-holiday | SWK-LN202 | Gazetted in substitution for Wesak Day |
| C4 | MY-13 | 2026-06-04 | Replacement for Gawai day 1 (1 June) | observed-public-holiday | SWK-LN202 | Gazetted in substitution; Gawai coincided with the Agong's birthday |
| C5 | MY-14, 15, 16 | 2026-02-02 | Replacement for Federal Territory Day / Thaipusam | observed-public-holiday | JPA-0201 | Stated for **federal public servants only**. Do not present as private-sector entitlement |
| C6 | MY-01 | 2026-05-25 | Johor special holiday (Piala Malaysia) | public-holiday | JTKSM-JHR0525 | Declared statewide; optional for private-sector employers |
| C7 | MY-01 | 2026-07-13 | Johor special holiday | public-holiday | JTKSM-JHR0713 | Declared under section 9(1); optional for private-sector employers |
| C8 | MY-05 | 2026-08-03 | Negeri Sembilan special holiday | public-holiday | JTKSM-NS0803 | Same wording as C7 |
| C9 | MY-10 | 2026-09-01 | Selangor special holiday (SUKMA) | public-holiday | JTKSM-SGR0901 | Same wording as C7 |

Notes:

- C2: BKPP's sentence says "negeri" (states) with a Sunday weekly holiday. Federal Territory scope
  comes from the section 3 text quoted directly above it. Sabah and Sarawak are outside Act 369.
  Kedah, Kelantan and Terengganu are excluded by the Sunday condition.
- C5: the existing pack has no sector qualifier. Decided: `entitlement` is shown and excluded from leave plans.
- C6-C9: the JTKSM site timed out. The PDFs are Internet Archive captures (2026-10-14/15) of the
  `jtksm.gov.my` originals. Decided: acceptable, and the source says it is an archived copy.
- JTKSM-SGR1025 also corroborates the existing Selangor 2026-10-25 / 10-26 records. It states that
  26 October applies to employers whose rest day is Sunday, and the holiday is optional for them.

### Conflicts and stale statements in current data

1. MY-13 has no 2026-03-20 record. The only records on that date are
   `my-additional-eid-2026-03-20-peninsular`, `-labuan` and `-sabah` (MY-12).
2. `docs/DATA-SOURCES.md` says of those three sources that "none establishes Sarawak scope".
   That remains true of those three; SWK-LN69 now supplies it.
3. Its gap rows for MY-01 (25 May, 13 July), MY-05 (3 August), MY-10 (1 September) and MY-13
   (Aidilfitri, Wesak/Gawai) can be closed by C1, C3, C4 and C6-C9.
4. Inside official sources: the Kedah 2027 state list has 18 May as a state holiday. KPM's 2027
   annex lists public Raya Korban day 2 for Kelantan and Terengganu only. Keep the existing
   public-holiday record.

No date in the current pack was contradicted.

## General rules (not announced dates)

These explain why a replacement may exist. They must not generate records.

| Scope | Text read | Rule |
| --- | --- | --- |
| Peninsular states and federal territories | Holidays Act 1951 (Act 369) ss. 1-3, 8, 9 | A scheduled holiday on the weekly holiday moves to the following day, or the next if that is a holiday, unless gazetted otherwise. Weekly holiday means Sunday, or Friday where observed |
| Sabah | Holidays Ordinance (Cap. 56) s. 3(3) | Sunday moves to the following day unless otherwise ordered |
| Sarawak | Public Holidays Ordinance (Cap. 8), First Schedule | Sunday moves to Monday unless otherwise ordered; s. 5 allows gazetted substitutes |
| Johor, Pahang | State list footnotes | Saturday holidays are not replaced |

- Kedah, Kelantan and Terengganu rest Friday-Saturday. Act 369 names Friday; it gives no
  replacement for a Saturday. KPM's Group A (those three states) is consistent with
  `app/src/domain/regions.ts`, but a school grouping is not a gazette of the rest day.
- The Employment Act 1955 (s. 60D) text was not retrieved. Its effect is known here only through
  JTKSM statements.
- The legal texts are BKPP's posted copies; later amendments may not be incorporated.

## Unconfirmed leads

Do not ingest. News and aggregator pages are leads only.

| Jurisdiction | Date | Claim | Where seen |
| --- | --- | --- | --- |
| MY-12 | 2026-06-02 and 06-03 | Replacements for Kaamatan and Wesak, attributed to the Sabah labour department | [Bernama](https://prn.bernama.com/sabah/news.php?id=2559650) (search summary only) |
| MY-04 | 2026-11-16 | Special holiday after the state election | [Newswav](https://newswav.com/article/bn-pn-menang-prn-melaka-umum-cuti-khas-esok-A2611_awFhr0) and other news; Melaka portal timed out |
| MY-14 | 2026-02-03 | Second private-sector replacement where Thaipusam was a chosen holiday | News citing a JTKSM statement; its PDF timed out and had no archive copy |
| Sunday states | 2026-03-23 (or 03-24 where 23 March is already a holiday) | Replacement for Raya day 2 (Sunday 22 March) | News summaries; statutory rule only |
| Sunday states except Sarawak | 2026-11-09 | Replacement for Deepavali (8 November) | News and aggregators |
| MY-12 | 2027 | State list amended on 2026-09-24, with replacement days | Commercial calendar sites; `sabah.gov.my` returned HTTP 500 |
| MY-13 | from 2026-10 | Bill passed to make replacements automatic | [Bernama](https://bernama.com/en/general/news.php?id=2619828) (search summary only); commencement not established |

Sunday collisions with no official replacement date retrieved (original holiday dates only):
2026-02-01 (MY-01, 05, 08, 10 Thaipusam); 2026-03-22; 2026-05-17 (MY-09); 2026-05-31
(MY-12, 15 Kaamatan); 2026-11-08; 2027-02-07; 2027-05-30 (MY-12, 15); 2027-06-06; 2027-07-11
(MY-01); 2027-08-15; 2027-12-26 (MY-05, 09). This list is a follow-up aid and may not be complete.
Friday holidays in MY-02, 03 and 11 are also unchecked.

## School holidays

School holidays are not public holidays. Their dates are not listed here: KPM and MOE give no open
licence, so the owner keeps the transcription out of this repository (2026-12-23). The official
documents are KPM-2025 to KPM-2027 and MOE-2026 to MOE-2027 in the register below.

- KPM Group A is Kedah (MY-02), Kelantan (MY-03) and Terengganu (MY-11); Group B is all other states
  and federal territories.
- MOE gives no start date for the year-end break of JC2 and MI3: it follows their examinations.

## Source register

Retrieved 2026-12-23. SHA-256 is given where bytes were saved.

| ID | Publisher, title, number | Published | SHA-256 |
| --- | --- | --- | --- |
| SWK-LN69 | Sarawak Government Gazette, [Swk. L.N. 69](https://lawnet.sarawak.gov.my/lawnet_file/Subsidiary/SUB_Issue%20No.%2010_L.N.%2069%20Public%20holiday%20raya.pdf) | 2026-03-19 | `242ca85fe44cef857226bb01152cf6ebba77d1db85ac0cc135d64a321da884ca` |
| SWK-LN202 | Sarawak Government Gazette, [Swk. L.N. 202](https://lawnet.sarawak.gov.my/lawnet_file/Subsidiary/SUB_Issue%20No.%2044_L.N.%20202%20PUBLICHOLIDAY.pdf) | 2026-07-10 (dated 15 June) | `17181d61271b0648e00414f058a760109474eed5263420c656cb4575fd53ec06` |
| BKPP-WESAK | BKPP JPM, [home page notice](https://www.kabinet.gov.my/); [MKN notice](https://www.mkn.gov.my/web/ms/2026/05/20/%F0%9D%97%96%F0%9D%97%A8%F0%9D%97%A7%F0%9D%97%9C-%F0%9D%97%A8%F0%9D%97%A0%F0%9D%97%A8%F0%9D%97%A0-%F0%9D%9F%AE%F0%9D%9F%AC%F0%9D%9F%AE%F0%9D%9F%B2-i-%F0%9D%97%9B%F0%9D%97%94%F0%9D%97%A5%F0%9D%97%9C/) corroborates 2 June | undated; MKN path 2026-05-20 | `013f67eb85d90f216056aa51f2af4fea31bb31a074a8b37843c8769cdd31b203` (dynamic page) |
| JPA-0201 | JPA, [media statement](https://dmedia.penerangan.gov.my/upload/sm/08012026.614533537.pdf), JPA.100-9/1/2 Jld.3 (34) | 2026-01-08 | `bc057d07c854dd1969bc88267e19de7e064e1a2249f7dd7051c1f593a0186864` |
| JTKSM-JHR0525 | JTKSM, [Johor 25 May](https://web.archive.org/web/20261014204829/https://jtksm.gov.my/sites/default/files/2026-07/Kenyataan%20Media%2025%20Mei%202026%20-%20JDT%20FC%20Juara%20Piala%20Malaysia%2020252026.pdf) | undated | `1dd22b4e34703be351a7a54ce5b6103d69bd054c7c523607ecebe8177f6334e6` |
| JTKSM-JHR0713 | JTKSM, [Johor 13 July](https://web.archive.org/web/20261014213947/https://jtksm.gov.my/sites/default/files/2026-07/Kenyataan%20Media%2013%20Julai%202026%20-%20Cuti%20Peristiwa%20Negeri%20Johor.pdf) | 2026-07-12 | `3b0a2a878885fea1e21a892df7fd6c589083ce55513aa3385d17809b7483f1e2` |
| JTKSM-NS0803 | JTKSM, [Negeri Sembilan 3 August](https://web.archive.org/web/20261015040805/https://jtksm.gov.my/sites/default/files/2026-08/Cuti%20Peristiwa%20Negeroi%20Sembilan.pdf) | 2026-08-02 | `535d9f0caacfdd7d14327279bf5a12454eb8c2c1460711f9752f5b693d4c3d38` |
| JTKSM-SGR0901 | JTKSM, [Selangor 1 September](https://web.archive.org/web/20261014221619/https://jtksm.gov.my/sites/default/files/2026-09/CUTI%20PERISTIWA%20NEGERI%20SELANGOR%20PADA%201%20SEPTEMBER%202026.pdf) | 2026-08-26 | `568bb49c00c741adba7f2ff668e669a29941f8d02ddf3115fc67d944cb432ac7` |
| JTKSM-SGR1025 | JTKSM, [Selangor 25 October](https://web.archive.org/web/20261014203731/https://jtksm.gov.my/sites/default/files/2026-10/CUTI%20PERISTIWA%20JUBLI%20PERAK%20SELANGOR%20PADA%2025%20OKTOBER%202026.pdf) | 2026-10-01 | `7c418671ac44f951d0fc3cc68cc9066d12a5ea91be7eb3e8e2dd41ad3d44b6d1` |
| KPM-2025 | KPM, [calendar session 2025/2026, amended](https://www.kabinet.gov.my/storage/2025/04/tp25-pindaan.pdf) | not stated in text read | `fcde1048401955c9a01830f4f4a299ca98d185c0dd56a7d2393b0461701f1fc6` |
| KPM-2026 | KPM, [calendar 2026 annexes](https://www.kabinet.gov.my/storage/2025/10/SS-KPM-Bil.-3-2025-Kalendar-Akademik-2026-1.pdf), Surat Siaran Bil. 3/2025 (number from file name) | 2025-10 (file metadata) | `8c74bd61b97b2ef585cb1703fa9844c87c48a144852e9b1da2312603082d63a3` |
| KPM-0310 | KPM, [additional holiday 18 March](https://www.moe.gov.my/storage/files/shares/Kenyataan%20Media/KM2026/KM%20KPM%20Berhubung%20Cuti%20Tambahan%20Bersempena%20Hari%20Raya%20Aidilfitri.pdf) | 2026-03-10 | `e72ea03b06f789a181261d94f0d65b2aa089da5230101458cef62bce3d7f1d22` |
| KPM-2027 | KPM, [Surat Siaran Bil. 1/2026](https://www.moe.gov.my/storage/files/shares/pekeliling_dan_garis_panduan/surat_siaran/SS%20KPM%20Bil.%201%20Tahun%202026%20-%20Kalendar%20Akademik%20Tahun%202027.pdf) (scan; also [BKPP copy of annexes](https://www.kabinet.gov.my/storage/2026/12/Kalendar-Akademik-Tahun-2027.pdf)) | 2026-10 | `f1d465bfed4c2bd43f5060ef9bde8f4bbfd9e2d7a6e1dbf0c9233eeb4e1d3ffb` |
| MOE-2026 | MOE, [School terms and holidays for 2026](https://www.moe.gov.sg/news/press-releases/20250730-school-terms-and-holidays-for-2026) | 2025-07-30 | dynamic page |
| MOE-2027 | MOE, [School terms and holidays for 2027](https://www.moe.gov.sg/news/press-releases/20260714-school-terms-and-holidays-for-2027) | 2026-07-14 | dynamic page |
| BKPP-WARTA | BKPP, [acts and gazettes](https://www.kabinet.gov.my/akta-dan-warta/); [G.N. 33499-33501](https://www.kabinet.gov.my/storage/2025/09/GN-33499-GN-33501-TS-28-8-2025-JABATAN-PERDANA-MENTERIBHG-KABINETPERLEMBAGAAN-PERHUBUNGAN-ANTARA-KERAJAAN-AGJ971.pdf) | page updated 2026-12-22; gazette 2025-08-28 | gazette `18172de78b51744cf850553d0f00424ff85bae5c499d62586712a9f80679fc57` |
| STATE-JHR | Johor, [2026](https://www.johor.gov.my/rakyat/cuti-umum-2) and [2027](https://www.johor.gov.my/rakyat/cuti-umum-2-2) | circulars 2025-12-10, 2026-12-07 | dynamic pages |
| STATE-KDH | Kedah, [2027 list](https://www.kedah.gov.my/index.php/2026/12/08/hari-kelepasan-am-negeri-kedah-darul-aman-bagi-tahun-2027/) (image) | 2026-12-08 | image `907e513f2e7c45b123166a5136eb696b669bbc18fe2fee34a8bde9b375525868` |
| STATE-PHG | Pahang, [2026](https://www.pahang.gov.my/index.php/announcements/view/4644) and [2027](https://www.pahang.gov.my/index.php/announcements/view/5172) | 2025-10-08, 2026-12-18 | 2026 `2141838c3c236f00c3a93330f4b5d1881be2ad2a42cf2b483adc3279c3460ff9`; 2027 `8db33313e8277e8a9759537df5cb30fb15dc2971dd3bec3411a2c500f6cc1949` |

### Rights

| Publisher | What was read | Position for an MIT-licensed public app |
| --- | --- | --- |
| data.gov.sg | [Singapore Open Data Licence](https://data.gov.sg/open-data-licence) | Reuse and redistribution allowed with attribution. Covers the existing public-holiday dataset only, not MOE or MOM web pages |
| MOE Singapore | [Terms of use](https://www.moe.gov.sg/terms-of-use) | All rights reserved; no reproduction for commercial purposes without written permission; no modification of materials. **No open licence. Redistribution of school dates is unclear** |
| MOM | [Terms of use](https://www.mom.gov.sg/terms-of-use) | Same reproduction restriction; also asks for permission before deep-linking. Not an open licence |
| Johor, Kedah, Pahang, Sarawak | Page footers and gazette imprint | Copyright asserted or government-printed; no reuse licence found. **Unclear** |
| BKPP, KPM, JPA, JTKSM, MKN | BKPP footer and disclaimer only; others not reviewed | Copyright asserted by BKPP; no open licence found. **Unclear** |
| Internet Archive | Terms not reviewed | Retrieval route only; cite the original publisher |

The existing project position is to transcribe facts (dates, names, applicability) and not to
redistribute documents, prose or artwork. That is a project decision, not a licence granted by any
publisher and not legal advice. The Singapore Open Data Licence does not extend it to MOE. The
owner should decide before packaging MOE dates, or ask MOE for permission.

## Not retrieved or not checked

- `jtksm.gov.my`, `jtksm.mohr.gov.my`, `mohr.gov.my`: connection timeouts. Only page 1 of the
  archived press-statement list (captured 2026-10-14) was read, so later declarations may be missing.
- The JTKSM statements on 1 February and on Wesak 2026: not opened.
- `sabah.gov.my`, `cm.sabah.gov.my`: HTTP 500. The only archived Sabah list (January 2026) showed the base 2026 schedule.
- `penang.gov.my`: HTTP 403, not retried. `islam.gov.my` circular: HTTP 403.
- Perak, Negeri Sembilan, Melaka, Perlis, Terengganu, Kelantan and Sarawak state portals timed
  out. The Selangor portal showed no holiday links on its home page.
- No state list was compared for MY-03, 04, 05, 07, 08, 09, 10, 11, 12, 13, 14, 15 or 16 beyond the BKPP tables.
- Sarawak eCircular 9585 attachment (only archived metadata). SWK-LN202 covers its subject.
- Sarawak 2027 notifications and the gazette indexes of all states were not searched exhaustively.
- KPM 2026 circular cover pages (only annexes and the 18 March statement were read). Other later
  KPM changes were not searched exhaustively.
- Private, international and independent schools, universities and kindergartens outside MOE/KPM.

## Recommended coverage status

| Jurisdiction | 2026 | 2027 | Main reason |
| --- | --- | --- | --- |
| SG | verified (keep) | verified (keep) | Matches data.gov.sg and MOM |
| MY-01 | incomplete | incomplete | Thaipusam, Raya and Deepavali replacements open; 2027 none announced |
| MY-02, 03, 11 | incomplete | incomplete | Friday/Saturday collisions unchecked |
| MY-04 | incomplete | incomplete | Melaka 16 November unconfirmed |
| MY-05, 08, 09, 10 | incomplete | incomplete | Replacement days open |
| MY-06, 07 | incomplete | incomplete | No complete amendment audit |
| MY-12 | incomplete | incomplete | Official site unavailable; 2027 amendment reported |
| MY-13 | incomplete | incomplete | 22 March and November amendments unchecked; 2027 notices not found |
| MY-14, 15, 16 | incomplete | incomplete | Private-sector replacements open |

School-holiday coverage, if added: MY public schools and SG MOE schools can be `verified` for the
tables above for 2026 and 2027, subject to the rights decision and later circulars.

## Fit with the data contract

Implemented on 2026-12-23 as a [separate pack](DATA-CONTRACT.md). The original notes follow.

School holidays need a new record kind and coverage category, preferably a separate pack.

- They are date ranges; current records hold one `date`.
- Applicability depends on school system, level and KPM group, not only on subdivision.
- They must not count as public holidays or affect leave planning.
- `app/src/domain/holidays.ts` rejects unknown kinds and categories, so adding them to the existing
  holiday pack would break validation in already installed versions unless versioned.

A minimal shape: `id`, `startDate`, `endDate`, `country`, `subdivisionIds`, `schoolSystem`,
`levels`, `kind: school-break`, `status`, `sourceRefs`, `datasetVersion`.

## Follow-up evidence, 2026-12-27

- The [JPA circular](https://docs.jpa.gov.my/docs/akhbar/2026/siaran_media08012026.pdf) identifies one day for federal territory public servants. The [labour department statement](https://jtksm.gov.my/sites/default/files/2025-12/251218-%20Kenyataan%20Cuti%20Am%201%20Feb%202026%20%281%29.pdf) ties the private-sector substitute to rest days and whether Thaipusam was selected. Do not assign an unconditional second day.
- The [Sabah portal](https://sabah.gov.my/ms/public-holidays) lists overlapping dates but does not resolve the 2026 replacements. Its 2027 display repeats 31 May and includes a KPM entry. Keep the state gazette and annual table separate from that display.
- [Sarawak's legislative report](https://ukas.sarawak.gov.my/web/subpage/news_view/50706) describes passage of an amendment. It does not establish the commencement date for applying it retrospectively. [Kelantan's 2027 circular](https://jksnk.kelantan.gov.my/images/Pekeliling/kelepasanAm/HariKelepasanAMKerajaanNegeriBagiTahun2027.pdf) gives a local rule, not a dated list of substitutions.
- The [Ipoh municipal notice](https://www.mbi.gov.my/sumber/utc-perak?catid=3%3Ainfo-terkini&id=3677%3Amakluman-penutupan-operasi-utc-perak) concerns a particular service centre. No new statewide record was ingested. Perlis New Year and Melaka post-election declarations still need matching original documents.
- The [Singapore terms](https://www.moe.gov.sg/terms-of-use) address commercial reuse of site material. The [Malaysian portal](https://www.moe.gov.my/penafian) reserves rights. No explicit open licence specific to the six linked school publications was located. Keep the links-only release gate pending written clarification of factual extraction, translations, local caching, redistribution and updates.
