use calendar_core::astro::solar_terms;
use calendar_core::tong_sheng::pillars::{Error, Method, Pillar, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

fn pair(p: Pillar) -> (u8, u8) {
    (p.stem, p.branch)
}

#[test]
fn all_pilot_days_follow_the_reference_jie_sequence() {
    let calendar = SolarCalendar::build().unwrap();
    let mut crossings = Vec::new();
    for row in include_str!("../../../tests/fixtures/solar-terms-jpl-1900-2100.csv").lines() {
        if !row.starts_with("2026,") && !row.starts_with("2027,") && !row.starts_with("2028,") {
            continue;
        }
        let mut fields = row.split(',').skip(1);
        let longitude: u16 = fields.next().unwrap().parse().unwrap();
        let ut: f64 = fields.next().unwrap().parse().unwrap();
        if longitude % 30 == 15 {
            crossings.push(((ut + 5.0 / 6.0).floor() as i64, longitude, ut));
        }
    }
    assert_eq!(crossings.len(), 36);
    let mut year = (1, 5); // Yi Si, before Li Chun 2026
    let mut month = (4, 0); // Wu Zi, before Xiao Han 2026
    let advance = |(s, b): (u8, u8)| ((s + 1) % 10, (b + 1) % 12);
    let mut next = crossings.into_iter().peekable();
    for n in 0..1096 {
        let jdn = date("2026-01-01").to_jdn() + n;
        let day = CivilDate::from_jdn(jdn);
        let result = calendar.on_date(day).unwrap();
        assert_eq!(result.method, Method::JieDateV1);
        if let Some((_, longitude, ut)) = next.next_if(|c| c.0 == jdn) {
            let before = calendar.at_ut(ut - 1.0 / 24.0).unwrap();
            assert_eq!(pair(before.year.unwrap()), year);
            assert_eq!(pair(before.month.unwrap()), month);
            month = advance(month);
            if longitude == 315 {
                year = advance(year);
            }
            let after = calendar.at_ut(ut + 1.0 / 24.0).unwrap();
            assert_eq!(after.method, Method::JieInstantV1);
            assert_eq!(pair(after.year.unwrap()), year);
            assert_eq!(pair(after.month.unwrap()), month);
            let boundary = after.month.unwrap().start;
            assert_eq!(boundary.term.longitude, longitude);
            assert_eq!(before.month.unwrap().end, boundary);
            assert!((boundary.earliest..=boundary.latest).contains(&ut));
            for t in [boundary.earliest, boundary.term.ut_jd, ut] {
                let at = calendar.at_ut(t).unwrap();
                assert_eq!(at.month, Err(Error::UncertainBoundary));
                if longitude == 315 {
                    assert_eq!(at.year, Err(Error::UncertainBoundary));
                } else {
                    assert_eq!(pair(at.year.unwrap()), year);
                }
            }
            assert_eq!(calendar.at_ut(boundary.latest).unwrap(), after);
        }
        assert_eq!(pair(result.year.unwrap()), year, "{day:?}");
        let m = result.month.unwrap();
        assert_eq!(pair(m), month, "{day:?}");
        let midnight = jdn as f64 - (0.5 + 8.0 / 24.0);
        assert!(m.start.latest <= midnight && midnight < m.end.earliest);
    }
    assert!(next.next().is_none());
}

#[test]
fn li_chun_is_not_new_year_or_a_sampled_time_of_day() {
    let calendar = SolarCalendar::build().unwrap();
    let pillars = |text| {
        let p = calendar.on_date(date(text)).unwrap();
        (pair(p.year.unwrap()), pair(p.month.unwrap()))
    };
    assert_eq!(pillars("2026-02-03"), ((1, 5), (5, 1)));
    assert_eq!(pillars("2026-02-04"), ((2, 6), (6, 2)));
    let local_one = calendar
        .at_ut(date("2026-02-04").to_jdn() as f64 - 0.5 - 7.0 / 24.0)
        .unwrap();
    assert_eq!(pair(local_one.year.unwrap()), (1, 5));
    assert_eq!(pair(local_one.month.unwrap()), (5, 1));
    assert_eq!(pillars("2026-02-17"), pillars("2026-02-16"));
    assert_eq!(pillars("2028-01-26"), ((3, 7), (9, 1)));
    assert_eq!(pillars("2028-02-04"), ((4, 8), (0, 2)));
}

#[test]
fn leap_fifth_month_does_not_reset_solar_months() {
    let calendar = SolarCalendar::build().unwrap();
    let month = |text| calendar.on_date(date(text)).unwrap().month.unwrap();
    assert_eq!(month("2028-06-22"), month("2028-06-23"));
    assert_eq!(month("2028-07-21"), month("2028-07-22"));
    assert_eq!(pair(month("2028-07-05")), (4, 6));
    assert_eq!(pair(month("2028-07-06")), (5, 7));
}

#[test]
fn range_and_context_are_distinct_from_bad_input() {
    let calendar = SolarCalendar::build().unwrap();
    let mut invalid = date("2026-02-28");
    invalid.day = 29;
    assert_eq!(calendar.on_date(invalid), Err(Error::InvalidDate));
    for t in [f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
        assert_eq!(calendar.at_ut(t), Err(Error::InvalidInstant));
    }
    for d in ["2025-12-31", "2029-01-01"] {
        assert_eq!(calendar.on_date(date(d)), Err(Error::OutsideRange));
    }
    for (d, inside) in [("2026-01-01", true), ("2029-01-01", false)] {
        let t = date(d).to_jdn() as f64 - 5.0 / 6.0;
        assert_eq!(calendar.at_ut(t).is_ok(), inside);
        assert_eq!(calendar.at_ut(t - 1.0 / 86400.0).is_ok(), !inside);
    }
    let first = calendar.on_date(date("2026-01-01")).unwrap();
    assert_eq!(first.month.unwrap().start.term.date.year, 2025);
    let last = calendar.on_date(date("2028-12-31")).unwrap();
    assert_eq!(last.year.unwrap().end.term.date.year, 2029);
    assert_eq!(last.month.unwrap().end.term.date.year, 2029);
}

#[test]
fn principal_terms_never_trigger_a_transition() {
    let calendar = SolarCalendar::build().unwrap();
    for year in 2026..=2028 {
        for t in solar_terms(year)
            .unwrap()
            .iter()
            .filter(|t| t.longitude % 30 == 0)
        {
            assert_eq!(calendar.at_ut(t.ut_jd - 0.5), calendar.at_ut(t.ut_jd + 0.5));
        }
    }
}
