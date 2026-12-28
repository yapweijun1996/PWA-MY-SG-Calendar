#![cfg(feature = "personal-research")]

use calendar_core::personal::{
    bazi::{calculate, ten_god, Chart, LateZi, Pillar, TenGod, Unavailable},
    Birth, Element, Region,
};
use calendar_core::CivilDate;
use LateZi::{CivilDay, NextDay, NextHourStem};
use Unavailable::{UncertainBoundary, UnknownTime};

fn sample(date: &str, minute: Option<u16>, policy: LateZi) -> Chart {
    let date = CivilDate::parse(date).unwrap();
    calculate(Birth::new(date, minute, Region::Singapore).unwrap(), policy)
}

fn pair(result: Result<Pillar, Unavailable>) -> (u8, u8) {
    let p = result.unwrap();
    (p.stem, p.branch)
}

fn at_reference(ut: f64, minutes: i64) -> Chart {
    // Independent Singapore offsets for the JPL samples. No term in this
    // fixture is within an hour of a clock change. Locate the containing
    // civil minute after applying the exact historical offset in seconds.
    let d = CivilDate::from_jdn((ut + 0.5).floor() as i64);
    let seconds = match d.year * 10_000 + i32::from(d.month) * 100 + i32::from(d.day) {
        ..19050601 => 24_925,
        19050601..19330101 => 25_200,
        19330101..19410901 => 26_400,
        19410901..19420216 | 19450912..19820101 => 27_000,
        19420216..19450912 => 32_400,
        19820101.. => 28_800,
    };
    let local = ((ut + 0.5) * 1440.0 + f64::from(seconds) / 60.).floor() as i64 + minutes;
    let date = CivilDate::from_jdn(local / 1440);
    let birth = Birth::new(date, Some((local % 1440) as u16), Region::Singapore).unwrap();
    calculate(birth, CivilDay)
}

#[test]
fn all_2412_jie_advance_once_and_principal_terms_do_not() {
    // December 1899 after Major Snow: Ji Hai year, Bing Zi month.
    let mut year = (5, 11);
    let mut month = (2, 0);
    let advance = |(s, b): (u8, u8)| ((s + 1) % 10, (b + 1) % 12);
    let mut counts = (0, 0, 0);
    for row in include_str!("../../../tests/fixtures/solar-terms-jpl-1900-2100.csv").lines() {
        let mut fields = row.split(',');
        if !matches!(fields.next().unwrap().parse::<i32>(), Ok(1900..=2100)) {
            continue;
        }
        let longitude: u16 = fields.next().unwrap().parse().unwrap();
        let ut: f64 = fields.next().unwrap().parse().unwrap();
        let at = at_reference(ut, 0);
        if longitude.is_multiple_of(30) {
            assert_eq!((pair(at.year), pair(at.month)), (year, month), "{row}");
            counts.0 += 1;
            continue;
        }
        let before = at_reference(ut, -60);
        let after = at_reference(ut, 60);
        assert_eq!(
            (pair(before.year), pair(before.month)),
            (year, month),
            "{row}"
        );
        let edge = before.month.unwrap().solar_period.unwrap()[1];
        assert_eq!(edge, after.month.unwrap().solar_period.unwrap()[0]);
        assert_eq!(edge.term.longitude, longitude);
        assert!((edge.earliest..=edge.latest).contains(&ut), "{row}");
        assert_eq!(at.month, Err(UncertainBoundary));
        assert!(at.day.is_ok() && at.hour.is_ok());
        if longitude == 315 {
            assert_eq!(at.year, Err(UncertainBoundary));
            year = advance(year);
            counts.2 += 1;
        } else {
            assert_eq!(pair(at.year), year);
        }
        month = advance(month);
        assert_eq!(
            (pair(after.year), pair(after.month)),
            (year, month),
            "{row}"
        );
        counts.1 += 1;
    }
    assert_eq!(counts, (2_412, 2_412, 201));
}

