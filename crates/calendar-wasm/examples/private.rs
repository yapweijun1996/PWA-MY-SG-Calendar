//! Local-only worker ABI. A fresh instance is discarded after a single request.
mod shared;
use calendar_core::personal::{bazi, lunar, western, Birth, InputError, LunarError, Region};
use calendar_core::CivilDate;
use std::cell::RefCell;

thread_local! {
    static RECORD: RefCell<Vec<f64>> = const { RefCell::new(Vec::new()) };
}

#[no_mangle]
pub extern "C" fn private_abi() -> i32 {
    2
}

fn civil(date: i32) -> Result<CivilDate, i32> {
    CivilDate::new(
        date / 10_000,
        u8::try_from((date / 100) % 100).map_err(|_| -1)?,
        u8::try_from(date % 100).map_err(|_| -1)?,
    )
    .ok_or(-1)
}

fn birth(date: i32, minute: i32, region: i32) -> Result<Birth, i32> {
    let region = match region {
        0 => Region::Singapore,
        1 => Region::PeninsularMalaysia,
        2 => Region::EastMalaysia,
        _ => return Err(-1),
    };
    let minute = if minute == -1 {
        None
    } else {
        Some(u16::try_from(minute).map_err(|_| -1)?)
    };
    Birth::new(civil(date)?, minute, region).map_err(|error| match error {
        InputError::InvalidDate | InputError::InvalidMinute => -1,
        InputError::OutsideRange => -3,
        InputError::NonexistentTime => -4,
        InputError::AmbiguousTime => -5,
        InputError::TransitionDay => -6,
    })
}

/// Positive seconds east of UT. Negative values are documented in CHART-RANGE.md.
#[no_mangle]
pub extern "C" fn private_offset_seconds(date: i32, minute: i32, region: i32) -> i32 {
    birth(date, minute, region).map_or_else(|code| code, Birth::offset_seconds)
}

fn lunar_code(error: LunarError) -> i32 {
    match error {
        LunarError::InvalidDate => -1,
        LunarError::Unavailable | LunarError::Uncertain => -2,
        LunarError::OutsideRange => -3,
    }
}

fn packed(year: i32, month: u8, day: u8) -> i32 {
    year * 10_000 + i32::from(month) * 100 + i32::from(day)
}

/// Gregorian YYYYMMDD to lunar YYYYMMDD, plus 100000000 for a leap month.
#[no_mangle]
pub extern "C" fn private_lunar(date: i32) -> i32 {
    match civil(date).and_then(|d| lunar::resolve(d).map_err(lunar_code)) {
        Ok(d) => packed(d.year(), d.month(), d.day()) + i32::from(d.leap()) * 100_000_000,
        Err(code) => code,
    }
}

/// Lunar YYYYMMDD with separate leap flag to Gregorian YYYYMMDD.
#[no_mangle]
pub extern "C" fn private_gregorian(date: i32, leap: i32) -> i32 {
    if date < 0 || !matches!(leap, 0 | 1) {
        return -1;
    }
    // Lunar month 2 can have 30 days. Gregorian validation would reject it.
    let year = date / 10_000;
    let month = ((date / 100) % 100) as u8;
    let day = (date % 100) as u8;
    match lunar::to_gregorian(year, month, day, leap == 1) {
        Ok(d) => packed(d.year, d.month, d.day),
        Err(error) => lunar_code(error),
    }
}

fn evaluate(
    method: i32,
    date: i32,
    minute: i32,
    region: i32,
    policy: i32,
    longitude: f64,
) -> Option<Vec<f64>> {
    let input = birth(date, minute, region).ok()?;
    let policy = usize::try_from(policy).ok()?;
    match method {
        0 => {
            let convention = *shared::LATE_ZI.get(policy)?;
            let (chart, clock) = if longitude == 0.0 {
                (bazi::calculate(input, convention), [-1., 0., 0.])
            } else {
                let solar = bazi::solar::calculate(input, convention, longitude)?;
                (
                    solar.chart,
                    [
                        f64::from(solar.minute),
                        f64::from(solar.day_shift),
                        solar.correction,
                    ],
                )
            };
            let mut row = shared::pillars(chart);
            row.extend(clock);
            Some(row)
        }
        1 if longitude == 0. => Some(shared::placements(input, *shared::LEAP.get(policy)?)),
        _ => None,
    }
}

/// Gregorian YYYYMMDD, local minute (-1 unknown), region and policy IDs.
/// Longitude zero requests a civil clock. No real coordinate in scope is zero.
#[no_mangle]
pub extern "C" fn private_calculate(
    method: i32,
    date: i32,
    minute: i32,
    region: i32,
    policy: i32,
    longitude: f64,
) -> i32 {
    let row = evaluate(method, date, minute, region, policy, longitude).unwrap_or_default();
    let size = row.len() as i32;
    RECORD.set(row);
    size
}

