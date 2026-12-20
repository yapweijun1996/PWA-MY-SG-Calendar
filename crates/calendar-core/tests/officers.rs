use calendar_core::tong_sheng::officers::Officer::{self, *};
use calendar_core::tong_sheng::pillars::{Error, Method, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn yin_month_runs_from_jian_to_bi_then_wraps() {
    let calendar = SolarCalendar::build().unwrap();
    // 2026-02-09 is a Yin day in the Yin month. No jie in this sequence.
    let start = date("2026-02-09").to_jdn();
    for (n, expected) in [
        Jian, Chu, Man, Ping, Ding, Zhi, Po, Wei, Cheng, Shou, Kai, Bi, Jian,
    ]
    .into_iter()
    .enumerate()
    {
        let facts = calendar
            .officer_on_date(CivilDate::from_jdn(start + n as i64))
            .unwrap();
        assert_eq!(facts.month.branch, 2);
        assert_eq!(facts.officer, expected);
    }
}

#[test]
fn li_chun_repeats_by_date_but_changes_within_the_day_by_instant() {
    let calendar = SolarCalendar::build().unwrap();
    for (text, position, stem, branch, builder, expected) in [
        ("2026-02-03", 45, 4, 8, 1, Wei),    // Wu Shen
        ("2026-02-04", 46, 5, 9, 2, Wei),    // Ji You
        ("2026-02-05", 47, 6, 10, 2, Cheng), // Geng Xu
    ] {
        let p = calendar.officer_on_date(date(text)).unwrap();
        assert_eq!(p.date, date(text));
        assert_eq!(p.month_method, Method::JieDateV1);
        assert_eq!(
            (p.day.position, p.day.stem, p.day.branch),
            (position, stem, branch)
        );
        assert_eq!((p.month.branch, p.officer), (builder, expected));
    }
    let midnight = date("2026-02-04").to_jdn() as f64 - 5.0 / 6.0;
    let at = |hours| calendar.officer_at_ut(midnight + hours / 24.0).unwrap();
    let before = at(1.0);
    let after = at(6.0);
    assert_eq!(before.month_method, Method::JieInstantV1);
    assert_eq!(before.day, after.day);
    assert_eq!((before.month.branch, before.officer), (1, Cheng));
    assert_eq!((after.month.branch, after.officer), (2, Wei));
    assert_eq!(at(23.0).day, after.day);
    assert_eq!(at(24.0).officer, Cheng);
}

#[test]
fn reference_jie_repeat_once_and_instant_uncertainty_never_falls_back() {
    let calendar = SolarCalendar::build().unwrap();
    let mut jie = Vec::new();
    for row in include_str!("../../../tests/fixtures/solar-terms-jpl-1900-2100.csv").lines() {
        let mut fields = row.split(',');
        if !matches!(fields.next(), Some("2026" | "2027" | "2028")) {
            continue;
        }
        let longitude: u16 = fields.next().unwrap().parse().unwrap();
        if longitude % 30 != 15 {
            continue;
        }
        let ut: f64 = fields.next().unwrap().parse().unwrap();
        jie.push((ut + 5.0 / 6.0).floor() as i64);
        assert_eq!(calendar.officer_at_ut(ut), Err(Error::UncertainBoundary));
        let before = calendar.officer_at_ut(ut - 1.0 / 24.0).unwrap();
        let after = calendar.officer_at_ut(ut + 1.0 / 24.0).unwrap();
        assert_eq!(before.month.end, after.month.start);
        assert_eq!(after.month.start.term.longitude, longitude);
        // A near-midnight crossing can also advance the day between these probes.
        let step = if before.date == after.date { 11 } else { 0 };
        assert_eq!(after.officer as u8, (before.officer as u8 + step) % 12);
    }
    assert_eq!(jie.len(), 36);
    // Independently walk forward from Yi Hai in a Zi month, pausing on each jie.
    let first = date("2026-01-01").to_jdn();
    let mut expected = Officer::Bi as u8;
    for jdn in first..=date("2028-12-31").to_jdn() {
        if jdn != first && !jie.contains(&jdn) {
            expected = (expected + 1) % 12;
        }
        let civil = CivilDate::from_jdn(jdn);
        let p = calendar.officer_on_date(civil).unwrap();
        assert_eq!(p.officer as u8, expected, "{civil:?}");
        let midnight = jdn as f64 - 5.0 / 6.0;
        for ut in [midnight, midnight + 1.0 - 1.0 / 86400.0] {
            let instant = calendar.officer_at_ut(ut).unwrap();
            assert_eq!(instant.date, civil);
            assert_eq!(instant.day, p.day);
        }
    }
}

#[test]
fn lunar_leap_boundaries_do_not_change_the_builder() {
    let calendar = SolarCalendar::build().unwrap();
    let get = |text| calendar.officer_on_date(date(text)).unwrap();
    // HKO leap fifth month: June 23 through July 21. Xiao Shu is July 6.
    for (text, builder, expected) in [
        ("2028-06-22", 6, Cheng),
        ("2028-06-23", 6, Shou),
        ("2028-07-05", 6, Shou),
        ("2028-07-06", 7, Shou),
        ("2028-07-21", 7, Jian),
        ("2028-07-22", 7, Chu),
    ] {
        let p = get(text);
        assert_eq!((p.month.branch, p.officer), (builder, expected), "{text}");
    }
}

#[test]
fn invalid_or_outside_pilot_is_not_an_officer() {
    let calendar = SolarCalendar::build().unwrap();
    let mut bad = date("2026-02-28");
    bad.day = 29;
    assert_eq!(calendar.officer_on_date(bad), Err(Error::InvalidDate));
    assert_eq!(calendar.officer_at_ut(f64::NAN), Err(Error::InvalidInstant));
    for text in ["2025-12-31", "2029-01-01"] {
        assert_eq!(
            calendar.officer_on_date(date(text)),
            Err(Error::OutsideRange)
        );
        assert_eq!(
            calendar.officer_at_ut(date(text).to_jdn() as f64),
            Err(Error::OutsideRange)
        );
    }
}
