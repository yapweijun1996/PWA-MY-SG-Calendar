//! General calendar facts. D60 v1 is independent of lunar and solar events.
//! The date changes at civil midnight, not the start of the Zi hour (23:00).

pub mod activities;
pub mod clash;
pub mod deities;
pub mod hours;
pub mod mansions;
pub mod markers;
pub mod marriage;
pub mod officers;
pub mod pillars;

use crate::CivilDate;

pub const METHOD: &str = "chinese-day-name/d60-v1";
pub const FIRST_YEAR: i32 = 1900;
pub const LAST_YEAR: i32 = 2100;

// 2000-01-07 = 甲子, fixed day 730126. See docs/TONG-SHENG.md for the derivation.
const JIA_ZI_JDN: i64 = 2_451_551;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DayFacts {
    /// One-based position in the 60-day cycle (甲子 = 1).
    pub position: u8,
    /// Zero-based heavenly stem (甲 = 0).
    pub stem: u8,
    /// Zero-based earthly branch (子 = 0).
    pub branch: u8,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FactError {
    InvalidDate,
    OutsideRange,
}

/// Returns D60 indices for a Gregorian civil date, not a birth instant or advice.
pub fn day_facts(date: CivilDate) -> Result<DayFacts, FactError> {
    // Public CivilDate fields allow callers to bypass the checked constructor.
    let date = CivilDate::new(date.year, date.month, date.day).ok_or(FactError::InvalidDate)?;
    if !(FIRST_YEAR..=LAST_YEAR).contains(&date.year) {
        return Err(FactError::OutsideRange);
    }
    Ok(cycle_day(date))
}

/// Validated Gregorian date, including adjacent days reached by a chart clock.
pub(crate) fn cycle_day(date: CivilDate) -> DayFacts {
    let index = (date.to_jdn() - JIA_ZI_JDN).rem_euclid(60) as u8;
    DayFacts {
        position: index + 1,
        stem: index % 10,
        branch: index % 12,
    }
}
