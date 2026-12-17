//! Arithmetic (tabular) Islamic calendar, Type II / Friday epoch, labelled an ESTIMATE.
//! Ported from `app/src/domain/hijri-calendar.ts`; the TypeScript version is the reference.
//! Never presented as MUIS/JAKIM confirmation; it does not model sunset.

use crate::civil::CivilDate;

pub const METHOD: &str = "islamic-civil/tabular-friday-v1";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct HijriDate {
    pub year: i64,
    pub month: u8,
    pub day: u8,
}

const LEAP_YEARS: [i64; 11] = [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29];

fn is_leap(year: i64) -> bool {
    LEAP_YEARS.contains(&((year - 1) % 30 + 1))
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

/// `None` when the date is outside 1900-01-01..=2100-12-31.
pub fn hijri_date(date: CivilDate) -> Option<HijriDate> {
    if !supported(date) {
        return None;
    }
    // Friday epoch: Julian 622-07-16 = proleptic Gregorian 622-07-19.
    let epoch = CivilDate::new(622, 7, 19)?.to_jdn();
    let elapsed = date.to_jdn() - epoch;
    let cycles = elapsed.div_euclid(10_631);
    let mut remaining = elapsed - cycles * 10_631;
    let mut year = cycles * 30 + 1;
    loop {
        let length = if is_leap(year) { 355 } else { 354 };
        if remaining < length {
            break;
        }
        remaining -= length;
        year += 1;
    }
    let mut month = 1u8;
    while month < 12 {
        let length = if month % 2 == 1 { 30 } else { 29 };
        if remaining < length {
            break;
        }
        remaining -= length;
        month += 1;
    }
    Some(HijriDate {
        year,
        month,
        day: (remaining + 1) as u8,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unavailable_outside_range() {
        assert!(hijri_date(CivilDate::new(1899, 12, 31).unwrap()).is_none());
        assert!(hijri_date(CivilDate::new(2101, 1, 1).unwrap()).is_none());
    }

    #[test]
    fn arithmetic_disagrees_with_sg_hari_raya_by_design() {
        // 2026-03-20 is arithmetic 1 Shawwal while the official SG holiday is 2026-03-21.
        let d = hijri_date(CivilDate::new(2026, 3, 20).unwrap()).unwrap();
        assert_eq!((d.month, d.day), (10, 1));
    }
}
