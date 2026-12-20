//! A3: candidate twelve-officer rotation. No activity or auspiciousness inference.

use super::pillars::{DayMonth, Error, Method, Pillar, SolarCalendar};
use super::DayFacts;
use crate::CivilDate;

pub const METHOD: &str = "XJ04-OFFICER/v1";

/// Stable zero-based IDs in 建除满平定执破危成收开闭 order, independent of locale.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Officer {
    Jian = 0,
    Chu = 1,
    Man = 2,
    Ping = 3,
    Ding = 4,
    Zhi = 5,
    Po = 6,
    Wei = 7,
    Cheng = 8,
    Shou = 9,
    Kai = 10,
    Bi = 11,
}

/// Only validated A1/A2 branches enter the rotation. Advancing both together
/// naturally repeats the officer; there is no second adjustment at a jie.
pub(super) fn rotate(day: u8, builder: u8) -> Officer {
    use Officer::*;
    const ORDER: [Officer; 12] = [
        Jian, Chu, Man, Ping, Ding, Zhi, Po, Wei, Cheng, Shou, Kai, Bi,
    ];
    ORDER[(i16::from(day) - i16::from(builder)).rem_euclid(12) as usize]
}

/// Trace the result to the local day and the solar month (including its bounds).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct OfficerFacts {
    pub officer: Officer,
    pub date: CivilDate,
    pub day: DayFacts,
    pub month_method: Method,
    pub month: Pillar,
}

fn resolve(input: DayMonth) -> OfficerFacts {
    OfficerFacts {
        officer: rotate(input.day.branch, input.month.branch),
        date: input.date,
        day: input.day,
        month_method: input.method,
        month: input.month,
    }
}

impl SolarCalendar {
    /// Use the date of the jie as the changeover, not a sampled instant.
    pub fn officer_on_date(&self, date: CivilDate) -> Result<OfficerFacts, Error> {
        self.day_month_on_date(date).map(resolve)
    }

    /// Derive both inputs from one UT Julian day. Never fall back to date mode.
    pub fn officer_at_ut(&self, ut_jd: f64) -> Result<OfficerFacts, Error> {
        self.day_month_at_ut(ut_jd).map(resolve)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_branch_pair_and_transition() {
        for builder in 0..12 {
            let mut day = builder;
            for expected in 0..12 {
                let today = rotate(day, builder);
                assert_eq!(today as u8, expected);
                let tomorrow = (day + 1) % 12;
                let next = (builder + 1) % 12;
                assert_eq!(rotate(tomorrow, next), today);
                assert_eq!(rotate(day, next) as u8, (expected + 11) % 12);
                day = tomorrow;
            }
        }
    }
}
