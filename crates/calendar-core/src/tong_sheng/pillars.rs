//! A2 research: Li Chun years and twelve jie months, not lunar months.
//! Public queries stay limited to the fixed +08:00 2026–2028 pilot.

use super::{day_facts, DayFacts, FactError};
use crate::astro::{solar_terms_context, SolarTerm, SUN_ERROR_MIN};
use crate::CivilDate;

pub const FIRST_YEAR: i32 = 2026;
pub const LAST_YEAR: i32 = 2028;
const LI_CHUN: u16 = 315;
const LOCAL_SHIFT: f64 = 0.5 + 8.0 / 24.0;

/// Five Tigers for a zero-based stem and offset from Yin (0..12).
pub(crate) fn tiger_stem(year_stem: u8, offset: u8) -> u8 {
    (2 * year_stem + 2 + offset) % 10
}

/// Shared +08:00 midnight projection for terms and validated pilot instants.
pub(super) fn local_jdn(ut: f64) -> i64 {
    (ut + LOCAL_SHIFT).floor() as i64
}

/// Check the pilot window before projecting a UT Julian day to a civil date.
pub(super) fn validate_ut(ut: f64) -> Result<(), Error> {
    if !ut.is_finite() {
        return Err(Error::InvalidInstant);
    }
    let jan1 = |year| CivilDate::new(year, 1, 1).unwrap().to_jdn() as f64 - LOCAL_SHIFT;
    if !(jan1(FIRST_YEAR)..jan1(LAST_YEAR + 1)).contains(&ut) {
        return Err(Error::OutsideRange);
    }
    Ok(())
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Method {
    JieDateV1,
    JieInstantV1,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    InvalidDate,
    InvalidInstant,
    OutsideRange,
    MissingContext,
    UncertainBoundary,
}

/// Possible effective transition times in UT Julian days, not a precision guarantee.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Boundary {
    pub term: SolarTerm,
    pub earliest: f64,
    pub latest: f64,
}

impl Boundary {
    fn new(term: SolarTerm, method: Method) -> Self {
        let project = |ut: f64| match method {
            Method::JieDateV1 => local_jdn(ut) as f64 - LOCAL_SHIFT,
            Method::JieInstantV1 => ut,
        };
        let margin = SUN_ERROR_MIN / 1440.0;
        Self {
            term,
            earliest: project(term.ut_jd - margin),
            latest: project(term.ut_jd + margin),
        }
    }
}

/// The pillar is stable on [start.latest, end.earliest). Indices start at 甲 and 子.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Pillar {
    pub stem: u8,
    pub branch: u8,
    pub start: Boundary,
    pub end: Boundary,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct YearMonth {
    pub method: Method,
    pub year: Result<Pillar, Error>,
    /// The branch is the month builder for this solar convention only.
    pub month: Result<Pillar, Error>,
}

/// Common inputs for independent daily rotations. Never mix a day and a month
/// obtained from different queries, especially on the local date of a jie.
pub(super) struct DayMonth {
    pub date: CivilDate,
    pub day: DayFacts,
    pub method: Method,
    pub month: Pillar,
}

pub(super) fn validated_day(date: CivilDate) -> Result<DayFacts, Error> {
    day_facts(date).map_err(|error| match error {
        FactError::InvalidDate => Error::InvalidDate,
        FactError::OutsideRange => Error::OutsideRange,
    })
}

impl DayMonth {
    fn new(date: CivilDate, pillars: YearMonth) -> Result<Self, Error> {
        let month = pillars.month?;
        let day = validated_day(date)?;
        Ok(Self {
            date,
            day,
            method: pillars.method,
            month,
        })
    }
}

/// Build once and reuse. Adjacent years supply bounding terms, not extra coverage.
pub struct SolarCalendar {
    jie: Vec<SolarTerm>,
}

impl SolarCalendar {
    pub fn build() -> Result<Self, Error> {
        Self::with_context(FIRST_YEAR - 1, LAST_YEAR + 1)
    }

    fn with_context(first: i32, last: i32) -> Result<Self, Error> {
        let mut jie = Vec::new();
        for year in first..=last {
            let terms = solar_terms_context(year).ok_or(Error::MissingContext)?;
            let mut count = 0;
            for term in terms.into_iter().filter(|t| t.longitude % 30 == 15) {
                if term.longitude != (285 + count * 30) % 360 || term.date.year != year {
                    return Err(Error::MissingContext);
                }
                jie.push(term);
                count += 1;
            }
            if count != 12 {
                return Err(Error::MissingContext);
            }
        }
        Ok(Self { jie })
    }

    /// Change on the local date of each jie, not at a sampled time of day.
    pub fn on_date(&self, date: CivilDate) -> Result<YearMonth, Error> {
        let valid = CivilDate::new(date.year, date.month, date.day).ok_or(Error::InvalidDate)?;
        self.resolve(valid.to_jdn() as f64 - LOCAL_SHIFT, Method::JieDateV1)
    }

