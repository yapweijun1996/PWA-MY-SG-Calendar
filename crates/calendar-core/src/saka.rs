//! Indian national (Saka) calendar, arithmetic per the IMD Positional Astronomy Centre.
//! Ported from `app/src/domain/saka-calendar.ts`; the TypeScript version is the reference.
//! This is not a Tamil religious calendar and not a source of festival dates.

use crate::civil::CivilDate;

pub const METHOD: &str = "indian-national-saka/saka-gregorian-v1";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SakaDate {
    pub year: i32,
    pub month: u8,
    pub day: u8,
}

fn is_leap(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

fn supported(date: CivilDate) -> bool {
    date >= CivilDate {
        year: 1900,
        month: 1,
        day: 1,
    } && date
        <= CivilDate {
            year: 2100,
            month: 12,
            day: 31,
        }
}

fn year_start_jdn(year: i32) -> i64 {
    CivilDate::new(year, 3, if is_leap(year) { 21 } else { 22 }).map_or(0, CivilDate::to_jdn)
}

/// `None` when the date is outside 1900-01-01..=2100-12-31 (unavailable, not a value).
pub fn saka_date(date: CivilDate) -> Option<SakaDate> {
    if !supported(date) {
        return None;
    }
    let jdn = date.to_jdn();
    let mut anchor = date.year;
    if jdn < year_start_jdn(anchor) {
        anchor -= 1;
    }
    let mut offset = jdn - year_start_jdn(anchor);
    let first = if is_leap(anchor) { 31 } else { 30 };
    let lengths = [first, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
    let mut month = 1u8;
    for length in lengths {
        if offset < length {
            break;
        }
        offset -= length;
        month += 1;
    }
    Some(SakaDate {
        year: anchor - 78,
        month,
        day: (offset + 1) as u8,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(y: i32, m: u8, d: u8) -> SakaDate {
        saka_date(CivilDate::new(y, m, d).unwrap()).unwrap()
    }

    #[test]
    fn matches_imd_references() {
        assert_eq!(
            at(1957, 3, 22),
            SakaDate {
                year: 1879,
                month: 1,
                day: 1
            }
        );
        assert_eq!(
            at(2026, 3, 21),
            SakaDate {
                year: 1947,
                month: 12,
                day: 30
            }
        );
        assert_eq!(
            at(2026, 3, 22),
            SakaDate {
                year: 1948,
                month: 1,
                day: 1
            }
        );
        assert_eq!(
            at(2024, 4, 20),
            SakaDate {
                year: 1946,
                month: 1,
                day: 31
            }
        );
    }

    #[test]
    fn unavailable_outside_range() {
        assert!(saka_date(CivilDate::new(1899, 12, 31).unwrap()).is_none());
        assert!(saka_date(CivilDate::new(2101, 1, 1).unwrap()).is_none());
    }
}
