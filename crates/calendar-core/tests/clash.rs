use calendar_core::tong_sheng::clash::{daily_clash, Animal::*, Direction::*, Opposition};
use calendar_core::tong_sheng::{day_facts, FactError};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn six_pairs_work_in_both_directions_with_the_opposite_animal() {
    // 2026-01-02 is a Zi day. Walk pairs, not the production index formula.
    let zi = date("2026-01-02");
    for ((a, first), (b, second)) in [
        ((0, Rat), (6, Horse)),
        ((1, Ox), (7, Goat)),
        ((2, Tiger), (8, Monkey)),
        ((3, Rabbit), (9, Rooster)),
        ((4, Dragon), (10, Dog)),
        ((5, Snake), (11, Pig)),
    ] {
        let forward = daily_clash(zi.add_days(i64::from(a))).unwrap();
        let reverse = daily_clash(zi.add_days(i64::from(b))).unwrap();
        assert_eq!((forward.day.branch, reverse.day.branch), (a, b));
        assert_eq!(
            forward.opposition,
            Opposition {
                branch: b,
                animal: second
            }
        );
        assert_eq!(
            reverse.opposition,
            Opposition {
                branch: a,
                animal: first
            }
        );
    }
}

#[test]
fn sha_uses_the_original_day_trine_not_the_opposite_branch() {
    let zi = date("2026-01-02");
    for (trine, direction) in [
        ([8, 0, 4], South),  // Shen Zi Chen
        ([5, 9, 1], East),   // Si You Chou
        ([2, 6, 10], North), // Yin Wu Xu
        ([11, 3, 7], West),  // Hai Mao Wei
    ] {
        for index in trine {
            let facts = daily_clash(zi.add_days(index)).unwrap();
            assert_eq!(facts.sha, direction, "{}", facts.date);
        }
    }
}

#[test]
fn all_pilot_days_repeat_after_twelve_days_without_a_stem_dependency() {
    let start = date("2026-01-01");
    let mut coverage = [[false; 10]; 12];
    for n in 0..1096 {
        let date = start.add_days(n);
        let facts = daily_clash(date).unwrap();
        assert_eq!(facts.date, date);
        assert_eq!(facts.day, day_facts(date).unwrap());
        coverage[facts.day.branch as usize][facts.day.stem as usize] = true;
        let anchor = daily_clash(start.add_days(n % 12)).unwrap();
        assert_eq!(facts.opposition, anchor.opposition, "{date}");
        assert_eq!(facts.sha, anchor.sha, "{date}");
    }
    // Only five of the ten stems pair with each branch in D60.
    for stems in coverage {
        assert_eq!(stems.iter().filter(|&&seen| seen).count(), 5);
    }
}

#[test]
fn solar_lunar_and_civil_boundaries_do_not_reset_the_day_cycle() {
    for (text, animal, direction) in [
        ("2026-01-01", Snake, West),
        ("2026-02-03", Tiger, South),
        ("2026-02-04", Rabbit, East), // Li Chun
        ("2026-02-05", Dragon, North),
        ("2026-02-17", Dragon, North), // Lunar New Year
        ("2026-12-31", Rooster, West),
        ("2027-01-01", Dog, South),
        ("2028-02-29", Tiger, South),
        ("2028-06-23", Rooster, West), // Leap fifth month
        ("2028-12-31", Monkey, North),
    ] {
        let facts = daily_clash(date(text)).unwrap();
        assert_eq!(
            (facts.opposition.animal, facts.sha),
            (animal, direction),
            "{text}"
        );
    }
}

#[test]
fn invalid_and_unsupported_days_never_return_default_fields() {
    let mut invalid = date("2027-02-28");
    invalid.day = 29;
    assert_eq!(daily_clash(invalid), Err(FactError::InvalidDate));
    for text in ["1899-12-31", "2025-12-31", "2029-01-01", "2101-01-01"] {
        assert_eq!(daily_clash(date(text)), Err(FactError::OutsideRange));
    }
}
