//! A4 research: general civil-day opposition and a separate daily sha hypothesis.
//! Neither is a personal reading, advice, or a rule for annual or monthly sha.

use super::{day_facts, DayFacts, FactError};
use crate::CivilDate;

pub const FIRST_YEAR: i32 = 2026;
pub const LAST_YEAR: i32 = 2028;
pub const OPPOSITION_METHOD: &str = "day-branch/opposite-six-v1";
pub const ANIMAL_METHOD: &str = "branch-animal/zi-rat-v1";
pub const SHA_METHOD: &str = "day-sha/opposite-trine-v1";

/// Stable branch-animal identities, not localized display names or a birth year.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Animal {
    Rat,
    Ox,
    Tiger,
    Rabbit,
    Dragon,
    Snake,
    Horse,
    Goat,
    Monkey,
    Rooster,
    Dog,
    Pig,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Direction {
    North,
    East,
    South,
    West,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Opposition {
    /// Zero-based (Zi = 0). No opposing stem is inferred.
    pub branch: u8,
    pub animal: Animal,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DailyClash {
    pub date: CivilDate,
    pub day: DayFacts,
    pub opposition: Opposition,
    pub sha: Direction,
}

fn opposition(day_branch: u8) -> Opposition {
    use Animal::*;
    const ANIMALS: [Animal; 12] = [
        Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig,
    ];
    let branch = (day_branch + 6) % 12;
    Opposition {
        branch,
        animal: ANIMALS[usize::from(branch)],
    }
}

/// Group the original day branch, not its opposite. Each trine repeats every
/// four branches; take the cardinal direction opposite its central branch.
fn daily_sha(day_branch: u8) -> Direction {
    use Direction::*;
    [South, East, North, West][usize::from(day_branch % 4)]
}

/// Uses only A1's midnight-based day. Neither a jie nor Lunar New Year resets it.
pub fn daily_clash(date: CivilDate) -> Result<DailyClash, FactError> {
    let day = day_facts(date)?;
    if !(FIRST_YEAR..=LAST_YEAR).contains(&date.year) {
        return Err(FactError::OutsideRange);
    }
    Ok(DailyClash {
        date,
        day,
        opposition: opposition(day.branch),
        sha: daily_sha(day.branch),
    })
}
