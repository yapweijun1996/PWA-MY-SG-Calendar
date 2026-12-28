//! Optional apparent solar clock. Method and assumptions: docs/PRIVATE-CLOCK.md.
use super::{chart, clock, Birth, Chart, Clock, LateZi, Unavailable};
use crate::CivilDate;
use std::f64::consts::TAU;

pub const METHOD: &str = "noaa-fractional-year-local/v1";
// Research screen, not an accuracy certification. Include the full input minute.
const MARGIN: f64 = 2.0;

pub struct SolarChart {
    pub chart: Chart,
    pub minute: u16,
    pub day_shift: i8,
    pub correction: f64,
}

// NOAA Global Monitoring Division, General Solar Position Calculations, p. 1.
fn equation_of_time(date: CivilDate, minute: u16) -> f64 {
    let jan1 = |year| CivilDate::new(year, 1, 1).unwrap().to_jdn();
    let start = jan1(date.year);
    let days = (jan1(date.year + 1) - start) as f64;
    let elapsed = (date.to_jdn() - start) as f64 + (f64::from(minute) - 720.) / 1440.;
    let gamma = TAU * elapsed / days;
    let (s, c) = gamma.sin_cos();
    let (s2, c2) = (2. * gamma).sin_cos();
    229.18 * (0.000075 + 0.001868 * c - 0.032077 * s - 0.014615 * c2 - 0.040849 * s2)
}

fn invariant<T: PartialEq>(
    a: Result<T, Unavailable>,
    b: Result<T, Unavailable>,
) -> Result<T, Unavailable> {
    if a == b {
        a
    } else {
        Err(Unavailable::UncertainBoundary)
    }
}

/// Requires a known local minute and longitude in the project's eastern range.
/// Only day and hour labels move. Year and month use the original UT interval.
pub fn calculate(birth: Birth, policy: LateZi, longitude: f64) -> Option<SolarChart> {
    if !(99.0..=120.0).contains(&longitude) {
        return None;
    }
    let minute = birth.minute()?;
    let correction = equation_of_time(birth.date(), minute) + 4. * longitude
        - f64::from(birth.offset_seconds()) / 60.;
    let adjusted = f64::from(minute) + correction;
    let at = |m: i32| {
        let date = birth.date().add_days(i64::from(m.div_euclid(1440)));
        clock(date, Some(m.rem_euclid(1440) as u16), policy)
    };
    // The five-minute window cannot cross two distinct branch/day boundaries.
    let early = at((adjusted - MARGIN).floor() as i32);
    let late = at((adjusted + 1. + MARGIN).ceil() as i32 - 1);
    let stable = Clock {
        day: invariant(early.day, late.day),
        hour_branch: invariant(early.hour_branch, late.hour_branch),
        hour_basis_stem: invariant(early.hour_basis_stem, late.hour_basis_stem),
    };
    let nominal = adjusted.floor() as i32;
    Some(SolarChart {
        chart: chart(birth, policy, stable),
        minute: nominal.rem_euclid(1440) as u16,
        day_shift: nominal.div_euclid(1440) as i8,
        correction,
    })
}

#[cfg(test)]
mod tests {
    use super::super::{calculate as civil, LateZi::*};
    use super::*;
    use crate::personal::Region;
    use Unavailable::UncertainBoundary;

    fn sample(day: &str, minute: u16) -> Birth {
        Birth::new(
            CivilDate::parse(day).unwrap(),
            Some(minute),
            Region::Singapore,
        )
        .unwrap()
    }

    #[test]
    fn noaa_cardinal_angles_and_longitude_units() {
        // Gamma at zero, pi/4 and pi tests both sine and cosine harmonics.
        let first = sample("2024-01-01", 720);
        let half = sample("2024-07-02", 720);
        let at = |birth, lon| calculate(birth, CivilDay, lon).unwrap().correction;
        assert!((at(first, 120.) + 2.90416896).abs() < 1e-9);
        assert!((at(sample("2024-02-16", 360), 120.) + 14.24009672238).abs() < 1e-9);
        assert!((at(half, 120.) + 3.76038544).abs() < 1e-9);
        assert!((at(half, 120.) - at(half, 99.) - 84.).abs() < 1e-9);
        for lon in [98.99, 120.01, f64::NAN, f64::INFINITY] {
            assert!(calculate(first, CivilDay, lon).is_none());
        }
        let unknown = Birth::new(first.date(), None, Region::Singapore).unwrap();
        assert!(calculate(unknown, CivilDay, 103.8).is_none());
    }

