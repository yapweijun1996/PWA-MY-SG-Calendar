//! Standalone synthetic preview ABI. No date, clock or location is accepted as input.
//! See app/src/personal/protocol.ts for the matching record decoder.
mod shared;
use calendar_core::personal::{bazi, Birth, Region};
use calendar_core::CivilDate;
use std::cell::RefCell;

fn example(id: i32) -> Option<Birth> {
    use Region::*;
    let (year, month, day, minute, region) = match id {
        0 => (2024, 2, 10, Some(30), Singapore),
        1 => (2024, 2, 4, None, PeninsularMalaysia),
        2 => (1988, 2, 15, Some(23 * 60 + 30), EastMalaysia),
        3 => (2023, 4, 5, Some(8 * 60 + 30), Singapore),
        4 => (1984, 11, 23, Some(12 * 60), PeninsularMalaysia),
        5 => (2024, 2, 4, Some(16 * 60 + 27), Singapore),
        _ => return None,
    };
    Birth::new(CivilDate::new(year, month, day)?, minute, region).ok()
}

thread_local! {
    static RECORD: RefCell<Vec<f64>> = const { RefCell::new(Vec::new()) };
}

#[no_mangle]
pub extern "C" fn personal_abi() -> i32 {
    1
}

/// Build-time check of the synthetic labels. Only the clock can be unknown (-1).
#[no_mangle]
pub extern "C" fn personal_example(id: i32, field: i32) -> i32 {
    let Some(birth) = example(id) else {
        return -2;
    };
    let date = birth.date();
    match field {
        0 => date.year * 10_000 + i32::from(date.month) * 100 + i32::from(date.day),
        1 => birth.minute().map_or(-1, i32::from),
        2 => match birth.region() {
            Region::Singapore => 0,
            Region::PeninsularMalaysia => 1,
            Region::EastMalaysia => 2,
        },
        _ => -2,
    }
}

/// An invalid selection clears all previously readable fields.
#[no_mangle]
pub extern "C" fn personal_calculate(method: i32, id: i32, policy: i32) -> i32 {
    let record = match (method, example(id), policy) {
        (0, Some(birth), 0..=2) => {
            shared::pillars(bazi::calculate(birth, shared::LATE_ZI[policy as usize]))
        }
        (1, Some(birth), 0..=2) => shared::placements(birth, shared::LEAP[policy as usize]),
        _ => Vec::new(),
    };
    let size = record.len() as i32;
    RECORD.set(record);
    size
}

#[no_mangle]
pub extern "C" fn personal_field(index: i32) -> f64 {
    RECORD.with_borrow(|record| record.get(index as usize).copied().unwrap_or(f64::NAN))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_synthetic_selections_are_readable() {
        assert_eq!(personal_abi(), 1);
        assert_eq!(personal_example(1, 1), -1);
        assert_eq!(personal_example(6, 0), -2);
        assert_eq!(personal_example(0, 3), -2);
        for method in 0..=1 {
            for id in 0..=5 {
                for policy in 0..=2 {
                    let size = personal_calculate(method, id, policy);
                    let expected = match (method, id) {
                        (0, _) => 29,
                        (1, 1 | 4) => 1,
                        _ => 46,
                    };
                    assert_eq!(size, expected);
                    assert!((0..size).all(|i| personal_field(i).is_finite()));
                    assert!(personal_field(size).is_nan());
                    assert!(personal_field(-1).is_nan());
                }
            }
        }
        for (method, id, policy) in [(2, 0, 0), (0, -1, 1), (1, 6, 0), (1, 0, 3)] {
            assert_eq!(personal_calculate(method, id, policy), 0);
            assert!(personal_field(0).is_nan());
        }
    }
}
