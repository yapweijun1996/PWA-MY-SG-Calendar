#![cfg(feature = "personal-research")]
//! Independent external reference cases. See docs/CHART-CROSS-CHECKS.md for
//! sources, exact versions, extraction commands and non-equivalent policies.

use calendar_core::personal::{
    bazi::{self, LateZi, Unavailable},
    lunar,
    ziwei::{self, Bureau, LeapPolicy},
    Birth, LunarError, Region,
};
use calendar_core::CivilDate;
use Bureau::{Earth, Fire, Metal, Water, Wood};
use LateZi::{CivilDay, NextDay, NextHourStem};
use LeapPolicy::{KeepMonth, NextMonth, SplitAfter15};
use Region::{EastMalaysia, PeninsularMalaysia, Singapore};

const REGIONS: [Region; 3] = [Singapore, PeninsularMalaysia, EastMalaysia];
const BRANCHES: &str = "子丑寅卯辰巳午未申酉戌亥";

fn birth(date: &str, minute: u16, region: Region) -> Birth {
    Birth::new(CivilDate::parse(date).unwrap(), Some(minute), region).unwrap()
}

fn pair(stem: u8, branch: u8) -> String {
    let first = "甲乙丙丁戊己庚辛壬癸".chars().nth(stem.into()).unwrap();
    let second = BRANCHES.chars().nth(branch.into()).unwrap();
    format!("{first}{second}")
}

fn four(b: Birth, policy: LateZi) -> String {
    let chart = bazi::calculate(b, policy);
    [chart.year, chart.month, chart.day, chart.hour]
        .map(|result| match result {
            Ok(p) => pair(p.stem, p.branch),
            Err(Unavailable::UncertainBoundary) => "?".to_owned(),
            Err(e) => panic!("unexpected unavailable pillar: {e:?}"),
        })
        .join(" ")
}

#[test]
fn historical_jie_with_separate_instant_and_local_clock_oracles() {
    // tzdb 2025b and JPL DE440s. 6tail 1.7.7 supplies the stable pillars.
    // At these crossings only the year/month lookup uses the equivalent +08
    // instant. The day and hour still use the recorded local civil clock.
    for region in REGIONS {
        let east = region == EastMalaysia;
        let dew = birth("1936-10-08", 19 * 60 + 16, region);
        assert_eq!(dew.offset_seconds(), if east { 30_000 } else { 26_400 });
        assert_eq!(
            four(dew, CivilDay),
            if east {
                "丙子 丁酉 癸亥 壬戌"
            } else {
                "丙子 戊戌 癸亥 壬戌"
            }
        );
        // At 19:22 the JPL instant is still ahead in Kuching, but the app's
        // lower-precision model already enters its 20-minute screen.
        // Pin this conservative withholding separately from the stable
        // 19:16 cross-check. Revisit it if the solar model changes.
        let probe = birth("1936-10-08", 19 * 60 + 22, region);
        if east {
            let crossing = bazi::calculate(dew, CivilDay)
                .month
                .unwrap()
                .solar_period
                .unwrap()[1]
                .term;
            let jpl = 2_428_449.980_833;
            let margin = 20.0 / 1440.;
            assert_eq!(crossing.longitude, 195);
            assert!((crossing.ut_jd - jpl).abs() < margin);
            let end = probe.ut_interval().1 + 1. / 86_400.;
            assert!(end < jpl - margin);
            assert!(end > crossing.ut_jd - margin);
            assert_eq!(four(probe, CivilDay), "丙子 ? 癸亥 壬戌");
        } else {
            assert_eq!(four(probe, CivilDay), "丙子 戊戌 癸亥 壬戌");
        }
        for (minute, expected) in [
            (405, "癸未 乙丑 己亥 丁卯"),
            (442, "? ? 己亥 戊辰"),
            (475, "甲申 丙寅 己亥 戊辰"),
        ] {
            let war = birth("1944-02-05", minute, region);
            assert_eq!(war.offset_seconds(), 32_400);
            assert_eq!(four(war, CivilDay), expected);
        }
        let before = birth("1970-02-04", 13 * 60 + 16, region);
        let after = birth("1970-02-04", 13 * 60 + 46, region);
        assert_eq!(before.offset_seconds(), if east { 28_800 } else { 27_000 });
        assert_eq!(
            four(before, CivilDay),
            if east {
                "己酉 丁丑 乙卯 癸未"
            } else {
                "? ? 乙卯 癸未"
            }
        );
        assert_eq!(
            four(after, CivilDay),
            if east {
                "? ? 乙卯 癸未"
            } else {
                "庚戌 戊寅 乙卯 癸未"
            }
        );
    }
}