    /// Query a UT Julian day, not TT/JDE, a civil JDN or a device-local timestamp.
    pub fn at_ut(&self, ut_jd: f64) -> Result<YearMonth, Error> {
        self.resolve(ut_jd, Method::JieInstantV1)
    }

    pub(super) fn day_month_on_date(&self, date: CivilDate) -> Result<DayMonth, Error> {
        DayMonth::new(date, self.on_date(date)?)
    }

    pub(super) fn day_month_at_ut(&self, ut_jd: f64) -> Result<DayMonth, Error> {
        let pillars = self.at_ut(ut_jd)?;
        DayMonth::new(CivilDate::from_jdn(local_jdn(ut_jd)), pillars)
    }

    fn resolve(&self, ut: f64, method: Method) -> Result<YearMonth, Error> {
        validate_ut(ut)?;
        Ok(self.resolve_terms(ut, method))
    }

    /// Build a separate instant-only context for a validated research year.
    /// No calendar with extended coverage escapes through the public pilot API.
    #[cfg(feature = "personal-research")]
    pub(crate) fn research_at_ut(year: i32, ut: f64) -> Result<YearMonth, Error> {
        if !ut.is_finite() {
            return Err(Error::InvalidInstant);
        }
        if !(crate::astro::FIRST_YEAR..=crate::astro::LAST_YEAR).contains(&year) {
            return Err(Error::OutsideRange);
        }
        Ok(Self::with_context(year - 1, year + 1)?.resolve_terms(ut, Method::JieInstantV1))
    }

    fn resolve_terms(&self, ut: f64, method: Method) -> YearMonth {
        let year = self.period(ut, method, true).map(|(start, end)| {
            // 1984 Li Chun starts a Jia Zi year.
            let index = (start.term.date.year - 1984).rem_euclid(60) as u8;
            Pillar {
                stem: index % 10,
                branch: index % 12,
                start,
                end,
            }
        });
        let month = year.and_then(|y| {
            let (start, end) = self.period(ut, method, false)?;
            // Yin at 315 degrees, then one branch per 30 degrees. Five Tigers:
            // Jia/Ji years start with Bing Yin; each stem step adds two.
            let offset = (((start.term.longitude + 360 - LI_CHUN) % 360) / 30) as u8;
            Ok(Pillar {
                stem: tiger_stem(y.stem, offset),
                branch: (2 + offset) % 12,
                start,
                end,
            })
        });
        YearMonth {
            method,
            year,
            month,
        }
    }

    fn period(&self, ut: f64, method: Method, annual: bool) -> Result<(Boundary, Boundary), Error> {
        let mut previous = None;
        for &term in &self.jie {
            if annual && term.longitude != LI_CHUN {
                continue;
            }
            let boundary = Boundary::new(term, method);
            if ut < boundary.earliest {
                return Ok((previous.ok_or(Error::MissingContext)?, boundary));
            }
            if ut < boundary.latest {
                return Err(Error::UncertainBoundary);
            }
            previous = Some(boundary);
        }
        Err(Error::MissingContext)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn missing_prior_year_does_not_fall_back_to_january() {
        let mut calendar = SolarCalendar::build().unwrap();
        calendar.jie.retain(|t| t.date.year >= FIRST_YEAR);
        let facts = calendar
            .on_date(CivilDate::new(2026, 1, 20).unwrap())
            .unwrap();
        assert_eq!(facts.year, Err(Error::MissingContext));
        assert_eq!(facts.month, Err(Error::MissingContext));
        assert_eq!(
            calendar.officer_on_date(CivilDate::new(2026, 1, 20).unwrap()),
            Err(Error::MissingContext)
        );
        assert_eq!(
            calendar.deity_on_date(CivilDate::new(2026, 1, 20).unwrap()),
            Err(Error::MissingContext)
        );
    }

    #[test]
    fn synthetic_near_midnight_jie_affects_one_date_only() {
        let mut calendar = SolarCalendar::build().unwrap();
        let day = CivilDate::new(2026, 3, 5).unwrap();
        let term = calendar
            .jie
            .iter_mut()
            .find(|t| t.date.year == 2026 && t.longitude == 345)
            .unwrap();
        term.date = day;
        term.ut_jd = day.to_jdn() as f64 - LOCAL_SHIFT + 2.0 / 1440.0;
        term.uncertain = true;
        let on = |delta| {
            calendar
                .on_date(CivilDate::from_jdn(day.to_jdn() + delta))
                .unwrap()
        };
        // 00:02 ± 20 minutes can mean March 4 or 5. March 4 alone is ambiguous:
        // by March 5 both possible civil-day transitions have taken effect.
        assert_eq!(on(-2).month.unwrap().branch, 2);
        assert_eq!(on(0).year, on(-1).year);
        assert_eq!(on(-1).month, Err(Error::UncertainBoundary));
        assert_eq!(
            calendar.officer_on_date(CivilDate::from_jdn(day.to_jdn() - 1)),
            Err(Error::UncertainBoundary)
        );
        assert_eq!(
            calendar.deity_on_date(day.add_days(-1)),
            Err(Error::UncertainBoundary)
        );
        assert_eq!(on(0).month.unwrap().branch, 3);
    }
}
