#![cfg(feature = "personal-research")]

use calendar_core::personal::{bazi, ziwei, Birth, InputError, LunarError, Region, TZDB_VERSION};
use calendar_core::CivilDate;

const REGIONS: [(Region, &str); 3] = [
    (Region::Singapore, "Asia/Singapore"),
    (Region::PeninsularMalaysia, "Asia/Kuala_Lumpur"),
    (Region::EastMalaysia, "Asia/Kuching"),
];

#[test]
fn one_birth_keeps_solar_and_lunar_uncertainty_independent() {
    for (region, _) in REGIONS {
        let charts = |date, minute| {
            let birth = Birth::new(CivilDate::parse(date).unwrap(), Some(minute), region).unwrap();
            (
                bazi::calculate(birth, bazi::LateZi::CivilDay),
                ziwei::calculate(birth, ziwei::LeapPolicy::KeepMonth),
            )
        };

        // Li Chun can obscure solar pillars without changing the lunar date.
        let (pillars, stars) = charts("2024-02-04", 16 * 60 + 27);
        assert_eq!(pillars.year, Err(bazi::Unavailable::UncertainBoundary));
        assert_eq!(pillars.month, Err(bazi::Unavailable::UncertainBoundary));
        assert!(pillars.day.is_ok() && pillars.hour.is_ok());
        assert_eq!(stars.unwrap().lunar.year(), 2023);

        // A disputed intercalary month has no role in the solar pillars.
        let (pillars, stars) = charts("1984-11-23", 12 * 60);
        assert!(pillars.year.is_ok() && pillars.month.is_ok());
        assert!(pillars.day.is_ok() && pillars.hour.is_ok());
        assert_eq!(stars, Err(ziwei::Error::Lunar(LunarError::Uncertain)));
    }
}

#[test]
fn scope_rejects_malformed_civil_labels_before_conversion() {
    let invalid = CivilDate {
        year: 2023,
        month: 2,
        day: 29,
    };
    for (region, _) in REGIONS {
        let check = |date, minute| Birth::new(date, minute, region).err();
        assert_eq!(check(invalid, None), Some(InputError::InvalidDate));
        for text in ["1899-12-31", "2101-01-01"] {
            assert_eq!(
                check(CivilDate::parse(text).unwrap(), Some(1439)),
                Some(InputError::OutsideRange)
            );
        }
        for text in ["1982-01-01", "2000-02-29", "2025-12-31"] {
            let date = CivilDate::parse(text).unwrap();
            for minute in [None, Some(0), Some(1439)] {
                assert_eq!(check(date, minute), None);
            }
            for minute in [1440, u16::MAX] {
                assert_eq!(check(date, Some(minute)), Some(InputError::InvalidMinute));
            }
        }
    }
}

#[test]
fn civil_minutes_partition_the_unknown_day_across_leap_and_year_boundaries() {
    assert_eq!(TZDB_VERSION, "2025b");
    for (region, id) in REGIONS {
        for text in ["1982-01-01", "1999-12-31", "2000-02-29", "2025-12-31"] {
            let date = CivilDate::parse(text).unwrap();
            let make = |minute| Birth::new(date, minute, region).unwrap();
            let day = make(None);
            assert_eq!(day.region().zone_id(), id);
            assert_eq!(day.offset_seconds(), 28_800);
            let (mut previous, end) = day.ut_interval();
            assert_eq!(end - previous, 1.0);
            for minute in 0..1440 {
                let interval = make(Some(minute)).ut_interval();
                assert_eq!(interval.0, previous);
                assert!(((interval.1 - interval.0) * 86400.0 - 60.0).abs() < 0.0001);
                previous = interval.1;
            }
            assert_eq!(previous, end);
            if let Ok(next) = Birth::new(date.add_days(1), Some(0), region) {
                assert_eq!(end, next.ut_interval().0);
            }
        }
        // J2000 noon UTC, independently of the host timezone.
        let at = Birth::new(CivilDate::parse("2000-01-01").unwrap(), Some(1200), region).unwrap();
        assert_eq!(at.ut_interval().0, 2_451_545.0);
    }
}