    #[test]
    fn city_examples_follow_apparent_time_rather_than_longitude_alone() {
        // Rounded examples in PERSONAL-CHARTS-RESEARCH section 1.
        let date = CivilDate::new(2024, 2, 10).unwrap();
        for (region, longitude, expected) in [
            (Region::Singapore, 103.85, 486),
            (Region::PeninsularMalaysia, 101.69, 478),
            (Region::EastMalaysia, 116.07, 535),
        ] {
            let birth = Birth::new(date, Some(565), region).unwrap();
            let solar = calculate(birth, CivilDay, longitude).unwrap();
            assert_eq!((565. + solar.correction).round() as u16, expected);
            assert_eq!(solar.chart.hour.unwrap().branch, 4);
        }
    }

    #[test]
    fn apparent_day_rollover_does_not_move_the_term_instant() {
        for (d, minute, longitude, shift) in [
            ("1900-01-01", 0, 99., -1),
            ("1982-01-01", 0, 103.8, -1),
            ("2024-02-10", 30, 103.8, -1),
            ("2024-11-03", 1439, 120., 1),
        ] {
            let birth = sample(d, minute);
            let baseline = civil(birth, CivilDay);
            let solar = calculate(birth, CivilDay, longitude).unwrap();
            assert_eq!(solar.day_shift, shift);
            assert_eq!(
                solar.chart.day.unwrap().stem,
                (i16::from(baseline.day.unwrap().stem) + i16::from(shift)).rem_euclid(10) as u8
            );
            let identity = |p: super::super::Pillar| (p.stem, p.branch, p.solar_period);
            assert_eq!(baseline.year.map(identity), solar.chart.year.map(identity));
            assert_eq!(
                baseline.month.map(identity),
                solar.chart.month.map(identity)
            );
        }
        let at_term = calculate(sample("2024-02-04", 987), CivilDay, 103.8).unwrap();
        assert_eq!(at_term.chart.year, Err(UncertainBoundary));
        assert_eq!(at_term.chart.month, Err(UncertainBoundary));
    }

    #[test]
    fn historical_clock_uses_the_full_offset_including_seconds() {
        let at = |day| {
            calculate(sample(day, 720), CivilDay, 120.)
                .unwrap()
                .correction
        };
        // The first noon of any year has gamma zero.
        assert!((at("1900-01-01") - (480. - 24_925. / 60. - 2.90416896)).abs() < 1e-9);
        assert!((at("1944-01-01") - (-60. - 2.90416896)).abs() < 1e-9);
        assert!((at("1970-01-01") - (30. - 2.90416896)).abs() < 1e-9);
    }

    #[test]
    fn only_fields_that_change_across_a_boundary_are_withheld() {
        let at = |minute, policy| {
            calculate(sample("2024-01-01", minute), policy, 120.)
                .unwrap()
                .chart
        };
        let midnight = at(3, CivilDay);
        assert_eq!(midnight.day, Err(UncertainBoundary));
        assert_eq!(midnight.hour, Err(UncertainBoundary));
        assert!(midnight.month.unwrap().ten_god.is_none());
        let mixed = at(3, NextHourStem);
        assert_eq!(mixed.day, Err(UncertainBoundary));
        assert!(mixed.hour.unwrap().ten_god.is_none());
        let stable = at(3, NextDay);
        assert!(stable.day.is_ok() && stable.hour.is_ok());
        let one = at(63, CivilDay);
        assert!(one.day.is_ok());
        assert_eq!(one.hour, Err(UncertainBoundary));
        assert_eq!(one.hour_basis_stem, Err(UncertainBoundary));
        assert_eq!(at(59, CivilDay).hour.unwrap().branch, 0);
        assert_eq!(at(67, CivilDay).hour.unwrap().branch, 1);
        assert_eq!(at(1383, NextDay).day, Err(UncertainBoundary));
        assert!(at(1383, CivilDay).day.is_ok());
    }
}