// iztro 2.7.1 major-star branch signatures in Star enum order. All 150
// reference charts have the same signature for any given Zi Wei branch.
// Select with the *external* anchor, never the implementation's own value.
const SIGNATURES: [&str; 12] = [
    "丑子戌酉申巳卯辰巳午未申酉丑",
    "寅丑亥戌酉午寅卯辰巳午未申子",
    "卯寅子亥戌未丑寅卯辰巳午未亥",
    "辰卯丑子亥申子丑寅卯辰巳午戌",
    "巳辰寅丑子酉亥子丑寅卯辰巳酉",
    "午巳卯寅丑戌戌亥子丑寅卯辰申",
    "未午辰卯寅亥酉戌亥子丑寅卯未",
    "申未巳辰卯子申酉戌亥子丑寅午",
    "酉申午巳辰丑未申酉戌亥子丑巳",
    "戌酉未午巳寅午未申酉戌亥子辰",
    "亥戌申未午卯巳午未申酉戌亥卯",
    "子亥酉申未辰辰巳午未申酉戌寅",
];

type Ring = (&'static str, char, Bureau);
type Lunar = (i32, u8, u8, bool);

fn check_ziwei(b: Birth, policy: LeapPolicy, lunar: Lunar, ring: Ring, anchor: char) {
    let chart = ziwei::calculate(b, policy).unwrap();
    let d = chart.lunar;
    let label = format!("{} {:?} {:?} {policy:?}", b.date(), b.minute(), b.region());
    assert_eq!((d.year(), d.month(), d.day(), d.leap()), lunar, "{label}");
    assert_eq!(
        lunar::to_gregorian(lunar.0, lunar.1, lunar.2, lunar.3),
        Ok(b.date()),
        "{label}"
    );
    let (palaces, body, bureau) = ring;
    assert_eq!(
        chart.palaces.map(|p| pair(p.stem, p.branch)).concat(),
        palaces,
        "{label}"
    );
    let glyph = |id: u8| BRANCHES.chars().nth(id.into()).unwrap();
    assert_eq!((glyph(chart.body), chart.bureau), (body, bureau), "{label}");
    let signature = SIGNATURES.iter().find(|s| s.starts_with(anchor)).unwrap();
    assert_eq!(
        chart.stars.map(glyph).iter().collect::<String>(),
        *signature,
        "{label}"
    );
}

#[test]
fn five_bureaus_thirty_lunar_days_and_all_fourteen_stars() {
    // HKO's regular second month, 10 March through 8 April 2024. Each
    // external vector gives local hour, palace ring, Body, bureau and the
    // Zi Wei branches for days 1–30 in sequence, including Wood 5/9 and Metal 30.
    let samples = [
        (
            4,
            (
                "丁丑丙子乙亥甲戌癸酉壬申辛未庚午己巳戊辰丁卯丙寅",
                '巳',
                Water,
            ),
            "丑寅寅卯卯辰辰巳巳午午未未申申酉酉戌戌亥亥子子丑丑寅寅卯卯辰",
        ),
        (
            20,
            (
                "己巳戊辰丁卯丙寅丁丑丙子乙亥甲戌癸酉壬申辛未庚午",
                '丑',
                Wood,
            ),
            "辰丑寅巳寅卯午卯辰未辰巳申巳午酉午未戌未申亥申酉子酉戌丑戌亥",
        ),
        (
            12,
            (
                "癸酉壬申辛未庚午己巳戊辰丁卯丙寅丁丑丙子乙亥甲戌",
                '酉',
                Metal,
            ),
            "亥辰丑寅子巳寅卯丑午卯辰寅未辰巳卯申巳午辰酉午未巳戌未申午亥",
        ),
        (
            16,
            (
                "辛未庚午己巳戊辰丁卯丙寅丁丑丙子乙亥甲戌癸酉壬申",
                '亥',
                Earth,
            ),
            "午亥辰丑寅未子巳寅卯申丑午卯辰酉寅未辰巳戌卯申巳午亥辰酉午未",
        ),
        (
            2,
            (
                "丙寅丁丑丙子乙亥甲戌癸酉壬申辛未庚午己巳戊辰丁卯",
                '辰',
                Fire,
            ),
            "酉午亥辰丑寅戌未子巳寅卯亥申丑午卯辰子酉寅未辰巳丑戌卯申巳午",
        ),
    ];
    for (hour, ring, anchors) in samples {
        assert_eq!(anchors.chars().count(), 30);
        for (index, anchor) in anchors.chars().enumerate() {
            let date = CivilDate::parse("2024-03-10")
                .unwrap()
                .add_days(index as i64);
            for region in REGIONS {
                let b = Birth::new(date, Some(hour * 60), region).unwrap();
                check_ziwei(
                    b,
                    SplitAfter15,
                    (2024, 2, index as u8 + 1, false),
                    ring,
                    anchor,
                );
            }
        }
    }
}

#[test]
fn historical_ziwei_uses_the_civil_label_even_when_solar_pillars_differ() {
    for region in REGIONS {
        for (date, minute, lunar, ring, anchor) in [
            (
                "1936-10-08",
                1162,
                (1936, 8, 23, false),
                (
                    "己亥戊戌丁酉丙申乙未甲午癸巳壬辰辛卯庚寅辛丑庚子",
                    '未',
                    Wood,
                ),
                '申',
            ),
            (
                "1944-02-05",
                405,
                (1944, 1, 12, false),
                (
                    "乙亥甲戌癸酉壬申辛未庚午己巳戊辰丁卯丙寅丁丑丙子",
                    '巳',
                    Fire,
                ),
                '卯',
            ),
            (
                "1970-02-04",
                796,
                (1969, 12, 28, false),
                (
                    "庚午己巳戊辰丁卯丙寅丁丑丙子乙亥甲戌癸酉壬申辛未",
                    '申',
                    Earth,
                ),
                '酉',
            ),
        ] {
            check_ziwei(birth(date, minute, region), KeepMonth, lunar, ring, anchor);
        }
    }
}

#[test]
fn leap_six_day_fifteen_and_sixteen_at_late_zi() {
    let sixth = (
        "癸未壬午辛巳庚辰己卯戊寅己丑戊子丁亥丙戌乙酉甲申",
        '未',
        Wood,
    );
    let seventh = (
        "甲申癸未壬午辛巳庚辰己卯戊寅己丑戊子丁亥丙戌乙酉",
        '申',
        Water,
    );
    for region in REGIONS {
        let first = birth("2025-08-08", 1439, region);
        let second = birth("2025-08-09", 1439, region);
        // Sect 2, sect 1 and HKO table 5 for the project's civil-day half.
        assert_eq!(four(first, NextHourStem), "乙巳 甲申 己酉 丙子");
        assert_eq!(four(first, NextDay), "乙巳 甲申 庚戌 丙子");
        assert_eq!(four(first, CivilDay), "乙巳 甲申 己酉 甲子");
        for (policy, ring, z) in [
            (KeepMonth, sixth, '午'),
            (SplitAfter15, sixth, '午'),
            // Effective month 7 day 15 proxy from 2025-09-06, same year.
            (NextMonth, seventh, '申'),
        ] {
            check_ziwei(first, policy, (2025, 6, 15, true), ring, z);
        }
        for (policy, ring) in [
            (KeepMonth, sixth),
            (SplitAfter15, seventh),
            (NextMonth, seventh),
        ] {
            check_ziwei(second, policy, (2025, 6, 16, true), ring, '酉');
        }
    }
}

#[test]
fn lunar_new_year_changes_ziwei_at_midnight_not_at_2300() {
    for region in REGIONS {
        for minute in [1380, 1439] {
            check_ziwei(
                birth("2026-02-16", minute, region),
                KeepMonth,
                (2025, 12, 29, false),
                (
                    "己丑戊子丁亥丙戌乙酉甲申癸未壬午辛巳庚辰己卯戊寅",
                    '丑',
                    Fire,
                ),
                '巳',
            );
        }
        check_ziwei(
            birth("2026-02-17", 0, region),
            KeepMonth,
            (2026, 1, 1, false),
            (
                "庚寅辛丑庚子己亥戊戌丁酉丙申乙未甲午癸巳壬辰辛卯",
                '寅',
                Wood,
            ),
            '辰',
        );
    }
}

#[test]
fn midnight_new_moons_withhold_ziwei_but_leave_bazi_independent() {
    // USNO new moons: 16:00, 15:59, 16:01 UT. HKO explicitly flags these
    // events. The alternative +08 civil starts affect both dates.
    for date in [
        "2057-09-28",
        "2057-09-29",
        "2089-09-04",
        "2089-09-05",
        "2097-08-07",
        "2097-08-08",
    ] {
        for region in REGIONS {
            let b = birth(date, 720, region);
            assert_eq!(
                lunar::resolve(b.date()),
                Err(LunarError::Uncertain),
                "{date}"
            );
            for policy in [KeepMonth, SplitAfter15, NextMonth] {
                assert_eq!(
                    ziwei::calculate(b, policy),
                    Err(ziwei::Error::Lunar(LunarError::Uncertain))
                );
            }
            let c = bazi::calculate(b, CivilDay);
            assert!(c.day.is_ok() && c.hour.is_ok());
        }
    }
}
