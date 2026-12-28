#![cfg(feature = "personal-research")]

use calendar_core::personal::{
    ziwei::{calculate, Bureau, Error, LeapPolicy, PalaceId, Star},
    Birth, LunarError, Region,
};
use calendar_core::CivilDate;

fn singapore(date: &str, minute: Option<u16>) -> Birth {
    Birth::new(CivilDate::parse(date).unwrap(), minute, Region::Singapore).unwrap()
}

#[test]
fn z1_lunar_new_year_places_all_palaces_and_major_stars() {
    // Worked case Z1 in PERSONAL-CHARTS-RESEARCH. Branch IDs run from Zi (0).
    let chart = calculate(singapore("2024-02-10", Some(30)), LeapPolicy::NextMonth).unwrap();
    let date = chart.lunar;
    assert_eq!(
        (date.year(), date.month(), date.day(), date.leap()),
        (2024, 1, 1, false)
    );
    assert_eq!(chart.hour_branch, 0);
    assert_eq!(chart.effective_month, 1);
    assert_eq!(
        (chart.life().branch, chart.life().stem, chart.body),
        (2, 2, 2)
    );
    assert_eq!(chart.bureau, Bureau::Fire);
    assert_eq!(chart.palace(PalaceId::Parents).branch, 3);
    assert_eq!(
        chart.palaces.map(|p| p.branch),
        [2, 1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3]
    );
    assert_eq!(
        chart.palaces.map(|p| p.stem),
        [2, 3, 2, 1, 0, 9, 8, 7, 6, 5, 4, 3]
    );
    use Star::*;
    let placements = [
        (TianTong, 4),
        (WuQu, 5),
        (PoJun, 5),
        (TaiYang, 6),
        (TianFu, 7),
        (TianJi, 8),
        (TaiYin, 8),
        (ZiWei, 9),
        (TanLang, 9),
        (JuMen, 10),
        (TianXiang, 11),
        (TianLiang, 0),
        (LianZhen, 1),
        (QiSha, 1),
    ];
    for (id, branch) in placements {
        assert_eq!(chart.star(id), branch, "{id:?}");
    }
    assert!(!chart.stars.contains(&2) && !chart.stars.contains(&3));
}

#[test]
fn z2_leap_policies_preserve_the_original_month_and_day() {
    use LeapPolicy::*;
    for (date, day) in [("2023-04-05", 15), ("2023-04-06", 16)] {
        let birth = singapore(date, Some(510));
        for (policy, expected) in [
            (NextMonth, (3, 0, 8)),
            (SplitAfter15, if day == 15 { (2, 11, 7) } else { (3, 0, 8) }),
            (KeepMonth, (2, 11, 7)),
        ] {
            let chart = calculate(birth, policy).unwrap();
            assert_eq!(chart.policy, policy);
            assert_eq!(
                (chart.lunar.month(), chart.lunar.day(), chart.lunar.leap()),
                (2, day, true)
            );
            assert_eq!(
                (chart.effective_month, chart.life().branch, chart.body),
                expected
            );
        }
    }
}

#[test]
fn li_chun_does_not_change_the_lunar_year_or_palace_stems() {
    let at =
        |minute| calculate(singapore("2024-02-04", Some(minute)), LeapPolicy::KeepMonth).unwrap();
    let before = at(15 * 60 + 30);
    let after = at(17 * 60 + 30);
    for chart in [before, after] {
        assert_eq!(chart.lunar.year(), 2023);
        // Gui year starts with Jia at Yin.
        assert_eq!(
            chart.palaces.iter().find(|p| p.branch == 2).unwrap().stem,
            0
        );
    }
}

#[test]
fn missing_hour_never_defaults_to_zi_or_noon() {
    assert_eq!(
        calculate(singapore("2024-02-10", None), LeapPolicy::NextMonth),
        Err(Error::UnknownHour)
    );
}

#[test]
fn uncertain_lunar_input_blocks_the_whole_placement() {
    assert_eq!(
        calculate(singapore("2018-11-07", Some(540)), LeapPolicy::KeepMonth),
        Err(Error::Lunar(LunarError::Uncertain))
    );
}

#[test]
fn late_zi_keeps_the_original_lunar_day_until_midnight() {
    let at =
        |date, minute| calculate(singapore(date, Some(minute)), LeapPolicy::KeepMonth).unwrap();
    let late = at("2024-02-09", 1439);
    assert_eq!(late, at("2024-02-09", 1380));
    assert_eq!(late.lunar.year(), 2023);
    assert_eq!(late.hour_branch, 0);
    let early = at("2024-02-10", 0);
    assert_eq!(early, at("2024-02-10", 59));
    assert_eq!(early.lunar.year(), 2024);
    assert_eq!(early.hour_branch, 0);
    assert_eq!(at("2024-02-10", 60).hour_branch, 1);
}
