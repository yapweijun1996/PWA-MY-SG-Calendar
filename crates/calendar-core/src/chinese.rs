//! Chinese lunisolar calendar derived from astronomy (Meeus), in Beijing time (UTC+8).
//!
//! EXPERIMENTAL. This is a computed estimate, never an official source. Every day
//! carries an `uncertain` flag: it is set when a small, plausible error in the new-moon
//! or solar-term time would change the result. The HKO table remains the data authority
//! for the covered years; this module is for evaluating coverage beyond them.

use crate::civil::CivilDate;
use std::f64::consts::PI;

/// Method identifier to expose next to any value produced here.
pub const METHOD: &str = "meeus-astronomical-v0-experimental";

const SUPPORTED_FIRST_YEAR: i32 = 2006;
const SUPPORTED_LAST_YEAR: i32 = 2049;
// Plausible error bounds used for the uncertainty flag (minutes).
const SUN_ERROR_MIN: f64 = 20.0; // low-precision solar longitude is good to roughly 15 min
const MOON_ERROR_MIN: f64 = 3.0;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct LunarDay {
    pub date: CivilDate,
    /// Lunar month number 1-12.
    pub month: u8,
    /// Day of the lunar month, 1-30.
    pub day: u8,
    pub leap: bool,
    /// True when a plausible astronomical error would change this day's result.
    pub uncertain: bool,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum BuildError {
    /// Years outside the range where the delta-T approximation is accepted.
    OutOfSupportedRange,
    /// Fewer than two winter-solstice months were found.
    NotEnoughData,
    /// A span between winter solstices did not contain 12 or 13 lunations.
    InvalidSpan,
}

/// Lunar days for a contiguous civil date range.
#[derive(Clone, Debug)]
pub struct LunarTable {
    days: Vec<LunarDay>,
}

type Row = (i64, u8, u8, bool);

impl LunarTable {
    /// Builds the table from the lunar month containing the December winter solstice of
    /// `first_year - 1` up to (not including) the one of `last_year`.
    /// Both years must be within 2006..=2049 and `first_year < last_year`.
    pub fn build(first_year: i32, last_year: i32) -> Result<Self, BuildError> {
        if first_year < SUPPORTED_FIRST_YEAR || last_year > SUPPORTED_LAST_YEAR {
            return Err(BuildError::OutOfSupportedRange);
        }
        Self::build_from(first_year, last_year, |_| {})
    }

    #[cfg(feature = "personal-research")]
    pub(crate) fn build_historical(
        first_year: i32,
        last_year: i32,
        alternative: impl FnMut(LunarDay),
    ) -> Result<Self, BuildError> {
        if first_year < 1900 || last_year > 2101 {
            return Err(BuildError::OutOfSupportedRange);
        }
        Self::build_from(first_year, last_year, alternative)
    }

    fn build_from(
        first_year: i32,
        last_year: i32,
        mut alternative: impl FnMut(LunarDay),
    ) -> Result<Self, BuildError> {
        if first_year >= last_year {
            return Err(BuildError::OutOfSupportedRange);
        }
        let astro = astronomy(first_year, last_year);
        let mut days: Vec<_> = rules(&astro, 0.0, 0.0)?
            .into_iter()
            .map(|(jdn, month, day, leap)| LunarDay {
                date: CivilDate::from_jdn(jdn),
                month,
                day,
                leap,
                uncertain: false,
            })
            .collect();
        // Only one sensitivity pass lives in memory at a time. Rows are
        // contiguous and can shift at the first winter-solstice month.
        for (sun, moon) in [
            (SUN_ERROR_MIN, 0.),
            (-SUN_ERROR_MIN, 0.),
            (0., MOON_ERROR_MIN),
            (0., -MOON_ERROR_MIN),
        ] {
            let rows = rules(&astro, sun, moon)?;
            let first = rows.first().ok_or(BuildError::NotEnoughData)?.0;
            let offset = days[0].date.to_jdn() - first;
            for (i, base) in days.iter_mut().enumerate() {
                let Some(&(_, month, day, leap)) = rows.get((offset + i as i64) as usize) else {
                    base.uncertain = true;
                    continue;
                };
                if (month, day, leap) != (base.month, base.day, base.leap) {
                    base.uncertain = true;
                    alternative(LunarDay {
                        date: base.date,
                        month,
                        day,
                        leap,
                        uncertain: true,
                    });
                }
            }
        }
        Ok(Self { days })
    }

    pub fn days(&self) -> &[LunarDay] {
        &self.days
    }

    /// First and last civil date covered.
    pub fn range(&self) -> (CivilDate, CivilDate) {
        (self.days[0].date, self.days[self.days.len() - 1].date)
    }

    /// `None` means outside the covered range, never "no lunar date".
    pub fn lookup(&self, date: CivilDate) -> Option<&LunarDay> {
        let first = self.days.first()?.date.to_jdn();
        let index = usize::try_from(date.to_jdn() - first).ok()?;
        self.days.get(index)
    }
}

// ---------- astronomy ----------

fn norm(d: f64) -> f64 {
    d.rem_euclid(360.0)
}
fn sin_deg(d: f64) -> f64 {
    (d * PI / 180.0).sin()
}

/// Espenak and Meeus polynomials. The pre-1900 branch supplies context for
/// the first research winter. Future values and sensitivity margins are estimates.
pub(crate) fn delta_t_seconds(year: i32) -> f64 {
    let y = f64::from(year);
    if year < 1900 {
        let t = y - 1860.0;
        7.62 + 0.5737 * t - 0.251_754 * t.powi(2) + 0.016_806_68 * t.powi(3)
            - 0.000_447_362_4 * t.powi(4)
            + t.powi(5) / 233_174.0
    } else if year < 1920 {
        let t = y - 1900.0;
        -2.79 + 1.494_119 * t - 0.059_893_9 * t * t + 0.006_196_6 * t.powi(3)
            - 0.000_197 * t.powi(4)
    } else if year < 1941 {
        let t = y - 1920.0;
        21.20 + 0.844_93 * t - 0.076_100 * t * t + 0.002_093_6 * t.powi(3)
    } else if year < 1961 {
        let t = y - 1950.0;
        29.07 + 0.407 * t - t * t / 233.0 + t.powi(3) / 2547.0
    } else if year < 1986 {
        let t = y - 1975.0;
        45.45 + 1.067 * t - t * t / 260.0 - t.powi(3) / 718.0
    } else if year < 2005 {
        let t = y - 2000.0;
        63.86 + 0.3345 * t - 0.060_374 * t * t
            + 0.001_727_5 * t.powi(3)
            + 0.000_651_814 * t.powi(4)
            + 0.000_023_735_99 * t.powi(5)
    } else if year < 2050 {
        let t = y - 2000.0;
        62.92 + 0.32217 * t + 0.005589 * t * t
    } else {
        -20.0 + 32.0 * ((y - 1820.0) / 100.0).powi(2) - 0.5628 * (2150.0 - y)
    }
}

pub(crate) fn local_jd(jde: f64, year: i32) -> f64 {
    jde - delta_t_seconds(year) / 86_400.0 + 0.5 + 8.0 / 24.0
}

pub(crate) fn local_day(jde: f64, year: i32) -> i64 {
    local_jd(jde, year).floor() as i64
}

fn new_moon_jde(k: f64) -> f64 {
    phase_jde(k)
}

/// Meeus chapter 49: instant (JDE) of a mean lunation phase. `k` is an integer for new moon and
/// gains 0.25, 0.5, 0.75 for first quarter, full moon and last quarter.
pub(crate) fn phase_jde(k: f64) -> f64 {
    let t = k / 1236.85;
    let jde = 2_451_550.097_66 + 29.530_588_861 * k + 0.000_154_37 * t * t
        - 0.000_000_150 * t.powi(3)
        + 0.000_000_000_73 * t.powi(4);
    let e = 1.0 - 0.002_516 * t - 0.000_007_4 * t * t;
    let m = norm(2.5534 + 29.105_356_70 * k - 0.000_001_4 * t * t - 0.000_000_11 * t.powi(3));
    let mp = norm(
        201.5643 + 385.816_935_28 * k + 0.010_758_2 * t * t + 0.000_012_38 * t.powi(3)
            - 0.000_000_058 * t.powi(4),
    );
    let f = norm(
        160.7108 + 390.670_502_84 * k - 0.001_611_8 * t * t - 0.000_002_27 * t.powi(3)
            + 0.000_000_011 * t.powi(4),
    );
    let om = norm(124.7746 - 1.563_755_88 * k + 0.002_067_2 * t * t + 0.000_002_15 * t.powi(3));
    let s = sin_deg;
    let new_c = -0.40720 * s(mp)
        + 0.17241 * e * s(m)
        + 0.01608 * s(2.0 * mp)
        + 0.01039 * s(2.0 * f)
        + 0.00739 * e * s(mp - m)
        - 0.00514 * e * s(mp + m)
        + 0.00208 * e * e * s(2.0 * m)
        - 0.00111 * s(mp - 2.0 * f)
        - 0.00057 * s(mp + 2.0 * f)
        + 0.00056 * e * s(2.0 * mp + m)
        - 0.00042 * s(3.0 * mp)
        + 0.00042 * e * s(m + 2.0 * f)
        + 0.00038 * e * s(m - 2.0 * f)
        - 0.00024 * e * s(2.0 * mp - m)
        - 0.00017 * s(om)
        - 0.00007 * s(mp + 2.0 * m)
        + 0.00004 * s(2.0 * mp - 2.0 * f)
        + 0.00004 * s(3.0 * m)
        + 0.00003 * s(mp + m - 2.0 * f)
        + 0.00003 * s(2.0 * mp + 2.0 * f)
        - 0.00003 * s(mp + m + 2.0 * f)
        + 0.00003 * s(mp - m + 2.0 * f)
        - 0.00002 * s(mp - m - 2.0 * f)
        - 0.00002 * s(3.0 * mp + m)
        + 0.00002 * s(4.0 * mp);
    let quarter_c = -0.62801 * s(mp) + 0.17172 * e * s(m) - 0.01183 * e * s(mp + m)
        + 0.00862 * s(2.0 * mp)
        + 0.00804 * s(2.0 * f)
        + 0.00454 * e * s(mp - m)
        + 0.00204 * e * e * s(2.0 * m)
        - 0.00180 * s(mp - 2.0 * f)
        - 0.00070 * s(mp + 2.0 * f)
        - 0.00040 * s(3.0 * mp)
        - 0.00034 * e * s(2.0 * mp - m)
        + 0.00032 * e * s(m + 2.0 * f)
        + 0.00032 * e * s(m - 2.0 * f)
        - 0.00028 * e * e * s(mp + 2.0 * m)
        + 0.00027 * e * s(2.0 * mp + m)
        - 0.00017 * s(om)
        - 0.00005 * s(mp - m - 2.0 * f)
        + 0.00004 * s(2.0 * mp + 2.0 * f)
        - 0.00004 * s(mp + m + 2.0 * f)
        + 0.00004 * s(mp - 2.0 * m)
        + 0.00003 * s(mp + m - 2.0 * f)
        + 0.00003 * s(3.0 * m)
        + 0.00002 * s(2.0 * mp - 2.0 * f)
        + 0.00002 * s(mp - m + 2.0 * f)
        - 0.00002 * s(3.0 * mp + m);
    let quarter_w = 0.00306 - 0.00038 * e * (m * PI / 180.0).cos()
        + 0.00026 * (mp * PI / 180.0).cos()
        - 0.00002 * ((mp - m) * PI / 180.0).cos()
        + 0.00002 * ((mp + m) * PI / 180.0).cos()
        + 0.00002 * (2.0 * f * PI / 180.0).cos();
    let full_c = -0.40614 * s(mp)
        + 0.17302 * e * s(m)
        + 0.01614 * s(2.0 * mp)
        + 0.01043 * s(2.0 * f)
        + 0.00734 * e * s(mp - m)
        - 0.00515 * e * s(mp + m)
        + 0.00209 * e * e * s(2.0 * m)
        - 0.00111 * s(mp - 2.0 * f)
        - 0.00057 * s(mp + 2.0 * f)
        + 0.00056 * e * s(2.0 * mp + m)
        - 0.00042 * s(3.0 * mp)
        + 0.00042 * e * s(m + 2.0 * f)
        + 0.00038 * e * s(m - 2.0 * f)
        - 0.00024 * e * s(2.0 * mp - m)
        - 0.00017 * s(om)
        - 0.00007 * s(mp + 2.0 * m)
        + 0.00004 * s(2.0 * mp - 2.0 * f)
        + 0.00004 * s(3.0 * m)
        + 0.00003 * s(mp + m - 2.0 * f)
        + 0.00003 * s(2.0 * mp + 2.0 * f)
        - 0.00003 * s(mp + m + 2.0 * f)
        + 0.00003 * s(mp - m + 2.0 * f)
        - 0.00002 * s(mp - m - 2.0 * f)
        - 0.00002 * s(3.0 * mp + m)
        + 0.00002 * s(4.0 * mp);
    // Phase index: 0 new moon, 1 first quarter, 2 full moon, 3 last quarter.
    let phase = ((k - k.floor()) * 4.0).round() as i64 % 4;
    let mut c = match phase {
        0 => new_c,
        1 => quarter_c + quarter_w,
        2 => full_c,
        _ => quarter_c - quarter_w,
    };
    let planetary = [
        (299.77 + 0.107_408 * k - 0.009_173 * t * t, 0.000_325),
        (251.88 + 0.016_321 * k, 0.000_165),
        (251.83 + 26.651_886 * k, 0.000_164),
        (349.42 + 36.412_478 * k, 0.000_126),
        (84.66 + 18.206_239 * k, 0.000_110),
        (141.74 + 53.303_771 * k, 0.000_062),
        (207.14 + 2.453_732 * k, 0.000_060),
        (154.84 + 7.306_860 * k, 0.000_056),
        (34.52 + 27.261_239 * k, 0.000_047),
        (207.19 + 0.121_824 * k, 0.000_042),
        (291.34 + 1.844_379 * k, 0.000_040),
        (161.72 + 24.198_154 * k, 0.000_037),
        (239.56 + 25.513_099 * k, 0.000_035),
        (331.55 + 3.592_518 * k, 0.000_023),
    ];
    for (arg, coef) in planetary {
        c += coef * s(arg);
    }
    jde + c
}

pub(crate) fn sun_longitude(jde: f64) -> f64 {
    let t = (jde - 2_451_545.0) / 36_525.0;
    let l0 = 280.466_46 + 36_000.769_83 * t + 0.000_303_2 * t * t;
    let m = 357.529_11 + 35_999.050_29 * t - 0.000_153_7 * t * t;
    let c = (1.914_602 - 0.004_817 * t - 0.000_014 * t * t) * sin_deg(m)
        + (0.019_993 - 0.000_101 * t) * sin_deg(2.0 * m)
        + 0.000_289 * sin_deg(3.0 * m);
    norm(l0 + c - 0.005_69 - 0.004_78 * sin_deg(125.04 - 1934.136 * t))
}

/// Time (JDE) when the sun reaches longitude `30 * index` degrees in `year`.
fn zhongqi_jde(year: i32, index: i64) -> f64 {
    let target = 30.0 * index as f64;
    let march20 = CivilDate::new(year, 3, 20).map_or(0, CivilDate::to_jdn) as f64;
    let mut jde = march20 + target / 360.0 * 365.2422;
    for _ in 0..8 {
        let diff = (target - sun_longitude(jde) + 540.0).rem_euclid(360.0) - 180.0;
        jde += diff * 365.2422 / 360.0;
    }
    jde
}

// ---------- calendar rules ----------

/// Astronomical times computed once and reused by every sensitivity pass.
struct Astro {
    start: i64,
    end: i64,
    new_moons: Vec<f64>,
    zhongqi: Vec<(i64, f64, i32)>,
}

fn astronomy(first_year: i32, last_year: i32) -> Astro {
    let (y0, y1) = (first_year - 1, last_year);
    let start = CivilDate::new(y0, 10, 1).map_or(0, CivilDate::to_jdn);
    let end = CivilDate::new(y1 + 1, 3, 31).map_or(0, CivilDate::to_jdn);
    let k0 = (f64::from(y0 - 2000) * 12.3685) as i64 - 3;
    let k1 = (f64::from(y1 + 1 - 2000) * 12.3685) as i64 + 3;
    let new_moons = (k0..=k1).map(|k| new_moon_jde(k as f64)).collect();
    let zhongqi = (y0..=y1 + 1)
        .flat_map(|y| (0..12).map(move |i| (y, i)))
        .map(|(y, i)| (i, zhongqi_jde(y, i), y))
        .collect();
    Astro {
        start,
        end,
        new_moons,
        zhongqi,
    }
}

fn rules(astro: &Astro, sun_shift_min: f64, moon_shift_min: f64) -> Result<Vec<Row>, BuildError> {
    let new_moons: Vec<i64> = astro
        .new_moons
        .iter()
        .map(|&jde| {
            let jde = jde + moon_shift_min / 1440.0;
            let year = CivilDate::from_jdn(jde.round() as i64).year;
            local_day(jde, year)
        })
        .filter(|d| *d >= astro.start && *d <= astro.end)
        .collect();
    let zhongqi: Vec<(i64, i64)> = astro
        .zhongqi
        .iter()
        .map(|&(index, jde, year)| (index, local_day(jde + sun_shift_min / 1440.0, year)))
        .collect();
    let n = new_moons.len();
    if n < 3 {
        return Err(BuildError::NotEnoughData);
    }
    let months = n - 1;
    // Principal terms run in chronological order from March through February.
    // Search only the terms inside each lunation, even for a 201-year table.
    let has_term = |i: usize, term: Option<i64>| {
        let first = zhongqi.partition_point(|&(_, day)| day < new_moons[i]);
        zhongqi[first..]
            .iter()
            .take_while(|&&(_, day)| day < new_moons[i + 1])
            .any(|&(idx, _)| term.is_none_or(|t| t == idx))
    };
    let winter: Vec<usize> = (0..months).filter(|&i| has_term(i, Some(9))).collect();
    if winter.len() < 2 {
        return Err(BuildError::NotEnoughData);
    }
    let mut names: Vec<Option<(u8, bool)>> = vec![None; months];
    for pair in winter.windows(2) {
        let (a, b) = (pair[0], pair[1]);
        let lunations = b - a;
        if lunations != 12 && lunations != 13 {
            return Err(BuildError::InvalidSpan);
        }
        let (mut current, mut leap_done) = (11u8, false);
        names[a] = Some((11, false));
        for (i, slot) in names.iter_mut().enumerate().take(b).skip(a + 1) {
            if lunations == 13 && !leap_done && !has_term(i, None) {
                leap_done = true;
                *slot = Some((current, true));
            } else {
                current = current % 12 + 1;
                *slot = Some((current, false));
            }
        }
    }
    let (first, last) = (new_moons[winter[0]], new_moons[winter[winter.len() - 1]]);
    let mut rows = Vec::with_capacity((last - first) as usize);
    for i in winter[0]..winter[winter.len() - 1] {
        let (month, leap) = names[i].ok_or(BuildError::NotEnoughData)?;
        for day in new_moons[i]..new_moons[i + 1] {
            rows.push((day, month, (day - new_moons[i] + 1) as u8, leap));
        }
    }
    Ok(rows)
}