#[test]
fn li_chun_uses_the_full_input_interval_and_preserves_independent_fields() {
    let on = |time| sample("2024-02-04", time, CivilDay);
    let before = on(Some(15 * 60 + 30));
    assert_eq!((pair(before.year), pair(before.month)), ((9, 3), (1, 1)));
    let after = on(Some(17 * 60 + 30));
    assert_eq!((pair(after.year), pair(after.month)), ((0, 4), (2, 2)));
    for at in [on(Some(16 * 60 + 27)), on(None)] {
        assert_eq!(at.year, Err(UncertainBoundary));
        assert_eq!(at.month, Err(UncertainBoundary));
        assert_eq!(pair(at.day), (4, 10));
    }
    assert_eq!(on(None).hour, Err(UnknownTime));

    // The minutes that straddle either edge are both ambiguous.
    let edge = before.year.unwrap().solar_period.unwrap()[1];
    let first = edge.earliest - 1.0 / 86_400.0;
    let last = edge.latest + 1.0 / 86_400.0;
    assert_eq!(at_reference(first, -1).year, before.year);
    assert_eq!(at_reference(first, 0).year, Err(UncertainBoundary));
    assert_eq!(at_reference(last, 0).year, Err(UncertainBoundary));
    assert_eq!(at_reference(last, 1).year, after.year);

    // Lunar New Year leaves the solar year and month unchanged (example Z1).
    let lunar_new_year = sample("2024-02-10", Some(30), CivilDay);
    assert_eq!(pair(lunar_new_year.year), (0, 4));
    assert_eq!(pair(lunar_new_year.month), (2, 2));
    assert_eq!(pair(lunar_new_year.day), (0, 4));
    assert_eq!(pair(lunar_new_year.hour), (0, 0));
}

#[test]
fn straddling_midnight_can_affect_two_local_dates_without_changing_the_year() {
    // The reference crossing lies just after midnight on March 6. A daily
    // label alone would miss that both dates overlap the screening window.
    for date in ["2014-03-05", "2014-03-06"] {
        let chart = sample(date, None, CivilDay);
        assert_eq!(chart.month, Err(UncertainBoundary));
        assert_eq!(pair(chart.year), (0, 6));
        assert!(chart.day.is_ok());
    }
    assert_eq!(
        pair(sample("2014-03-05", Some(720), CivilDay).month),
        (2, 2)
    );
    assert_eq!(
        pair(sample("2014-03-06", Some(720), CivilDay).month),
        (3, 3)
    );
}

#[test]
fn stable_worked_chart_and_range_edges() {
    // 6tail EightChar.test.js test1. Day master Xin has three visible relationships.
    let c = sample("2005-12-23", Some(8 * 60 + 37), CivilDay);
    assert_eq!(
        [c.year, c.month, c.day, c.hour].map(pair),
        [(1, 9), (4, 0), (7, 5), (8, 4)]
    );
    assert_eq!(c.year.unwrap().ten_god, Some(TenGod::IndirectWealth));
    assert_eq!(c.month.unwrap().ten_god, Some(TenGod::DirectResource));
    assert_eq!(c.hour.unwrap().ten_god, Some(TenGod::HurtingOfficer));
    for (date, minute) in [
        ("1900-01-01", 0),
        ("1982-01-01", 0),
        ("2025-12-31", 1439),
        ("2100-12-31", 1439),
    ] {
        let c = sample(date, Some(minute), NextDay);
        assert!(c.year.is_ok() && c.month.is_ok() && c.day.is_ok() && c.hour.is_ok());
    }
}

