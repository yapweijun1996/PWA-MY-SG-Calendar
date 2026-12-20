use calendar_core::tong_sheng::deities::{Deity::*, Path::*};
use calendar_core::tong_sheng::officers::Officer;
use calendar_core::tong_sheng::pillars::{Error, Method, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn yin_month_zi_day_starts_a_complete_cycle_and_wraps() {
    let calendar = SolarCalendar::build().unwrap();
    let start = date("2026-02-07");
    for (offset, expected) in [
        (QingLong, Yellow),
        (MingTang, Yellow),
        (TianXing, Black),
        (ZhuQue, Black),
        (JinKui, Yellow),
        (TianDe, Yellow),
        (BaiHu, Black),
        (YuTang, Yellow),
        (TianLao, Black),
        (XuanWu, Black),
        (SiMing, Yellow),
        (GouChen, Black),
        (QingLong, Yellow),
    ]
    .into_iter()
    .enumerate()
    {
        let civil = start.add_days(offset as i64);
        let facts = calendar.deity_on_date(civil).unwrap();
        assert_eq!((facts.month.branch, facts.anchor_branch), (2, 0));
        assert_eq!((facts.deity, facts.deity.path()), expected, "{civil}");
        assert_eq!(facts.deity as usize, offset % 12);
    }
}

#[test]
fn li_chun_changes_path_even_when_the_officer_repeats() {
    let calendar = SolarCalendar::build().unwrap();
    for (text, branch, anchor, deity, path) in [
        ("2026-02-03", 8, 10, SiMing, Yellow),
        ("2026-02-04", 9, 0, XuanWu, Black),
    ] {
        let facts = calendar.deity_on_date(date(text)).unwrap();
        let officer = calendar.officer_on_date(date(text)).unwrap();
        assert_eq!(officer.officer, Officer::Wei);
        assert_eq!((facts.day, facts.month), (officer.day, officer.month));
        assert_eq!(facts.month_method, Method::JieDateV1);
        assert_eq!((facts.day.branch, facts.anchor_branch), (branch, anchor));
        assert_eq!((facts.deity, facts.deity.path()), (deity, path));
    }
    let midnight = date("2026-02-04").to_jdn() as f64 - 5.0 / 6.0;
    let at = |hours| calendar.deity_at_ut(midnight + hours / 24.0).unwrap();
    let before = at(1.0);
    let after = at(6.0);
    assert_eq!(before.month_method, Method::JieInstantV1);
    assert_eq!(before.day, after.day);
    assert_eq!((before.anchor_branch, before.deity), (10, GouChen));
    assert_eq!((after.anchor_branch, after.deity), (0, XuanWu));
    assert_eq!(at(23.0), after);
    assert_eq!(at(24.0).deity, SiMing);
}

#[test]
fn independent_daily_walk_across_all_jie_and_branch_pairs() {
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
        assert_eq!(calendar.deity_at_ut(ut), Err(Error::UncertainBoundary));
        let before = calendar.deity_at_ut(ut - 1.0 / 24.0).unwrap();
        let after = calendar.deity_at_ut(ut + 1.0 / 24.0).unwrap();
        assert_eq!(before.month.end, after.month.start);
        assert_eq!(after.anchor_branch, (before.anchor_branch + 2) % 12);
        // The two probes can also straddle midnight, advancing the day once.
        let back = if before.date == after.date { 2 } else { 1 };
        assert_eq!(after.deity as u8, (before.deity as u8 + 12 - back) % 12);
    }
    assert_eq!(jie.len(), 36);

    // Jan 1: Hai day in Zi month, three steps from Shen. Walk without using
    // the production branch formula, including both ends of the leap month.
    let first = date("2026-01-01").to_jdn();
    let mut expected = ZhuQue as u8;
    let mut seen = [[false; 12]; 12];
    for jdn in first..=date("2028-12-31").to_jdn() {
        if jdn != first {
            expected = (expected + if jie.contains(&jdn) { 11 } else { 1 }) % 12;
        }
        let civil = CivilDate::from_jdn(jdn);
        let facts = calendar.deity_on_date(civil).unwrap();
        assert_eq!(facts.date, civil);
        assert_eq!(facts.deity as u8, expected, "{civil}");
        let month = usize::from(facts.month.branch);
        let anchor = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6][month];
        assert_eq!(facts.anchor_branch, anchor, "{civil}");
        seen[month][usize::from(facts.day.branch)] = true;
    }
    assert!(seen.into_iter().flatten().all(|hit| hit));
}

#[test]
fn malformed_and_unsupported_queries_have_no_classification() {
    let calendar = SolarCalendar::build().unwrap();
    let mut invalid = date("2026-02-28");
    invalid.day = 29;
    assert_eq!(calendar.deity_on_date(invalid), Err(Error::InvalidDate));
    for ut in [f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
        assert_eq!(calendar.deity_at_ut(ut), Err(Error::InvalidInstant));
    }
    for text in ["2025-12-31", "2029-01-01"] {
        assert_eq!(calendar.deity_on_date(date(text)), Err(Error::OutsideRange));
        assert_eq!(
            calendar.deity_at_ut(date(text).to_jdn() as f64),
            Err(Error::OutsideRange)
        );
    }
}
