//! Experimental Meeus lunar dates at UTC+08. This is a sensitivity-screened
//! estimate for native research, not a verified historical calendar.

use super::{LunarDate, LunarError, FIRST_YEAR, LAST_YEAR};
use crate::{BuildError, CivilDate, LunarDay, LunarTable};
use std::sync::LazyLock;

// Lunar year, month, leap flag and day sort in civil-day order. A leap
// month follows the regular month with the same number.
type Key = (i32, u8, bool, u8);
fn key(row: &LunarDay) -> Key {
    let year = row.date.year - i32::from(row.date.month <= 2 && row.month >= 11);
    (year, row.month, row.leap, row.day)
}

struct Calendar {
    table: LunarTable,
    alternatives: Vec<Key>,
}

// Only the shared astronomical calendar is retained, never the queried inputs.
static TABLE: LazyLock<Result<Calendar, BuildError>> = LazyLock::new(|| {
    let mut alternatives = Vec::new();
    let table = LunarTable::build_historical(FIRST_YEAR, LAST_YEAR + 1, |row| {
        alternatives.push(key(&row))
    })?;
    alternatives.sort_unstable();
    alternatives.dedup();
    Ok(Calendar {
        table,
        alternatives,
    })
});

fn calendar() -> Result<&'static Calendar, LunarError> {
    TABLE.as_ref().map_err(|_| LunarError::Unavailable)
}

/// Resolve the original lunar date without applying a chart's leap-month policy.
pub fn resolve(date: CivilDate) -> Result<LunarDate, LunarError> {
    CivilDate::new(date.year, date.month, date.day).ok_or(LunarError::InvalidDate)?;
    if !(FIRST_YEAR..=LAST_YEAR).contains(&date.year) {
        return Err(LunarError::OutsideRange);
    }
    let row = calendar()?
        .table
        .lookup(date)
        .ok_or(LunarError::Unavailable)?;
    if row.uncertain {
        return Err(LunarError::Uncertain);
    }
    let (year, month, leap, day) = key(row);
    Ok(LunarDate {
        year,
        month,
        day,
        leap,
    })
}

/// Accept only an exact regular/leap match that remains stable under the
/// same sensitivity screen as the forward conversion. Never normalize day 30.
pub fn to_gregorian(year: i32, month: u8, day: u8, leap: bool) -> Result<CivilDate, LunarError> {
    if !(1..=12).contains(&month) || !(1..=30).contains(&day) {
        return Err(LunarError::InvalidDate);
    }
    if !(FIRST_YEAR - 1..=LAST_YEAR).contains(&year) {
        return Err(LunarError::OutsideRange);
    }
    let calendar = calendar()?;
    let days = calendar.table.days();
    let target = (year, month, leap, day);
    if target < key(days.first().unwrap()) || target > key(days.last().unwrap()) {
        return Err(LunarError::OutsideRange);
    }
    let index = days.binary_search_by_key(&target, key).map_err(|_| {
        // A leap month or 30th day may exist only in a shifted calendar.
        if calendar.alternatives.binary_search(&target).is_ok() {
            LunarError::Uncertain
        } else {
            LunarError::InvalidDate
        }
    })?;
    let date = days[index].date;
    resolve(date)?;
    Ok(date)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lunar_year_follows_the_first_regular_month_across_the_entire_table() {
        // Count new years independently of resolve's month-number shortcut.
        // Keep uncertain rows in this walk so a withheld transition is still counted.
        let mut year = FIRST_YEAR - 1;
        for row in calendar().unwrap().table.days() {
            if !(FIRST_YEAR..=LAST_YEAR).contains(&row.date.year) {
                continue;
            }
            if (row.month, row.day, row.leap) == (1, 1, false) {
                year += 1;
                assert_eq!(year, row.date.year);
            }
            if !row.uncertain {
                assert_eq!(resolve(row.date).unwrap().year(), year, "{}", row.date);
            }
        }
        assert_eq!(year, LAST_YEAR);
    }

    #[test]
    fn inverse_keys_are_strictly_ordered_and_alternative_labels_are_withheld() {
        let c = calendar().unwrap();
        assert!(c
            .table
            .days()
            .windows(2)
            .all(|rows| key(&rows[0]) < key(&rows[1])));
        assert!(!c.alternatives.is_empty());
        for &(year, month, leap, day) in &c.alternatives {
            assert_eq!(
                to_gregorian(year, month, day, leap),
                Err(LunarError::Uncertain)
            );
        }
    }

    #[test]
    fn leap_tenth_month_is_sensitive_to_the_1984_winter_solstice() {
        // HKO Gregorian-Lunar Calendar Conversion Table, 1984, November 23.
        // https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/1984e.pdf
        let civil = CivilDate::new(1984, 11, 23).unwrap();
        let base = calendar().unwrap().table.lookup(civil).unwrap();
        assert_eq!((base.month, base.day, base.leap), (10, 1, true));
        assert!(base.uncertain);
        assert!(crate::astro::solar_terms(1984)
            .unwrap()
            .iter()
            .any(|term| term.longitude == 270 && term.uncertain));
    }
}
