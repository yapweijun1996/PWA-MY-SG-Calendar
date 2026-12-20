//! Experimental WebAssembly surface for `calendar-core`.
//!
//! Plain C ABI so the module can be measured without a bindgen toolchain; a production
//! binding (typed errors, versioning) is a later decision. Values are packed into `i32`:
//! - Saka / Hijri: `year * 10000 + month * 100 + day`, or `-1` when unavailable.
//! - Lunar: `month | day << 8 | leap << 16 | uncertain << 17`, or `-1` when not covered.
//! - Astronomy (`astro_day`): `term | term_uncertain << 5 | phase << 6 | phase_uncertain << 9`, where
//!   `term` is `longitude / 15 + 1` (0 = no solar term that day) and `phase` is 1 new moon,
//!   2 first quarter, 3 full moon, 4 last quarter (0 = none); `-1` outside 1900-2100.
//!
//! Dates are civil Julian Day Numbers except for the explicit UT mode in `facts`.

mod facts;

use calendar_core::astro::{self, MoonEvent, MoonPhase, SolarTerm};
use calendar_core::{hijri_date, saka_date, tong_sheng, CivilDate, LunarTable};
use std::cell::RefCell;
use std::collections::hash_map::Entry;
use std::collections::HashMap;
use std::sync::OnceLock;

static TABLE: OnceLock<LunarTable> = OnceLock::new();

/// ABI version; bump on any change to packed layouts or function signatures.
#[no_mangle]
pub extern "C" fn abi_version() -> i32 {
    5
}

/// D60 v1: 1 (甲子) through 60 (癸亥), or -1 outside the supported civil range.
/// Independent of lunar_build and the astronomy cache.
#[no_mangle]
pub extern "C" fn ts_day_position(jdn: i32) -> i32 {
    let first = CivilDate::new(tong_sheng::FIRST_YEAR, 1, 1).unwrap();
    let last = CivilDate::new(tong_sheng::LAST_YEAR, 12, 31).unwrap();
    let day = i64::from(jdn);
    if !(first.to_jdn()..=last.to_jdn()).contains(&day) {
        return -1;
    }
    tong_sheng::day_facts(CivilDate::from_jdn(day)).map_or(-1, |facts| i32::from(facts.position))
}

#[test]
fn d60_abi_handles_range_and_wraparound_without_initialization() {
    assert_eq!(abi_version(), 5);
    for jdn in [i32::MIN, 2_415_020, 2_488_435, i32::MAX] {
        assert_eq!(ts_day_position(jdn), -1);
    }
    assert_eq!(ts_day_position(2_415_021), 11);
    assert_eq!(ts_day_position(2_451_550), 60);
    assert_eq!(ts_day_position(2_451_551), 1);
    assert_eq!(ts_day_position(2_488_434), 44);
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

type YearAstro = (Vec<SolarTerm>, Vec<MoonEvent>);

thread_local! {
    // One entry per Gregorian year, computed on first use (WebAssembly here is single threaded).
    static ASTRO: RefCell<HashMap<i32, YearAstro>> = RefCell::new(HashMap::new());
}

/// Solar term and moon phase falling on the Beijing civil day `jdn`, or `-1` outside 1900-2100.
#[no_mangle]
pub extern "C" fn astro_day(jdn: i32) -> i32 {
    let date = CivilDate::from_jdn(i64::from(jdn));
    ASTRO
        .with(|cache| {
            let mut cache = cache.borrow_mut();
            let (terms, phases) = match cache.entry(date.year) {
                Entry::Occupied(entry) => entry.into_mut(),
                Entry::Vacant(entry) => {
                    let terms = astro::solar_terms(date.year)?;
                    let phases = astro::moon_phases(date.year)?;
                    entry.insert((terms, phases))
                }
            };
            let day = i64::from(jdn);
            let term = terms
                .iter()
                .find(|t| t.date.to_jdn() == day)
                .map_or(0, |t| {
                    i32::from(t.longitude / 15 + 1) | i32::from(t.uncertain) << 5
                });
            let phase = phases
                .iter()
                .find(|e| e.date.to_jdn() == day)
                .map_or(0, |e| {
                    let code = match e.phase {
                        MoonPhase::New => 1,
                        MoonPhase::FirstQuarter => 2,
                        MoonPhase::Full => 3,
                        MoonPhase::LastQuarter => 4,
                    };
                    code << 6 | i32::from(e.uncertain) << 9
                });
            Some(term | phase)
        })
        .unwrap_or(-1)
}
