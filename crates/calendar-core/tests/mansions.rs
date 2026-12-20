use calendar_core::tong_sheng::mansions::{
    at_ut, on_date, Emblem::*, Luminary::*, Mansion::*, Quadrant::*,
};
use calendar_core::tong_sheng::pillars::{Error, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn four_weeks_by_luminary_distinguish_all_lodges_and_emblems() {
    // Start on a Thursday. Check the four counterparts in each weekday column,
    // including the two Bi, all three Wei, and the easily reversed Zi/Shen pair.
    let first = date("2026-01-08");
    let columns = [
        (
            Jupiter,
            [(Jiao, FloodDragon), (Dou, Xie), (Kui, Wolf), (Jing, An)],
        ),
        (Venus, [(Kang, Dragon), (Niu, Ox), (Lou, Dog), (Gui, Goat)]),
        (
            Saturn,
            [
                (Di, RaccoonDog),
                (Nu, Bat),
                (WeiStomach, Pheasant),
                (Liu, WaterDeer),
            ],
        ),
        (
            Sun,
            [(Fang, Rabbit), (Xu, Rat), (Mao, Rooster), (Xing, Horse)],
        ),
        (
            Moon,
            [(Xin, Fox), (WeiRoof, Swallow), (BiNet, Crow), (Zhang, Deer)],
        ),
        (
            Mars,
            [(WeiTail, Tiger), (Shi, Pig), (ZiBeak, Monkey), (Yi, Snake)],
        ),
        (
            Mercury,
            [(Ji, Leopard), (BiWall, Yu), (Shen, Ape), (Zhen, Earthworm)],
        ),
    ];
    let quarters = [
        EastAzureDragon,
        NorthDarkWarrior,
        WestWhiteTiger,
        SouthVermilionBird,
    ];
    for (column, (luminary, entries)) in columns.into_iter().enumerate() {
        for (week, (expected, emblem)) in entries.into_iter().enumerate() {
            let offset = week * 7 + column;
            let civil = first.add_days(offset as i64);
            let actual = on_date(civil).unwrap().mansion;
            assert_eq!(actual, expected, "{civil}");
            assert_eq!(actual as usize, offset, "{civil}");
            assert_eq!(actual.quadrant(), quarters[week]);
            assert_eq!((actual.luminary(), actual.emblem()), (luminary, emblem));
        }
    }
    assert_eq!(on_date(first.add_days(28)).unwrap().mansion, Jiao);
}

#[test]
fn seven_jia_zi_starts_return_to_xu_only_after_420_days() {
    for (text, yuan, mansion) in [
        ("2026-02-19", 2, Kui),
        ("2026-04-20", 3, BiNet),
        ("2026-06-19", 4, Gui),
        ("2026-08-18", 5, Yi),
        ("2026-10-17", 6, Di),
        ("2026-12-16", 7, Ji),
        ("2027-02-14", 1, Xu),
        ("2027-04-15", 2, Kui),
        ("2028-04-09", 1, Xu),
    ] {
        let day = on_date(date(text)).unwrap();
        assert_eq!(day.day.position, 1, "{text}");
        assert_eq!((day.yuan, day.mansion), (yuan, mansion), "{text}");
    }
}

#[test]
fn all_pilot_dates_match_a_fixed_day_walk_without_weekday_or_jdn_inputs() {
    // Independent forward count from Sunday 2000-09-03 = Jia Zi, Xu.
    // Jan 1 2026 is 26 ordinary years + 7 leap days - 246 days later.
    let mut elapsed = 26 * 365 + 7 - 246;
    for year in 2026..=2028 {
        let feb = if year == 2028 { 29 } else { 28 };
        for (m, length) in [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
            .into_iter()
            .enumerate()
        {
            for d in 1..=length {
                let civil = CivilDate::new(year, m as u8 + 1, d).unwrap();
                let actual = on_date(civil).unwrap();
                assert_eq!(actual.date, civil);
                assert_eq!(actual.mansion as i32, (10 + elapsed) % 28, "{civil}");
                assert_eq!(actual.yuan as i32, 1 + elapsed % 420 / 60, "{civil}");
                assert_eq!(actual.day.position as i32, 1 + elapsed % 60, "{civil}");
                assert_eq!(actual.mansion.luminary() as i32, elapsed % 7, "{civil}");
                elapsed += 1;
            }
        }
    }
}

#[test]
fn year_leap_month_and_term_boundaries_do_not_reset_the_cycle() {
    for (text, expected) in [
        ("2026-02-04", Zhen),
        ("2026-02-05", Jiao),
        ("2026-02-17", Shi),
        ("2026-12-31", Jing),
        ("2027-01-01", Gui),
        ("2027-12-31", Gui),
        ("2028-01-01", Liu),
        ("2028-02-28", Zhang),
        ("2028-02-29", Yi),
        ("2028-03-01", Zhen),
        ("2028-06-22", Jiao),
        ("2028-06-23", Kang),
        ("2028-07-01", Nu),
        ("2028-12-31", Xing),
    ] {
        assert_eq!(on_date(date(text)).unwrap().mansion, expected, "{text}");
    }
    let calendar = SolarCalendar::build().unwrap();
    let civil = date("2026-02-04");
    let crossing = calendar
        .on_date(civil)
        .unwrap()
        .month
        .unwrap()
        .start
        .term
        .ut_jd;
    assert_eq!(
        calendar.at_ut(crossing).unwrap().month,
        Err(Error::UncertainBoundary)
    );
    for ut in [crossing - 0.05, crossing, crossing + 0.05] {
        assert_eq!(at_ut(ut), on_date(civil));
    }
}

#[test]
fn midnight_not_late_zi_and_invalid_inputs_have_explicit_boundaries() {
    let midnight = |text| date(text).to_jdn() as f64 - 5.0 / 6.0;
    let start = midnight("2026-01-01");
    let wrap = midnight("2026-02-05");
    let end = midnight("2029-01-01");
    for minutes in [61.0, 60.0, 1.0] {
        assert_eq!(at_ut(wrap - minutes / 1440.0).unwrap().mansion, Zhen);
    }
    assert_eq!(at_ut(wrap).unwrap().mansion, Jiao);
    assert_eq!(at_ut(start).unwrap().mansion, Jing);
    assert_eq!(at_ut(end - 1.0 / 1440.0).unwrap().mansion, Xing);
    for ut in [start - 1.0 / 1440.0, end, f64::MAX, f64::MIN] {
        assert_eq!(at_ut(ut), Err(Error::OutsideRange));
    }
    for ut in [f64::NAN, f64::NEG_INFINITY, f64::INFINITY] {
        assert_eq!(at_ut(ut), Err(Error::InvalidInstant));
    }
    for text in ["2025-12-31", "2029-01-01"] {
        assert_eq!(on_date(date(text)), Err(Error::OutsideRange));
    }
    let mut invalid = date("2026-02-28");
    invalid.day = 29;
    assert_eq!(on_date(invalid), Err(Error::InvalidDate));
}
