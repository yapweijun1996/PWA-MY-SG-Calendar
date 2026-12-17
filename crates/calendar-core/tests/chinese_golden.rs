use calendar_core::{CivilDate, LunarTable};

const HKO: &str = include_str!("../../../tests/fixtures/chinese-hko-2026-2027.csv");

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn matches_all_730_hko_days() {
    let table = LunarTable::build(2026, 2029).unwrap();
    let (mut checked, mut uncertain) = (0, 0);
    for line in HKO.lines().filter(|l| !l.starts_with('#') && !l.is_empty()) {
        let p: Vec<&str> = line.split(',').collect();
        let day = table.lookup(date(p[0])).expect("covered");
        let expected = (
            p[1].parse::<u8>().unwrap(),
            p[2].parse::<u8>().unwrap(),
            p[3] == "1",
        );
        assert_eq!(
            (day.month, day.day, day.leap),
            expected,
            "mismatch on {}",
            p[0]
        );
        checked += 1;
        uncertain += usize::from(day.uncertain);
    }
    assert_eq!(checked, 730);
    println!("uncertain days among the 730 HKO days: {uncertain}");
}

#[test]
fn lunar_new_year_2027_is_february_6() {
    let table = LunarTable::build(2026, 2029).unwrap();
    let d = table.lookup(date("2027-02-06")).unwrap();
    assert_eq!((d.month, d.day, d.leap), (1, 1, false));
    let before = table.lookup(date("2027-02-05")).unwrap();
    assert_eq!((before.month, before.day), (12, 29));
}

#[test]
fn known_leap_months_2020_to_2036() {
    let table = LunarTable::build(2020, 2037).unwrap();
    let mut leaps: Vec<(i32, u8)> = Vec::new();
    for d in table.days().iter().filter(|d| d.leap && d.day == 1) {
        leaps.push((d.date.year, d.month));
    }
    // Leap months published for these years (checked from general knowledge; independent
    // source verification is still pending, see task T22).
    let expected = [
        (2020, 4),
        (2023, 2),
        (2025, 6),
        (2028, 5),
        (2031, 3),
        (2033, 11),
        (2036, 6),
    ];
    assert_eq!(leaps, expected);
}

#[test]
fn outside_range_is_none_not_a_value() {
    let table = LunarTable::build(2026, 2029).unwrap();
    assert!(table.lookup(date("2020-01-01")).is_none());
    assert!(table.lookup(date("2040-01-01")).is_none());
    assert!(LunarTable::build(2026, 2060).is_err());
    assert!(LunarTable::build(2030, 2030).is_err());
}

#[test]
fn flags_new_moon_close_to_midnight_as_uncertain() {
    // The 2018-11 new moon falls within a minute of Beijing midnight, so the month that
    // starts there must be flagged instead of presented as certain.
    let table = LunarTable::build(2018, 2020).unwrap();
    assert!(table.lookup(date("2018-11-07")).unwrap().uncertain);
    assert!(!table.lookup(date("2019-03-15")).unwrap().uncertain);
}

const HKO_MORE: &str = include_str!("../../../tests/fixtures/chinese-hko-2023-2025-2028.csv");

#[test]
fn matches_independent_hko_years_including_three_leap_months() {
    // 2023 (leap 2), 2024, 2025 (leap 6) and 2028 (leap 5): published HKO tables that were
    // not used to design the algorithm. 2028 is not covered by the app's pack yet.
    let table = LunarTable::build(2022, 2030).unwrap();
    let (mut checked, mut leap_days) = (0, 0);
    for line in HKO_MORE
        .lines()
        .filter(|l| !l.starts_with('#') && !l.is_empty())
    {
        let p: Vec<&str> = line.split(',').collect();
        let day = table.lookup(date(p[0])).expect("covered");
        let expected = (
            p[1].parse::<u8>().unwrap(),
            p[2].parse::<u8>().unwrap(),
            p[3] == "1",
        );
        assert_eq!(
            (day.month, day.day, day.leap),
            expected,
            "mismatch on {}",
            p[0]
        );
        checked += 1;
        leap_days += usize::from(expected.2);
    }
    assert_eq!(checked, 1462);
    assert_eq!(leap_days, 29 * 3);
}
