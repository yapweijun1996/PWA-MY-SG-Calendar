//! B1/B2 comparisons. The civil clock is the default. Solar correction is explicit.
//! See docs/PERSONAL-CHARTS-RESEARCH.md. No school or reading is endorsed.

use super::{Birth, Element};
use crate::tong_sheng::{
    cycle_day,
    hours::{at_local_minute, ZiHalf},
    pillars::{self, Boundary, SolarCalendar},
};

pub mod solar;

pub const METHOD: &str = "bazi-jie-instant-research/v1";

/// At 23:00–23:59 the displayed day and the basis for the hour stem can differ.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LateZi {
    /// Keep the current civil date for both.
    CivilDay,
    /// Keep the displayed day but use the next day for the hour stem.
    NextHourStem,
    /// Advance both to the next day.
    NextDay,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Unavailable {
    UnknownTime,
    UncertainBoundary,
    MissingContext,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TenGod {
    Peer,
    RobWealth,
    EatingGod,
    HurtingOfficer,
    IndirectWealth,
    DirectWealth,
    SevenKillings,
    DirectOfficer,
    IndirectResource,
    DirectResource,
}

/// Visible stems only. The five pairs progress in generation order from Wood.
pub fn ten_god(day_stem: u8, other_stem: u8) -> Option<TenGod> {
    if day_stem >= 10 || other_stem >= 10 {
        return None;
    }
    use TenGod::*;
    let direction = (other_stem / 2 + 5 - day_stem / 2) % 5;
    let opposite = (day_stem ^ other_stem) & 1;
    let pairs = [
        [Peer, RobWealth],
        [EatingGod, HurtingOfficer],
        [IndirectWealth, DirectWealth],
        [SevenKillings, DirectOfficer],
        [IndirectResource, DirectResource],
    ];
    Some(pairs[direction as usize][opposite as usize])
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Pillar {
    pub stem: u8,
    pub branch: u8,
    /// Element of the visible stem. No hidden stems or weighting.
    pub element: Element,
    /// Absent for the day master itself or when that master is unresolved.
    pub ten_god: Option<TenGod>,
    /// Bounding UT events for a stable solar year or month only.
    pub solar_period: Option<[Boundary; 2]>,
}

impl Pillar {
    fn new(stem: u8, branch: u8, master: Option<u8>) -> Self {
        Self {
            stem,
            branch,
            element: Element::from_stem(stem),
            ten_god: master.and_then(|day| ten_god(day, stem)),
            solar_period: None,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Chart {
    pub policy: LateZi,
    pub year: Result<Pillar, Unavailable>,
    pub month: Result<Pillar, Unavailable>,
    pub day: Result<Pillar, Unavailable>,
    pub hour: Result<Pillar, Unavailable>,
    pub hour_basis_stem: Result<u8, Unavailable>,
}

fn solar_pillar(
    result: Result<pillars::Pillar, pillars::Error>,
    end: f64,
    master: Option<u8>,
) -> Result<Pillar, Unavailable> {
    let p = result.map_err(|e| match e {
        pillars::Error::UncertainBoundary => Unavailable::UncertainBoundary,
        _ => Unavailable::MissingContext,
    })?;
    // The start was resolved by the shared solver. The whole half-open input
    // must stay inside the same stable period, even if it starts well before a jie.
    if end > p.end.earliest {
        return Err(Unavailable::UncertainBoundary);
    }
    Ok(Pillar {
        solar_period: Some([p.start, p.end]),
        ..Pillar::new(p.stem, p.branch, master)
    })
}

pub fn calculate(birth: Birth, policy: LateZi) -> Chart {
    chart(birth, policy, clock(birth.date(), birth.minute(), policy))
}

struct Clock {
    day: Result<Pillar, Unavailable>,
    hour_branch: Result<u8, Unavailable>,
    hour_basis_stem: Result<u8, Unavailable>,
}

fn clock(date: crate::CivilDate, minute: Option<u16>, policy: LateZi) -> Clock {
    let interval = minute
        .ok_or(Unavailable::UnknownTime)
        .and_then(|m| at_local_minute(m).map_err(|_| Unavailable::MissingContext));
    let late = interval.is_ok_and(|h| h.zi_half == Some(ZiHalf::Late));
    let civil = cycle_day(date);
    let next = || cycle_day(date.add_days(1));
    let displayed = match (policy, late) {
        (LateZi::NextDay, true) => Ok(next()),
        (LateZi::NextDay, false) if interval.is_err() => Err(Unavailable::UnknownTime),
        _ => Ok(civil),
    };
    let day = displayed.map(|d| Pillar::new(d.stem, d.branch, None));
    let hour_basis_stem = interval.map(|_| {
        let basis = if late && policy != LateZi::CivilDay {
            next()
        } else {
            civil
        };
        basis.stem
    });
    Clock {
        day,
        hour_branch: interval.map(|h| h.branch),
        hour_basis_stem,
    }
}

fn chart(birth: Birth, policy: LateZi, clock: Clock) -> Chart {
    let day = clock.day;
    let master = day.ok().map(|d| d.stem);
    let hour_basis_stem = clock.hour_branch.and(clock.hour_basis_stem);
    let hour = clock.hour_branch.and_then(|branch| {
        let stem = (2 * (hour_basis_stem? % 5) + branch) % 10;
        Ok(Pillar::new(stem, branch, master))
    });

    // Allow one second on each side for UTC versus UT1, in addition to
    // the solar model's screening margin. Civil hour and day are unaffected.
    let (start, end) = birth.ut_interval();
    let second = 1.0 / 86_400.0;
    let solar = SolarCalendar::research_at_ut(birth.date().year, start - second);
    Chart {
        policy,
        year: solar_pillar(solar.and_then(|s| s.year), end + second, master),
        month: solar_pillar(solar.and_then(|s| s.month), end + second, master),
        day,
        hour,
        hour_basis_stem,
    }
}
