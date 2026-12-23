# Tithi, nakshatra and Hindu festival dates: method and sources

Research of 2026-12-23 for [T29](../task.md). **Status: researched, not implemented.** The app shows no tithi or nakshatra.

**Result:** both are simple to calculate. Deepavali follows one published rule in all 23 years checked. Thaipusam does not: no rule tried here gives all 21 published dates. Holidays must keep coming from official records; a calculation can only be a cross-check.

## Definitions

| Term | Meaning | Calculation |
| --- | --- | --- |
| Tithi | The time in which the Moon gains 12° on the Sun; 30 in a lunar month | floor((Moon − Sun) / 12°) + 1. 15 ends at full moon, 30 at new moon |
| Nakshatra | One of 27 equal parts of the sidereal zodiac | floor(sidereal Moon / 13°20′) + 1. Pusam is 8 |

The [Calendar Reform Committee report](https://archive.org/details/calendar_reform_comittee_report) (Government of India, 1955) defines both this way. Tithi does not depend on the ayanamsa; nakshatra does. An ordinary calendar day carries the tithi current at sunrise, but each festival names its own time of day.

## Two ways to place the Moon

| | Modern | Vakya |
| --- | --- | --- |
| Sun and Moon | The app's own [Sun and Moon functions](../app/src/domain/sky-times.ts), less the Lahiri ayanamsa | Tables in Warren, [Kala Sankalita](https://archive.org/details/KalaSankalita) (Madras, 1825) |
| Moon table | Not needed | 248 daily positions after apogee, plus fixed steps for 248, 3,031, 12,372 and 1,600,984 days |

Moon at apogee after each period, in signs, degrees, minutes and seconds: 248 days 0 27 44 6; 3,031 days 11 7 31 1; 12,372 days 9 27 48 10; 1,600,984 days 7 2 0 7. To find the Moon, divide the days since the Kali epoch by these periods, largest first, add the steps, then add the table entry for the days left.

The 248 entries need not be copied. Mean motion with the equation asin(7/80 × sin(anomaly)) gives Warren's printed values for days 10, 100 and 248 within 0.01°. Three entries were compared, not all 248. Warren also applies small later corrections, which were left out here.

## Checks of the times

[prohithar.com](https://www.prohithar.com) prints times in both systems (India time, 2026).

| End of | Modern, printed | Modern, here | Vakya, printed | Vakya, here |
| --- | --- | --- | --- | --- |
| Tithi 18, 31 August | 08:51 | 08:52 | | |
| Tithi 19, 1 September | 07:42 | 07:43 | 08:02 | 08:43 |
| Hasta, 13 September | 13:07 | 13:07 | 15:33 | 15:56 |
| Tithi 4, 15 September | 07:44 | 07:44 | | |
| Visakha, 16 September | | | 19:43 | 20:11 |
| Purattathi, 20 November | 06:56 | 06:59 | 04:17 | 04:47 |

The modern method is good to about 3 minutes. The Vakya model is 23 to 41 minutes late, so it is **not** ready to print times. The likely cause is the corrections left out; this was not tested.

Over ten years from 2020 the two methods, as modelled here, differ by a median of 2 hours and at most about 8 hours.

## Festival rules

The 1955 report has a list, "Criteria of some festivals for South India" (page 106). One ghatika (gh) is 24 minutes. Solar months are the [Tamil months](TAMIL-CALENDAR.md).

| Festival | Rule in the report |
| --- | --- |
| Deepavali (Naraka Chaturdashi) | Tithi 29 current for 4 gh before sunrise; if on two days, the first |
| Thaipusam | Pusam in Thai, "covering the period 6 ghatikas from sunrise"; if on two days, the first |
| Panguni Uttiram, Masi Magam | Uttiram in Panguni, Magam in Maasi, at 15 to 18 gh from sunrise; the full-moon day is also used |
| Karthigai Deepam | Karthigai star in the month Karthigai, in the evening |
| Aadi Amavasai, Thai Amavasai | New-moon tithi in the afternoon |
| Krishna Jayanthi (Smarta) | Tithi 23 in Aavani at midnight |
| Vaikunta Ekadasi | Tithi 11 in Margazhi |

A note adds that when a star or tithi comes twice in one solar month, the second is generally used.

## Checks of the dates

Holiday dates before 2026 come from [timeanddate.com](https://www.timeanddate.com/holidays/malaysia/thaipusam), a secondary source; 2026 and 2027 match the official records already in the app. Sunrise is at Kuala Lumpur.

**Deepavali, 2005 to 2027 (23 years).** Tithi 29 before sunrise, first such day from 17 October:

- Modern: 23 of 23.
- Vakya: 22 of 23. It gives 28 October in 2008 instead of 27 October, because in this model tithi 29 begins only at about sunrise on the 27th.

This includes 2014, when Singapore moved the holiday from 23 to 22 October; [time.sg](https://time.sg/public-holidays-2014), a secondary source, says the Hindu Endowments Board confirmed the date. The rule gives 22 October. For 2028 it allows two days, 17 October and 15 November, so the month needs care.

**Thaipusam, 2007 to 2027 (21 years).** Pusam current at one moment of the day; if on two days, the one nearer full moon:

| Moment after sunrise | Modern | Vakya |
| --- | --- | --- |
| Sunrise | 14 | 12 |
| 6 gh, the rule in the report | 17 | 16 |
| 15 gh (6 h) | 20 | 17 |
| 18 gh (7 h 12 min) | 20 | 20 |

- The published dates fit midday to early afternoon, not the 6 gh of the report. In 2017, 2024 and 2027 the 6 gh rule gives the next day in both methods.
- The midday window was chosen after seeing the dates. It is a finding to test, not a rule with a source.
- Modern misses 2008 (22 January instead of 23). Vakya at 18 gh misses 2025 (15 January instead of 11 February), a year with Pusam at both ends of Thai. The full-moon tie-break is also our own.

**MHS calendar 2023, 19 lunar festivals.** With the report's times where it gives them, and usual times otherwise, Vakya fits 18 and modern 16. Two of the times used are not the report's: Thaipusam was tested at 15 to 18 gh, and some festivals have no South Indian rule there. Vakya misses only Aadi Pooram, by a day. Modern misses that, Panguni Uttiram and Krishna Jayanthi, each by a day.

## What this means for the app

1. **Keep official records for holidays.** Thaipusam and Deepavali must not be calculated for display as holidays.
2. A tithi and nakshatra line is possible now with the modern method, labelled "modern, calculated", with end times.
3. Vakya times need Warren's remaining corrections first, then a new check against the printed times.
4. A cross-check that warns when a new official Deepavali date breaks the rule is cheap and useful. A Thaipusam check could only warn, not decide.

## Still missing

- A statement from the Malaysia Hindu Sangam or the Hindu Endowments Board of its rule for Thaipusam.
- One printed Malaysian or Singaporean almanac with tithi and nakshatra times.
- An official source for holiday dates before 2026.