/// Sun, Moon and rising sign, each followed by its neighbour or -1. Always the civil clock of the birth.
/// Venus and Mars follow in fields 6 to 9. The count stays 6: a page kept from an earlier release accepts nothing else.
/// Degrees stay inside: together they would give away the birth time.
#[no_mangle]
pub extern "C" fn private_signs(
    date: i32,
    minute: i32,
    region: i32,
    latitude: f64,
    longitude: f64,
) -> i32 {
    let row = birth(date, minute, region)
        .ok()
        .and_then(|b| western::signs(b, latitude, longitude))
        .map(|s| {
            [Some(s.sun), Some(s.moon), s.rising, s.venus, s.mars]
                .into_iter()
                .flat_map(|x| {
                    let code = |n: Option<u8>| n.map_or(-1., f64::from);
                    [code(x.map(|x| x.sign)), code(x.and_then(|x| x.other))]
                })
                .collect::<Vec<_>>()
        })
        .unwrap_or_default();
    let size = row.len().min(6) as i32;
    RECORD.set(row);
    size
}

#[no_mangle]
pub extern "C" fn private_field(index: i32) -> f64 {
    RECORD.with_borrow(|row| row.get(index as usize).copied().unwrap_or(f64::NAN))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn scalar_conversions_do_not_depend_on_a_prior_calculation() {
        assert_eq!(private_abi(), 2);
        assert_eq!(private_offset_seconds(19000101, 0, 1), 24_406);
        assert_eq!(private_offset_seconds(19700601, 720, 0), 27_000);
        assert_eq!(private_offset_seconds(19440601, -1, 2), 32_400);
        assert_eq!(private_offset_seconds(21001231, 1439, 0), 28_800);
        assert_eq!(private_offset_seconds(21000229, 720, 0), -1);
        assert_eq!(private_offset_seconds(19000101, 720, 3), -1);
        assert_eq!(private_offset_seconds(21010101, 720, 2), -3);
        assert_eq!(private_offset_seconds(19811231, 1410, 0), -4);
        assert_eq!(private_offset_seconds(19450911, 1350, 1), -5);
        assert_eq!(private_offset_seconds(19350914, -1, 2), -6);

        assert_eq!(private_lunar(20230405), 120230215);
        assert_eq!(private_gregorian(20230215, 1), 20230405);
        assert_eq!(private_gregorian(20230215, 0), 20230306);
        assert_eq!(private_lunar(20230229), -1);
        assert_eq!(private_lunar(19841123), -2);
        assert_eq!(private_lunar(18991231), -3);
        assert_eq!(private_gregorian(19841001, 1), -2);
        assert_eq!(private_gregorian(20240101, 1), -1);
        assert_eq!(private_gregorian(20230215, 2), -1);
        assert_eq!(private_gregorian(21010101, 0), -3);
    }

    #[test]
    fn signs_have_six_fields_and_clear_a_failed_request() {
        let fields = || (0..6).map(|i| private_field(i)).collect::<Vec<_>>();
        assert_eq!(private_signs(19920417, 870, 1, 3.14, 101.69), 6);
        assert_eq!(fields()[..2], [0., -1.]);
        assert!(fields()[4] >= 0.);
        assert_eq!(private_signs(19920417, -1, 1, 3.14, 101.69), 6);
        assert_eq!(fields()[4..], [-1., -1.]);
        for (date, minute, region, latitude) in [
            (19920230, 0, 1, 3.14),
            (19920417, 1440, 1, 3.14),
            (19811231, 1410, 0, 1.29),
            (19920417, 870, 1, 51.5),
        ] {
            assert_eq!(private_signs(date, minute, region, latitude, 101.69), 0);
            assert!(private_field(0).is_nan());
        }
    }

    #[test]
    fn rejects_bad_input_and_clears_previous_output() {
        for args in [
            (0, 20240230, 0, 0, 0, 0.),
            (0, 18991231, 0, 0, 0, 0.),
            (0, 21010101, 0, 0, 0, 0.),
            (0, 19811231, 1410, 0, 0, 0.),
            (1, 19450911, 1439, 0, 0, 0.),
            (0, 20240210, 1440, 0, 0, 0.),
            (0, 20240210, 65536, 0, 0, 0.),
            (0, 20240210, -2, 0, 0, 0.),
            (1, 20240210, 30, 0, 0, 103.),
            (0, 20240210, -1, 0, 0, 103.),
            (0, 20240210, 30, 3, 0, 0.),
            (0, 20240210, 30, 0, 3, 0.),
            (2, 20240210, 30, 0, 0, 0.),
            (0, 20240210, 30, 0, 0, f64::NAN),
        ] {
            assert_eq!(private_calculate(0, 20240210, 30, 0, 0, 0.), 32);
            let (m, d, t, r, p, l) = args;
            assert_eq!(private_calculate(m, d, t, r, p, l), 0);
            assert!(private_field(0).is_nan());
        }
    }
}
