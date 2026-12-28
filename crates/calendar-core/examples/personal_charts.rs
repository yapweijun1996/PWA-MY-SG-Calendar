//! Fixed synthetic cases only. No interactive input or profile storage.
use calendar_core::personal::{
    bazi::{self, LateZi, Pillar, Unavailable},
    ziwei::{self, LeapPolicy, Star},
    Birth, Region,
};
use calendar_core::CivilDate;

fn label(value: Result<Pillar, Unavailable>) -> String {
    match value {
        Ok(p) => format!(
            "{}{}",
            "甲乙丙丁戊己庚辛壬癸".chars().nth(p.stem as usize).unwrap(),
            branch(p.branch)
        ),
        Err(reason) => format!("[{reason:?}]"),
    }
}

fn branch(index: u8) -> char {
    "子丑寅卯辰巳午未申酉戌亥"
        .chars()
        .nth(index as usize)
        .unwrap()
}

fn main() {
    println!("Synthetic research examples only. No readings or verified personal results.");
    for (date, minute) in [
        ("2024-02-10", Some(30)),
        ("2024-02-04", None),
        ("1988-02-15", Some(1410)),
        ("2023-04-05", Some(510)),
    ] {
        let birth = Birth::new(CivilDate::parse(date).unwrap(), minute, Region::Singapore).unwrap();
        let clock = minute.map_or_else(
            || "unknown".into(),
            |m| format!("{:02}:{:02}", m / 60, m % 60),
        );
        println!("\n{date} {clock} · {}", birth.region().zone_id());
        for policy in [LateZi::CivilDay, LateZi::NextHourStem, LateZi::NextDay] {
            let c = bazi::calculate(birth, policy);
            println!(
                "  BaZi {policy:?}: {}",
                [c.year, c.month, c.day, c.hour].map(label).join(" / ")
            );
        }
        for policy in [
            LeapPolicy::NextMonth,
            LeapPolicy::SplitAfter15,
            LeapPolicy::KeepMonth,
        ] {
            match ziwei::calculate(birth, policy) {
                Ok(c) => {
                    println!(
                        "  Zi Wei {policy:?}: Life {} · Body {} · {:?} {} · Zi Wei {} · Tian Fu {}",
                        branch(c.life().branch),
                        branch(c.body),
                        c.bureau,
                        c.bureau as u8,
                        branch(c.star(Star::ZiWei)),
                        branch(c.star(Star::TianFu))
                    );
                    if !c.lunar.leap() {
                        break;
                    }
                }
                Err(reason) => {
                    println!("  Zi Wei unavailable: {reason:?}");
                    break;
                }
            }
        }
    }
}
