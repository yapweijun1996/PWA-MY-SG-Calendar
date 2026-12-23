# Tamil calendar: method and sources

Research of 2026-12-23 for [T29](../task.md). **Status: published by the owner's decision of 2026-12-23**, with a note that the dates are calculated here. The tear-off sheet shows both methods: one line when they agree, two when they differ.

**Main value:** the traditional Vakya reckoning, with sunset at the capital of the selected region. The Malaysia Hindu Sangam (MHS) says that it follows the Vakya almanac, and this method reproduces its published dates. The modern method does not.

## The rule

The Tamil calendar is solar. A month begins when the Sun enters the next sidereal sign (*sankranti*).

> When a sankranti takes place before sunset, the month begins on the same day; after sunset, on the following day.

Two independent books state this Tamil rule: the [Calendar Reform Committee report](https://archive.org/details/calendar_reform_comittee_report) (Government of India, 1955, "Rules of Samkranti", about page 244) and Sewell and Dikshit, [The Indian Calendar](https://archive.org/details/indiancalendarwi00sewerich) (1896, article 28). Kerala, Bengal and Odisha use other cut-offs, so a general Hindu calendar must not be substituted.

Months: Chithirai, Vaikasi, Aani, Aadi, Aavani, Purattasi, Aippasi, Karthigai, Margazhi, Thai, Maasi, Panguni, of 29 to 32 days. Year names follow a cycle of sixty: Parabhava from 2026-04-14, Plavanga from 2027-04-14.

## Two ways to find the sankranti

| | Vakya (traditional) | Thirukanitha (modern) |
| --- | --- | --- |
| Method | Fixed year and fixed month lengths | Real position of the Sun minus the Lahiri ayanamsa |
| Constants | Year 365 d 15 gh 31 v 15 p; first sankranti 2 d 8 gh 51 v 15 p before the mean one | 23°15′00.658″ at 1956-03-21, then precession |
| Source | Warren, [Kala Sankalita](https://archive.org/details/KalaSankalita) (Madras, 1825), the "Vakiam process" and its Tamil month table | The [IMD explanation](https://packolkata.imd.gov.in/panchang/en/explanation) describes a variable ayanamsa; the start value above is the commonly quoted one, not read in an official text here |
| Used by | MHS; many almanacs of Tamil Nadu | Many astrologers, Drik Panchang |

Vakya month lengths in days, ghatikas (24 minutes) and vinadis (24 seconds), Chithirai to Maasi: 30 55 32, 31 24 12, 31 36 38, 31 28 12, 31 2 10, 30 27 22, 29 54 7, 29 30 24, 29 20 53, 29 27 16, 29 48 24. Panguni takes the rest of the year, 30 20 21 and a fraction. The *Indian Calendar* prints a slightly different table and fits the published times less well, by up to 18 minutes.

**Day count.** Days run from the Kali epoch, 18 February 3102 BCE, 06:00 mean time at the Ujjain meridian (75.77° E). The published times fit only when the ghatikas are then counted from the real sunrise in southern Tamil Nadu. This step is inferred from the seven times below. No text that states it was found.

## Checks

[tamil-calendar.test.ts](../app/src/domain/tamil-calendar.test.ts) repeats the 24 dates and the published times, the modern ones to 1.5 minutes and the Vakya ones to 7. Sun and sunrise come from the [sky times module](../app/src/domain/sky-times.ts).

| Check | Vakya | Modern |
| --- | --- | --- |
| [MHS festival calendar 2023](https://www.malaysiahindusangam.org/mhs-youtube-videos/festival-calendar/), 24 dates with Tamil month and day | 24 of 24 | 19 of 24 |
| Thai 1 of 2026 in Malaysia, [15 January](https://www.thestar.com.my/news/nation/2026/01/08/ponggal-will-be-celebrated-on-jan-15-this-year-says-malaysia-hindu-sangam) | Same | 14 January |
| Seven published Vakya times: MHS (3), [prohithar.com](https://www.prohithar.com) (4) | Within 6 minutes | Not applicable |
| Four published modern times, prohithar.com | Not applicable | Within 1 minute |

The printed Sringeri Vakya almanacs for 2022-23 to 2025-26 add 48 first days: 47 agree. Aippasi 2024 differs, with the sankranti 4 minutes before sunset; the app marks such a month.

The MHS times are 2020-04-13 22:04, 2026-01-14 21:23 and 2026-04-14 11:15. The first and last were read in search extracts, not on the publisher's page. The 24 MHS dates cover eleven months; Aani is missing. The five dates that the modern method misses fall in three months.

**Singapore is weaker.** The Hindu Endowments Board calendar page held no readable dates. The one check is [Mattu Pongal on 16 January 2026](https://pongal.sg/events/mattu-pongal-prayers), Thai 2, which fits Vakya. No Singapore statement naming an almanac was found.

## First days, Vakya, sunset at Kuala Lumpur

| Month | 2026-27 | 2027-28 |
| --- | --- | --- |
| Chithirai | 2026-04-14 | 2027-04-14 |
| Vaikasi | 2026-05-15 | 2027-05-15 |
| Aani | 2026-06-15 | 2027-06-16 |
| Aadi | 2026-07-17 | 2027-07-17 |
| Aavani | 2026-08-18 | 2027-08-18 |
| Purattasi | 2026-09-18 | 2027-09-18 |
| Aippasi | 2026-10-18 | 2027-10-18 |
| Karthigai | 2026-11-17 | 2027-11-17 |
| Margazhi | 2026-12-16, 9 minutes before sunset | 2027-12-17 |
| Thai | 2027-01-15 | 2028-01-15 |
| Maasi | 2027-02-13 | 2028-02-14 |
| Panguni | 2027-03-15 | 2028-03-14 |

Calculated, not copied from an almanac. prohithar.com also prints Aavani 1 as 2026-08-18.

## Limits

- Over 2,388 months from April 1900, the two methods differ on 516 first days (22%).
- Sunset in Malaysia instead of India changes 154 (6%). MHS says its calendar is "calculated according to Malaysia Time", which supports local sunset, but none of its dates found here tests the choice.
- In 63 months (3%) the sankranti is within 10 minutes of sunset. Since the method is good to about 6 minutes, such a day needs a printed almanac. The sheet marks such a month 或差一天 (may be one day off); for the modern method the limit is 2 minutes.
- Thaipusam, Deepavali and Karthigai Deepam depend on the Moon as well. This method does not date them; see [tithi and nakshatra](TITHI-NAKSHATRA.md). Official holidays keep their own records.

## Implementation

[tamil-calendar.ts](../app/src/domain/tamil-calendar.ts) holds the constants above and covers mid-January 1900 to 2100. Sunset is taken at the capital of the selected region. The names are in [tamil.ts](../app/src/messages/tamil.ts); the sixty year names follow the Wikipedia articles [Samvatsara](https://en.wikipedia.org/wiki/Samvatsara) and [Tamil calendar](https://en.wikipedia.org/wiki/Tamil_calendar) and have had no independent review. The method is arithmetic from public-domain books, so no licence is needed. Publishing stays an owner decision.

Useful evidence still missing: one printed Malaysian or Singaporean Tamil calendar for 2026 or 2027.
