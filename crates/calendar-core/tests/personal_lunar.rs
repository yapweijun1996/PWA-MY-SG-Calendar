#![cfg(feature = "personal-research")]

use calendar_core::personal::{lunar, LunarError};
use calendar_core::{BuildError, CivilDate, LunarTable};

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

fn check(day: CivilDate, expected: (i32, u8, u8, bool)) {
    let result = lunar::resolve(day).unwrap_or_else(|error| panic!("{day}: {error:?}"));
    assert_eq!(
        (result.year(), result.month(), result.day(), result.leap()),
        expected,
        "{day}"
    );
}

#[test]
fn compares_every_hko_fixture_day_in_2023_through_2025() {
    let rows = include_str!("../../../tests/fixtures/chinese-hko-2023-2025-2028.csv");
    let mut next = date("2023-01-01");
    let mut year = 2022;
    for line in rows
        .lines()
        .filter(|s| !s.starts_with('#') && !s.is_empty())
    {
        let fields: Vec<_> = line.split(',').collect();
        let civil = date(fields[0]);
        if civil.year == 2028 {
            continue;
        }
        assert_eq!(civil, next);
        let month = fields[1].parse().unwrap();
        let day = fields[2].parse().unwrap();
        let leap = fields[3] == "1";
        if (month, day, leap) == (1, 1, false) {
            year += 1;
        }
        check(civil, (year, month, day, leap));
        next = next.add_days(1);
    }
    assert_eq!(next, date("2026-01-01"));
    assert_eq!(year, 2025);
}

#[test]
fn historical_new_years_and_intercalary_months() {
    // Spot checks against Hong Kong Observatory Gregorian-Lunar Calendar Conversion
    // Tables, including both fourth months in 1982.
    // https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/1982e.pdf
    // Other years use the same directory and filename convention.
    for (civil, expected) in [
        ("1982-01-01", (1981, 12, 7, false)),
        ("1982-01-24", (1981, 12, 30, false)),
        ("1982-01-25", (1982, 1, 1, false)),
        ("1982-04-24", (1982, 4, 1, false)),
        ("1982-05-23", (1982, 4, 1, true)),
        ("1984-01-01", (1983, 11, 29, false)),
        ("1984-10-24", (1984, 10, 1, false)),
        ("1988-02-16", (1987, 12, 29, false)),
        ("1988-02-17", (1988, 1, 1, false)),
        // Late +08 conjunctions where ICU 78.3 starts the month a day later.
        ("1999-01-17", (1998, 12, 1, false)),
        ("2005-02-08", (2004, 12, 30, false)),
        ("2005-02-09", (2005, 1, 1, false)),
        ("2012-08-17", (2012, 7, 1, false)),
    ] {
        check(date(civil), expected);
    }
    // The 1984 HKO table lists leap month 10, but a plausible shift in the
    // solstice day changes the month label. No definitive date may escape.
    assert_eq!(
        lunar::resolve(date("1984-11-23")),
        Err(LunarError::Uncertain)
    );
}

#[test]
fn rejects_invalid_outside_and_uncertain_dates_distinctly() {
    let malformed = CivilDate {
        year: 2023,
        month: 2,
        day: 29,
    };
    assert_eq!(lunar::resolve(malformed), Err(LunarError::InvalidDate));
    for edge in ["1899-12-31", "2101-01-01"] {
        assert_eq!(lunar::resolve(date(edge)), Err(LunarError::OutsideRange));
    }
    // A near-midnight new moon can move the start of this month.
    assert_eq!(
        lunar::resolve(date("2018-11-07")),
        Err(LunarError::Uncertain)
    );
    assert!(matches!(
        LunarTable::build(1982, 2026),
        Err(BuildError::OutOfSupportedRange)
    ));
}

#[test]
fn original_study_window_retains_the_same_uncertainty_count() {
    let start = date("1982-01-01").to_jdn();
    let end = date("2026-01-01").to_jdn();
    let mut uncertain = 0;
    for jdn in start..end {
        let day = CivilDate::from_jdn(jdn);
        match lunar::resolve(day) {
            Ok(lunar) => {
                assert!((1..=12).contains(&lunar.month()));
                assert!((1..=30).contains(&lunar.day()));
                assert!((day.year - 1..=day.year).contains(&lunar.year()));
            }
            Err(LunarError::Uncertain) => uncertain += 1,
            Err(error) => panic!("{day}: {error:?}"),
        }
    }
    assert_eq!((end - start, uncertain), (16_071, 237));
}