#[test]
fn historical_offsets_keep_seconds_and_distinguish_the_three_representatives() {
    for (text, expected) in [
        ("1900-01-01", [24_925, 24_406, 26_480]),
        ("1901-01-02", [24_925, 24_925, 26_480]),
        ("1925-01-01", [25_200, 25_200, 26_480]),
        ("1932-01-01", [25_200, 25_200, 27_000]),
        ("1936-01-01", [26_400, 26_400, 28_800]),
        ("1936-11-01", [26_400, 26_400, 30_000]),
        ("1941-09-02", [27_000, 27_000, 28_800]),
        ("1944-06-01", [32_400; 3]),
        ("1970-01-01", [27_000, 27_000, 28_800]),
        ("2100-12-31", [28_800; 3]),
    ] {
        let date = CivilDate::parse(text).unwrap();
        for ((region, _), offset) in REGIONS.into_iter().zip(expected) {
            let birth = Birth::new(date, Some(720), region).unwrap();
            assert_eq!(birth.offset_seconds(), offset, "{region:?} {text}");
            assert_eq!(
                Birth::new(date, None, region).unwrap().offset_seconds(),
                offset
            );
            let shift = (date.to_jdn() as f64 - birth.ut_interval().0) * 86_400.0;
            assert!((shift - f64::from(offset)).abs() < 0.0001);
        }
    }
}

#[test]
fn historical_wall_gaps_and_folds_are_rejected_without_coercion() {
    use InputError::{AmbiguousTime as Fold, NonexistentTime as Gap, TransitionDay};
    use Region::*;
    let check = |region, text: &str, start: u16, end: u16, reason| {
        let day = CivilDate::parse(text).unwrap();
        assert_eq!(Birth::new(day, None, region).err(), Some(TransitionDay));
        let at = |m: i64| {
            Birth::new(
                day.add_days(m.div_euclid(1440)),
                Some(m.rem_euclid(1440) as u16),
                region,
            )
        };
        let before = at(i64::from(start) - 1).unwrap();
        let after = at(i64::from(end)).unwrap();
        for m in start..end {
            assert_eq!(at(m.into()).err(), Some(reason), "{region:?} {day} {m}");
        }
        // The valid labels flanking a gap are consecutive in UT except for
        // the rejected partial minute of the earliest mean-time changes.
        let elapsed = (after.ut_interval().0 - before.ut_interval().1) * 86_400.;
        if reason == Gap {
            assert!((-0.0001..60.).contains(&elapsed));
        } else {
            assert!((elapsed - f64::from(end - start) * 120.).abs() < 0.0001);
        }
    };
    check(PeninsularMalaysia, "1901-01-01", 0, 9, Gap);
    check(EastMalaysia, "1926-03-01", 0, 9, Gap);
    for region in [Singapore, PeninsularMalaysia] {
        check(region, "1905-06-01", 0, 5, Gap);
        check(region, "1933-01-01", 0, 20, Gap);
        check(region, "1941-09-01", 0, 10, Gap);
        check(region, "1942-02-16", 0, 90, Gap);
        check(region, "1945-09-11", 1350, 1440, Fold);
        check(region, "1981-12-31", 1410, 1440, Gap);
    }
    check(EastMalaysia, "1933-01-01", 0, 30, Gap);
    for year in 1935..=1941 {
        check(EastMalaysia, &format!("{year}-09-14"), 0, 20, Gap);
        check(EastMalaysia, &format!("{year}-12-13"), 1420, 1440, Fold);
    }
    check(EastMalaysia, "1942-02-16", 0, 60, Gap);
    check(EastMalaysia, "1945-09-11", 1380, 1440, Fold);
}