#[test]
fn late_zi_separates_day_master_from_the_hour_basis() {
    // B2. Only the latter two rows are 6tail comparison cases.
    for (policy, day, basis, hour) in [
        (CivilDay, (6, 0), 6, (2, 0)),
        (NextHourStem, (6, 0), 7, (4, 0)),
        (NextDay, (7, 1), 7, (4, 0)),
    ] {
        let at = |m| sample("1988-02-15", Some(m), policy);
        assert_eq!(pair(at(1379).day), (6, 0));
        assert_eq!(pair(at(1379).hour), (3, 11));
        for minute in [1380, 1410, 1439] {
            let chart = at(minute);
            assert_eq!(chart.policy, policy);
            assert_eq!(pair(chart.day), day);
            assert_eq!(chart.hour_basis_stem, Ok(basis));
            assert_eq!(pair(chart.hour), hour);
            assert_eq!(chart.hour.unwrap().ten_god, ten_god(day.0, hour.0));
        }
        for minute in [0, 59, 60] {
            let next = sample("1988-02-16", Some(minute), policy);
            assert_eq!(pair(next.day), (7, 1));
            assert_eq!(pair(next.hour), if minute == 60 { (5, 1) } else { (4, 0) });
        }
        let unknown = sample("1988-02-15", None, policy);
        assert_eq!(unknown.hour, Err(UnknownTime));
        assert_eq!(unknown.hour_basis_stem, Err(UnknownTime));
        assert_eq!(pair(unknown.year), (4, 4));
        assert_eq!(pair(unknown.month), (0, 2));
        if policy == NextDay {
            assert_eq!(unknown.day, Err(UnknownTime));
            assert_eq!(unknown.month.unwrap().ten_god, None);
            assert_eq!(unknown.year.unwrap().ten_god, None);
        } else {
            assert_eq!(pair(unknown.day), (6, 0));
            assert_eq!(
                unknown.year.unwrap().ten_god,
                Some(TenGod::IndirectResource)
            );
        }
    }
}

#[test]
fn complete_day_cycle_and_hour_transitions_match_hour_stem_table() {
    use Element::*;
    let elements = [
        Wood, Wood, Fire, Fire, Earth, Earth, Metal, Metal, Water, Water,
    ];
    // HKO table 5, one row per day-stem pair (Jia/Ji through Wu/Gui).
    let rows = [
        b"012345678901",
        b"234567890123",
        b"456789012345",
        b"678901234567",
        b"890123456789",
    ];
    let anchor = CivilDate::parse("2000-01-07").unwrap();
    for index in 0..60 {
        let date = anchor.add_days(index);
        for branch in 0..12 {
            let start = if branch == 0 { 0 } else { branch * 120 - 60 };
            for minute in [start, branch * 120 + 59] {
                let chart = calculate(
                    Birth::new(date, Some(minute), Region::Singapore).unwrap(),
                    CivilDay,
                );
                let day = chart.day.unwrap();
                assert_eq!(day.stem, (index % 10) as u8);
                assert_eq!(day.branch, (index % 12) as u8);
                assert_eq!(day.ten_god, None);
                assert_eq!(day.element, elements[index as usize % 10]);
                let stem = rows[index as usize % 5][branch as usize] - b'0';
                assert_eq!(pair(chart.hour), (stem, branch as u8));
                assert_eq!(chart.hour.unwrap().element, elements[stem as usize]);
            }
        }
    }
}

#[test]
fn ten_gods_for_all_visible_stem_pairs() {
    use TenGod::*;
    // Day master rows and comparison columns both run Jia through Gui.
    let labels = [
        Peer,
        RobWealth,
        EatingGod,
        HurtingOfficer,
        IndirectWealth,
        DirectWealth,
        SevenKillings,
        DirectOfficer,
        IndirectResource,
        DirectResource,
    ];
    let matrix = [
        "0123456789",
        "1032547698",
        "8901234567",
        "9810325476",
        "6789012345",
        "7698103254",
        "4567890123",
        "5476981032",
        "2345678901",
        "3254769810",
    ];
    for (day, row) in matrix.iter().enumerate() {
        for (other, value) in row.bytes().enumerate() {
            assert_eq!(
                ten_god(day as u8, other as u8),
                Some(labels[(value - b'0') as usize])
            );
        }
    }
    assert_eq!(ten_god(10, 0), None);
    assert_eq!(ten_god(0, 255), None);
}

#[test]
fn historical_civil_offsets_follow_the_same_li_chun_instant() {
    // JPL 1900 Li Chun at JD 2415054.744092, about 05:51:30 UT.
    let date = CivilDate::new(1900, 2, 4).unwrap();
    for (region, minute) in [
        (Region::Singapore, 766),
        (Region::PeninsularMalaysia, 758),
        (Region::EastMalaysia, 792),
    ] {
        let at = |m| calculate(Birth::new(date, Some(m), region).unwrap(), CivilDay);
        let edge = at(minute);
        assert_eq!(
            (edge.year, edge.month),
            (Err(UncertainBoundary), Err(UncertainBoundary))
        );
        assert_eq!(pair(at(minute - 45).year), (5, 11));
        assert_eq!(pair(at(minute + 45).year), (6, 0));
    }
}
