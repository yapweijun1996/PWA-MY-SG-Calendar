#![cfg(feature = "personal-research")]
//! Independent 2026 checks for the civil clock at UTC+08 in MY/SG.
//! Dates, day names and event minutes: HKO Almanac, February and March.
//! https://www.hko.gov.hk/en/gts/astron2026/files/HKO_almanac_2026.pdf#page=7
//! Hour intervals and stem lookups: HKO tables 3–5.
//! https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm
//! Apply the project's Li Chun / jie thresholds and late-Zi options
//! (docs/PERSONAL-CHARTS-RESEARCH.md §2), not the almanac's lunar headers.

use calendar_core::personal::{
    bazi::{calculate, LateZi, Unavailable},
    Birth, Region,
};
use calendar_core::CivilDate;
use LateZi::{CivilDay, NextDay, NextHourStem};

fn check(date: &str, hour: u16, minute: u16, rule: LateZi, expected: &str) {
    for region in [
        Region::Singapore,
        Region::PeninsularMalaysia,
        Region::EastMalaysia,
    ] {
        let birth = Birth::new(
            CivilDate::parse(date).unwrap(),
            Some(hour * 60 + minute),
            region,
        )
        .unwrap();
        let chart = calculate(birth, rule);
        let names = [chart.year, chart.month, chart.day, chart.hour].map(|p| match p {
            Ok(p) => format!(
                "{}{}",
                "甲乙丙丁戊己庚辛壬癸".chars().nth(p.stem.into()).unwrap(),
                "子丑寅卯辰巳午未申酉戌亥"
                    .chars()
                    .nth(p.branch.into())
                    .unwrap()
            ),
            Err(Unavailable::UncertainBoundary) => "?".to_string(),
            Err(e) => panic!("unexpected unavailable pillar: {e:?}"),
        });
        assert_eq!(
            names.join(" "),
            expected,
            "{region:?} {date} {hour}:{minute:02} {rule:?}"
        );
    }
}

#[test]
fn hko_jie_changes_are_not_lunar_or_principal_term_changes() {
    // Stay within a single shichen on either side of each crossing.
    check("2026-02-04", 3, 15, CivilDay, "乙巳 己丑 己酉 丙寅");
    check("2026-02-04", 4, 2, CivilDay, "? ? 己酉 丙寅");
    check("2026-02-04", 4, 45, CivilDay, "丙午 庚寅 己酉 丙寅");
    // Lunar New Year and Rain Water respectively.
    check("2026-02-17", 14, 20, CivilDay, "丙午 庚寅 壬戌 丁未");
    check("2026-02-18", 23, 52, CivilDay, "丙午 庚寅 癸亥 壬子");
    check("2026-03-05", 21, 15, CivilDay, "丙午 庚寅 戊寅 癸亥");
    check("2026-03-05", 21, 59, CivilDay, "丙午 ? 戊寅 癸亥");
    check("2026-03-05", 22, 45, CivilDay, "丙午 辛卯 戊寅 癸亥");
}

#[test]
fn hko_consecutive_days_distinguish_the_three_late_zi_policies() {
    check("2026-02-17", 23, 0, CivilDay, "丙午 庚寅 壬戌 庚子");
    check("2026-02-17", 23, 0, NextHourStem, "丙午 庚寅 壬戌 壬子");
    check("2026-02-17", 23, 0, NextDay, "丙午 庚寅 癸亥 壬子");
    for rule in [CivilDay, NextHourStem, NextDay] {
        check("2026-02-17", 22, 59, rule, "丙午 庚寅 壬戌 辛亥");
        check("2026-02-18", 0, 0, rule, "丙午 庚寅 癸亥 壬子");
        check("2026-02-18", 1, 0, rule, "丙午 庚寅 癸亥 癸丑");
    }
}
