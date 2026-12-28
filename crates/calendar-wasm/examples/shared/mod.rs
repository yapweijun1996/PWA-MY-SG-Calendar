//! Numeric chart rows shared by the two isolated example binaries.
use calendar_core::personal::{
    bazi::{self, LateZi, Unavailable},
    ziwei::{self, LeapPolicy},
    Birth,
};

pub const LATE_ZI: [LateZi; 3] = [LateZi::CivilDay, LateZi::NextHourStem, LateZi::NextDay];
pub const LEAP: [LeapPolicy; 3] = [
    LeapPolicy::NextMonth,
    LeapPolicy::SplitAfter15,
    LeapPolicy::KeepMonth,
];

pub fn pillars(chart: bazi::Chart) -> Vec<f64> {
    let mut record = Vec::with_capacity(29);
    for field in [chart.year, chart.month, chart.day, chart.hour] {
        match field {
            Ok(p) => {
                let [start, end] = p
                    .solar_period
                    .map_or([-1.; 2], |bounds| bounds.map(|b| b.term.ut_jd));
                record.extend([
                    0.,
                    p.stem.into(),
                    p.branch.into(),
                    f64::from(p.element as u8),
                    p.ten_god.map_or(-1., |g| f64::from(g as u8)),
                    start,
                    end,
                ]);
            }
            Err(reason) => {
                record.push(match reason {
                    Unavailable::UnknownTime => 1.,
                    Unavailable::UncertainBoundary => 2.,
                    Unavailable::MissingContext => 3.,
                });
                record.extend([-1.; 6]);
            }
        }
    }
    record.push(chart.hour_basis_stem.map_or(-1., f64::from));
    record
}

pub fn placements(birth: Birth, policy: LeapPolicy) -> Vec<f64> {
    let chart = match ziwei::calculate(birth, policy) {
        Ok(chart) => chart,
        Err(error) => {
            return vec![match error {
                ziwei::Error::UnknownHour => 1.,
                ziwei::Error::Lunar(_) => 2.,
                ziwei::Error::LeapYearRollover => 3.,
                ziwei::Error::InvalidMinute => 4.,
            }]
        }
    };
    let lunar = chart.lunar;
    let mut record = Vec::with_capacity(46);
    record.extend([
        f64::from(lunar.year()),
        lunar.month().into(),
        lunar.day().into(),
        f64::from(u8::from(lunar.leap())),
        chart.effective_month.into(),
        chart.hour_branch.into(),
        chart.body.into(),
        f64::from(chart.bureau as u8),
    ]);
    for palace in chart.palaces {
        record.extend([f64::from(palace.stem), f64::from(palace.branch)]);
    }
    record.extend(chart.stars.map(f64::from));
    record
}
