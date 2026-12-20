use calendar_core::tong_sheng::{day_facts, DayFacts, FactError};
use calendar_core::CivilDate;

#[test]
fn anchor_wraparound_and_civil_boundaries() {
    // Independent daytime checkpoints and sources are recorded in docs/TONG-SHENG.md.
    for (text, position, stem, branch) in [
        ("1900-01-01", 11, 0, 10), // 甲戌
        ("2000-01-06", 60, 9, 11), // 癸亥
        ("2000-01-07", 1, 0, 0),   // 甲子
        ("2012-12-27", 59, 8, 10), // 壬戌
        ("2019-01-29", 3, 2, 2),   // 丙寅
        ("2022-03-12", 1, 0, 0),   // 甲子
        ("2026-02-04", 46, 5, 9),  // 己酉, Li Chun
        ("2026-02-17", 59, 8, 10), // 壬戌, lunar new year
        ("2028-06-23", 16, 5, 3),  // 己卯, leap lunar month starts
        ("2100-12-31", 44, 3, 7),  // 丁未
    ] {
        let date = CivilDate::parse(text).unwrap();
        assert_eq!(
            day_facts(date),
            Ok(DayFacts {
                position,
                stem,
                branch
            }),
            "{text}"
        );
    }
}

#[test]
fn distinguishes_impossible_dates_from_unsupported_years() {
    for (year, month, day) in [
        (1900, 2, 29),
        (2100, 2, 29),
        (2026, 4, 31),
        (2026, 0, 1),
        (2026, 13, 1),
        (2026, 1, 0),
        (2026, 1, 32),
    ] {
        let date = CivilDate { year, month, day };
        assert_eq!(day_facts(date), Err(FactError::InvalidDate), "{date}");
    }
    for text in ["1899-12-31", "2101-01-01"] {
        let date = CivilDate::parse(text).unwrap();
        assert_eq!(day_facts(date), Err(FactError::OutsideRange), "{text}");
    }
}

#[test]
fn every_civil_date_matches_the_fixed_day_rule() {
    // Enumerate Gregorian days independently of CivilDate's JDN and add_days.
    // RD 1 is 0001-01-01. Calendrical Calculations: one-based cycle of RD - 45.
    let mut rd = 693_596; // 1900-01-01
    let mut pilot_days = 0;
    for year in 1900..=2100 {
        let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
        let lengths = [
            31,
            if leap { 29 } else { 28 },
            31,
            30,
            31,
            30,
            31,
            31,
            30,
            31,
            30,
            31,
        ];
        for (month, length) in lengths.into_iter().enumerate() {
            for day in 1..=length {
                let date = CivilDate::new(year, month as u8 + 1, day).unwrap();
                let facts = day_facts(date).unwrap();
                assert_eq!(facts.position, ((rd - 46) % 60 + 1) as u8, "{date}");
                assert_eq!(facts.stem, ((rd - 46) % 10) as u8, "{date}");
                assert_eq!(facts.branch, ((rd - 46) % 12) as u8, "{date}");
                if (2026..=2028).contains(&year) {
                    pilot_days += 1;
                }
                rd += 1;
            }
        }
    }
    assert_eq!(rd - 693_596, 73_414);
    assert_eq!(pilot_days, 1_096);
}