#[test]
fn all_complete_winter_spans_match_usno_month_starts_and_jpl_principal_terms() {
    // Reconstruct lunations from independent event times. This checks the computed
    // calendar under the same civil-day rules, not the authority of those rules.
    let usno = include_str!("../../../tests/fixtures/moon-phases-usno-1900-2100.csv");
    let jpl = include_str!("../../../tests/fixtures/solar-terms-jpl-1900-2100.csv");
    let mut starts = Vec::new();
    for line in usno.lines().filter(|line| line.ends_with(",New Moon")) {
        let fields: Vec<_> = line.split(',').collect();
        let year = fields[0].parse().unwrap();
        let day =
            CivilDate::new(year, fields[1].parse().unwrap(), fields[2].parse().unwrap()).unwrap();
        let ut_hour: u8 = fields[3].split_once(':').unwrap().0.parse().unwrap();
        starts.push(day.to_jdn() + i64::from(ut_hour >= 16));
    }
    let mut winters = Vec::new();
    let mut principal = vec![false; starts.len()];
    for line in jpl.lines() {
        let mut fields = line.split(',');
        if !matches!(fields.next().unwrap().parse::<i32>(), Ok(1900..=2100)) {
            continue;
        }
        let longitude: u16 = fields.next().unwrap().parse().unwrap();
        if !longitude.is_multiple_of(30) {
            continue;
        }
        let ut: f64 = fields.next().unwrap().parse().unwrap();
        let local = (ut + 0.5 + 8.0 / 24.0).floor() as i64;
        let count = starts.partition_point(|&start| start <= local);
        if count == 0 {
            continue;
        }
        principal[count - 1] = true;
        if longitude == 270 {
            winters.push(count - 1);
        }
    }
    assert_eq!(winters.len(), 201);
    let mut compared = 0;
    for w in winters.windows(2) {
        let (start, end) = (w[0], w[1]);
        let leap = match end - start {
            12 => end,
            13 => (start + 1..end).find(|&i| !principal[i]).unwrap(),
            n => panic!("unexpected length {n}"),
        };
        let winter_year = CivilDate::from_jdn(starts[start]).year;
        for i in start..end {
            let month = (10 + i - start - usize::from(i >= leap)) % 12 + 1;
            let year = winter_year + i32::from(month <= 10);
            for jdn in starts[i]..starts[i + 1] {
                let civil = CivilDate::from_jdn(jdn);
                if lunar::resolve(civil) == Err(LunarError::Uncertain) {
                    continue;
                }
                check(
                    civil,
                    (year, month as u8, (jdn - starts[i] + 1) as u8, i == leap),
                );
                compared += 1;
            }
        }
    }
    assert_eq!(compared, 72_523);
}

#[test]
fn all_stable_days_round_trip_with_exact_month_identity() {
    let start = date("1900-01-01").to_jdn();
    let end = date("2101-01-01").to_jdn();
    let mut uncertain = 0;
    let mut leap = 0;
    for jdn in start..end {
        let civil = CivilDate::from_jdn(jdn);
        match lunar::resolve(civil) {
            Ok(d) => {
                assert_eq!(
                    lunar::to_gregorian(d.year(), d.month(), d.day(), d.leap()),
                    Ok(civil),
                    "{civil}"
                );
                leap += usize::from(d.leap());
            }
            Err(LunarError::Uncertain) => uncertain += 1,
            Err(error) => panic!("{civil}: {error:?}"),
        }
    }
    assert_eq!((end - start, uncertain, leap), (73_414, 505, 2_050));
}

#[test]
fn inverse_checks_edges_and_never_normalizes_impossible_or_uncertain_dates() {
    use lunar::to_gregorian as civil;
    use LunarError::*;
    check(date("1900-01-01"), (1899, 12, 1, false));
    check(date("1900-01-31"), (1900, 1, 1, false));
    check(date("2100-12-31"), (2100, 12, 1, false));
    assert_eq!(civil(1899, 11, 1, false), Err(OutsideRange));
    assert_eq!(civil(2100, 12, 2, false), Err(OutsideRange));
    assert_eq!(civil(2023, 2, 15, true), Ok(date("2023-04-05")));
    assert_eq!(civil(2023, 2, 15, false), Ok(date("2023-03-06")));
    assert_eq!(civil(1984, 10, 1, true), Err(Uncertain));
    assert_eq!(civil(2023, 2, 30, true), Err(InvalidDate));
    assert_eq!(civil(2024, 1, 1, true), Err(InvalidDate));
    for (month, day) in [(0, 1), (13, 1), (2, 0), (2, 31)] {
        assert_eq!(civil(2024, month, day, false), Err(InvalidDate));
    }
}
