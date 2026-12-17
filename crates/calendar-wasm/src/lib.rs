//! Experimental WebAssembly surface for `calendar-core`.
//!
//! Plain C ABI so the module can be measured without a bindgen toolchain; a production
//! binding (typed errors, versioning) is a later decision. Values are packed into `i32`:
//! - Saka / Hijri: `year * 10000 + month * 100 + day`, or `-1` when unavailable.
//! - Lunar: `month | day << 8 | leap << 16 | uncertain << 17`, or `-1` when not covered.
//!
//! Dates are Julian Day Numbers (civil dates, no time zone).

use calendar_core::{hijri_date, saka_date, CivilDate, LunarTable};
use std::sync::OnceLock;

static TABLE: OnceLock<LunarTable> = OnceLock::new();

/// ABI version; bump on any change to packed layouts or function signatures.
#[no_mangle]
pub extern "C" fn abi_version() -> i32 {
    1
}

/// Builds the lunar table once. Returns the number of days, or a negative error code:
/// -1 unsupported years, -2 insufficient data, -3 invalid span, -4 already built.
#[no_mangle]
pub extern "C" fn lunar_build(first_year: i32, last_year: i32) -> i32 {
    match LunarTable::build(first_year, last_year) {
        Ok(table) => {
            let n = table.days().len() as i32;
            if TABLE.set(table).is_err() {
                return -4;
            }
            n
        }
        Err(calendar_core::BuildError::OutOfSupportedRange) => -1,
        Err(calendar_core::BuildError::NotEnoughData) => -2,
        Err(calendar_core::BuildError::InvalidSpan) => -3,
    }
}

fn lunar_packed(jdn: i32) -> i32 {
    TABLE
        .get()
        .and_then(|t| t.lookup(CivilDate::from_jdn(i64::from(jdn))))
        .map_or(-1, |d| {
            i32::from(d.month)
                | i32::from(d.day) << 8
                | i32::from(d.leap) << 16
                | i32::from(d.uncertain) << 17
        })
}

fn saka_packed(jdn: i32) -> i32 {
    saka_date(CivilDate::from_jdn(i64::from(jdn))).map_or(-1, |s| {
        s.year * 10_000 + i32::from(s.month) * 100 + i32::from(s.day)
    })
}

fn hijri_packed(jdn: i32) -> i32 {
    hijri_date(CivilDate::from_jdn(i64::from(jdn))).map_or(-1, |h| {
        h.year as i32 * 10_000 + i32::from(h.month) * 100 + i32::from(h.day)
    })
}

#[no_mangle]
pub extern "C" fn lunar_get(jdn: i32) -> i32 {
    lunar_packed(jdn)
}

#[no_mangle]
pub extern "C" fn saka_get(jdn: i32) -> i32 {
    saka_packed(jdn)
}

#[no_mangle]
pub extern "C" fn hijri_get(jdn: i32) -> i32 {
    hijri_packed(jdn)
}

/// Allocates `count` i32 slots in linear memory for batch results. Never freed (the
/// experiment allocates once); a real binding must define ownership.
#[no_mangle]
pub extern "C" fn buffer_alloc(count: i32) -> *mut i32 {
    let mut v = vec![0i32; count.max(0) as usize];
    let ptr = v.as_mut_ptr();
    std::mem::forget(v);
    ptr
}

/// Fills `out` with `days * 3` values (lunar, saka, hijri per day) starting at `start_jdn`.
///
/// # Safety
/// `out` must point to at least `days * 3` writable i32 slots obtained from `buffer_alloc`.
#[no_mangle]
pub unsafe extern "C" fn month_batch(start_jdn: i32, days: i32, out: *mut i32) {
    for i in 0..days.max(0) {
        let jdn = start_jdn + i;
        let base = (i * 3) as usize;
        *out.add(base) = lunar_packed(jdn);
        *out.add(base + 1) = saka_packed(jdn);
        *out.add(base + 2) = hijri_packed(jdn);
    }
}
