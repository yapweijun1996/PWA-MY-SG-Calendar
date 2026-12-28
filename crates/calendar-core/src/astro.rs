//! Solar terms and moon phases (requirement R07), served to the app through WASM and the worker.
//!
//! Dates are civil dates in Beijing time (UTC+8), the same zone as Malaysia and Singapore.
//! Results whose instant moves to another day under a small time error are flagged
//! `uncertain`; they must be shown as such, never silently rounded.

use crate::chinese::{local_day, local_jd, phase_jde, sun_longitude};
use crate::civil::CivilDate;

pub(crate) const SUN_ERROR_MIN: f64 = 20.0; // low-precision solar longitude
const MOON_ERROR_MIN: f64 = 3.0;
/// Years for which the algorithms and delta-T polynomials are defined (see `chinese::delta_t_seconds`).
pub const FIRST_YEAR: i32 = 1900;
pub const LAST_YEAR: i32 = 2100;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MoonPhase {
    New,
    FirstQuarter,
    Full,
    LastQuarter,
}

/// One of the 24 solar terms. `longitude` is the sun's ecliptic longitude in degrees (multiple
/// of 15): 0 is the spring equinox (Chunfen), 90 the summer solstice, 270 the winter solstice.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SolarTerm {
    pub longitude: u16,
    pub date: CivilDate,
    /// Julian Day in Universal Time, kept for checks against published tables.
    pub ut_jd: f64,
    pub uncertain: bool,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct MoonEvent {
    pub phase: MoonPhase,
    pub date: CivilDate,
    /// Julian Day in Universal Time, kept for checks against published tables.
    pub ut_jd: f64,
    pub uncertain: bool,
}

fn jdn_of(year: i32, month: u8, day: u8) -> f64 {
    CivilDate::new(year, month, day).map_or(0, CivilDate::to_jdn) as f64
}

/// Instant (JDE) the sun reaches `longitude` degrees in the Gregorian year `year`.
fn term_jde(year: i32, longitude: u16) -> f64 {
    let target = f64::from(longitude);
    // Longitudes 285 and above fall in January to early March, before the equinox.
    let offset = if longitude >= 285 {
        target - 360.0
    } else {
        target
    };
    let mut jde = jdn_of(year, 3, 20) + offset / 360.0 * 365.2422;
    for _ in 0..8 {
        let diff = (target - sun_longitude(jde) + 540.0).rem_euclid(360.0) - 180.0;
        jde += diff * 365.2422 / 360.0;
    }
    jde
}

/// The 24 solar terms of `year` in date order, or `None` outside 1900-2100.
pub fn solar_terms(year: i32) -> Option<Vec<SolarTerm>> {
    if !(FIRST_YEAR..=LAST_YEAR).contains(&year) {
        return None;
    }
    solar_terms_context(year)
}

/// A single adjacent year may supply bounding terms for a birth near a range edge.
pub(crate) fn solar_terms_context(year: i32) -> Option<Vec<SolarTerm>> {
    if !(FIRST_YEAR - 1..=LAST_YEAR + 1).contains(&year) {
        return None;
    }
    let mut out: Vec<SolarTerm> = (0..24u16)
        .map(|i| {
            let longitude = (285 + 15 * i) % 360;
            let jde = term_jde(year, longitude);
            let day = local_day(jde, year);
            let early = local_day(jde - SUN_ERROR_MIN / 1440.0, year);
            let late = local_day(jde + SUN_ERROR_MIN / 1440.0, year);
            SolarTerm {
                longitude,
                date: CivilDate::from_jdn(day),
                ut_jd: local_jd(jde, year) - 8.0 / 24.0 - 0.5,
                uncertain: early != day || late != day,
            }
        })
        .collect();
    out.sort_by_key(|t| t.date.to_jdn());
    Some(out)
}

/// The moon phases whose Beijing date falls in `year`, in date order, or `None` outside 1900-2100.
pub fn moon_phases(year: i32) -> Option<Vec<MoonEvent>> {
    if !(FIRST_YEAR..=LAST_YEAR).contains(&year) {
        return None;
    }
    let k0 = (f64::from(year - 2000) * 12.3685).floor() - 2.0;
    let mut out = Vec::new();
    for step in 0..72 {
        let k = k0 + f64::from(step) * 0.25;
        let phase = match step % 4 {
            0 => MoonPhase::New,
            1 => MoonPhase::FirstQuarter,
            2 => MoonPhase::Full,
            _ => MoonPhase::LastQuarter,
        };
        let jde = phase_jde(k);
        let day = local_day(jde, year);
        let date = CivilDate::from_jdn(day);
        if date.year != year {
            continue;
        }
        let early = local_day(jde - MOON_ERROR_MIN / 1440.0, year);
        let late = local_day(jde + MOON_ERROR_MIN / 1440.0, year);
        // local_jd shifts by +8 h; undo it and delta-T to report Universal Time.
        let ut_jd = local_jd(jde, year) - 8.0 / 24.0 - 0.5;
        out.push(MoonEvent {
            phase,
            date,
            ut_jd,
            uncertain: early != day || late != day,
        });
    }
    out.sort_by_key(|e| e.date.to_jdn());
    Some(out)
}
