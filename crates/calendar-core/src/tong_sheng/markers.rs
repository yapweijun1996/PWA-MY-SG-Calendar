//! B1: MY research candidates for 嫁娶, not advice. No score or activity verdict.

mod rules;

use super::officers::{rotate, Officer};
use super::pillars::{local_jdn, validated_day, Error, Method, Pillar, SolarCalendar, YearMonth};
use super::DayFacts;
use crate::CivilDate;
use rules::COUNT;
pub use rules::{Exception, Marker, Polarity, Predicate, Rule, METHOD, RULES, VOCABULARY};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum GraphError {
    Duplicate,
    Dangling,
    Cycle,
}

// Compile the closed vocabulary once. A future edit with a bad graph fails the build.
const fn compile<const N: usize>(mut rules: [Rule; N]) -> Result<[Rule; N], GraphError> {
    let mut present = [false; COUNT];
    let mut i = 0;
    while i < N {
        let id = rules[i].id as usize;
        if present[id] {
            return Err(GraphError::Duplicate);
        }
        present[id] = true;
        i += 1;
    }
    let mut done = [false; COUNT];
    i = 0;
    while i < N {
        let mut j = i;
        while j < N {
            if let Some(parent) = rules[j].predicate.dependency() {
                if !present[parent as usize] {
                    return Err(GraphError::Dangling);
                }
                if !done[parent as usize] {
                    j += 1;
                    continue;
                }
            }
            break;
        }
        if j == N {
            return Err(GraphError::Cycle);
        }
        rules.swap(i, j);
        done[rules[i].id as usize] = true;
        i += 1;
    }
    Ok(rules)
}

const PLAN: [Rule; COUNT] = match compile(RULES) {
    Ok(plan) => plan,
    Err(_) => panic!("invalid marker dependencies"),
};

/// The expected value is retained even on a miss. Pairs are (stem, branch), zero-based.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Target {
    Stem(u8),
    Branch(u8),
    Pair(u8, u8),
    Either([(u8, u8); 2]),
    Officer(Officer),
    Trine,
    EightSpecial,
    NonGeneral {
        yan: u8,
        earth: u8,
    },
    /// A direction in this convention, not a day stem or a missing input.
    NoDailyStem,
}

impl Target {
    fn matches(self, day: DayFacts, officer: Result<Officer, Error>) -> bool {
        let pair = (day.stem, day.branch);
        match self {
            Self::Stem(stem) => day.stem == stem,
            Self::Branch(branch) => day.branch == branch,
            Self::Pair(stem, branch) => pair == (stem, branch),
            Self::Either(days) => days.contains(&pair),
            Self::Officer(expected) => officer == Ok(expected),
            Self::Trine => matches!(officer, Ok(Officer::Ding | Officer::Cheng)),
            Self::EightSpecial => matches!(pair, (3, 7) | (5, 7) | (6, 8) | (0, 2) | (9, 1)),
            Self::NonGeneral { yan, earth } => {
                // Branches strictly after Yan and before its opposite; stems on
                // the other half of the compass. Earth stems use seasonal lodging.
                let branch = (day.branch + 12 - yan) % 12;
                let stem = match day.stem {
                    4 | 5 => day.stem == earth,
                    _ => {
                        // Branch immediately preceding each non-earth stem.
                        let slot = [2, 3, 5, 6, 0, 0, 8, 9, 11, 0][usize::from(day.stem)];
                        (slot + 12 - yan) % 12 >= 6
                    }
                };
                stem && (1..=5).contains(&branch)
            }
            Self::NoDailyStem => false,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Outcome {
    Matched,
    NotMatched,
    Suppressed(Exception),
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Trace {
    pub target: Target,
    pub outcome: Outcome,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Unavailable {
    Solar(Error),
    Withdrawn(Marker),
}

#[derive(Debug, PartialEq)]
pub struct Report {
    pub date: CivilDate,
    pub day: DayFacts,
    pub method: Method,
    pub month: Result<Pillar, Error>,
    pub officer: Result<Officer, Error>,
    traces: [Option<Result<Trace, Unavailable>>; COUNT],
}

impl Report {
    /// Read by stable ID, never by evaluation order. Only a complete plan can return a report.
    pub fn trace(&self, id: Marker) -> Result<Trace, Unavailable> {
        self.traces[id as usize].expect("dependency must precede its consumer")
    }

    fn target(&self, predicate: Predicate) -> Result<Target, Unavailable> {
        use Predicate::*;
        let branch = match (predicate, &self.month) {
            (CivilDay(target), _) => return Ok(target),
            (_, Ok(month)) => month.branch,
            (_, Err(error)) => return Err(Unavailable::Solar(*error)),
        };
        let m = (branch + 10) % 12; // Yin = 0
        let season = usize::from(m / 3);
        let parent = |id| self.trace(id).map(|trace| trace.target);
        Ok(match predicate {
            CivilDay(_) => unreachable!(),
            Officer(value) => Target::Officer(value),
            Trine => Target::Trine,
            Reverse { from_yin, step } => Target::Branch((from_yin + 12 - m * step % 12) % 12),
            Seasonal(days) => {
                let (stem, branch) = days[season];
                Target::Pair(stem, branch)
            }
            HeavenlyVirtue => match m % 3 {
                0 => Target::Stem([3, 7, 9, 1][season]),
                1 => Target::NoDailyStem,
                _ => Target::Stem([8, 0, 2, 6][season]),
            },
            MonthlyVirtue => Target::Stem([2, 0, 8, 6][usize::from(m % 4)]),
            StemPartner(id) => match parent(id)? {
                Target::Stem(stem) => Target::Stem((stem + 5) % 10),
                Target::NoDailyStem => Target::NoDailyStem,
                _ => unreachable!("stem dependency"),
            },
            Wish(id) | Opposite(id) | NonGeneral(id) => {
                let Target::Branch(anchor) = parent(id)? else {
                    unreachable!("branch dependency")
                };
                match predicate {
                    // XJ-05 editorial correction, not the preceding variant.
                    Wish(_) => Target::Pair(if m == 0 { 1 } else { (m + 9) % 10 }, anchor),
                    Opposite(_) => Target::Branch((anchor + 6) % 12),
                    _ => Target::NonGeneral {
                        yan: anchor,
                        earth: if matches!(season, 1 | 2) { 4 } else { 5 },
                    },
                }
            }
            Punishment => {
                Target::Branch([3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11][usize::from(branch)])
            }
            SeasonalWaste => Target::Either(
                [
                    [(6, 8), (7, 9)],
                    [(8, 0), (9, 11)],
                    [(0, 2), (1, 3)],
                    [(2, 6), (3, 5)],
                ][season],
            ),
            Tomb if m % 3 == 2 => Target::Pair(4, 4),
            Tomb => {
                let (stem, branch) = [(1, 7), (2, 10), (7, 1), (8, 4)][season];
                Target::Pair(stem, branch)
            }
            Departure => Target::Branch((2 + 3 * (m % 4) + m / 4) % 12),
        })
    }

    fn evaluate(&self, rule: &Rule) -> Result<Trace, Unavailable> {
        let target = self.target(rule.predicate)?;
        let outcome = if !target.matches(self.day, self.officer) {
            Outcome::NotMatched
        } else {
            match rule.exception {
                Some(Exception::WeiMonthWuWu)
                    if self.month.is_ok_and(|p| p.branch == 7)
                        && (self.day.stem, self.day.branch) == (4, 6) =>
                {
                    Outcome::Suppressed(Exception::WeiMonthWuWu)
                }
                _ => Outcome::Matched,
            }
        };
        Ok(Trace { target, outcome })
    }
}

/// A withdrawal blocks its downstream targets, not unrelated markers or day facts.
#[derive(Default)]
pub struct MarkerEngine {
    withdrawn: [bool; COUNT],
}

impl MarkerEngine {
    pub fn withdraw(&mut self, id: Marker) {
        self.withdrawn[id as usize] = true;
    }

    pub fn on_date(&self, calendar: &SolarCalendar, date: CivilDate) -> Result<Report, Error> {
        self.resolve(date, calendar.on_date(date)?, &PLAN)
    }

    pub fn at_ut(&self, calendar: &SolarCalendar, ut_jd: f64) -> Result<Report, Error> {
        let pillars = calendar.at_ut(ut_jd)?;
        self.resolve(CivilDate::from_jdn(local_jdn(ut_jd)), pillars, &PLAN)
    }

    fn resolve(
        &self,
        date: CivilDate,
        pillars: YearMonth,
        plan: &[Rule; COUNT],
    ) -> Result<Report, Error> {
        let day = validated_day(date)?;
        let mut report = Report {
            date,
            day,
            method: pillars.method,
            month: pillars.month,
            officer: pillars.month.map(|month| rotate(day.branch, month.branch)),
            traces: [None; COUNT],
        };
        for rule in plan {
            let index = rule.id as usize;
            report.traces[index] = Some(if self.withdrawn[index] {
                Err(Unavailable::Withdrawn(rule.id))
            } else {
                report.evaluate(rule)
            });
        }
        Ok(report)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use Marker::*;

    #[test]
    fn invalid_graphs_cannot_be_scheduled() {
        let mut a = RULES[YueYan as usize];
        let b = RULES[YanDui as usize];
        assert_eq!(compile([a, a]), Err(GraphError::Duplicate));
        assert_eq!(compile([b]), Err(GraphError::Dangling));
        a.predicate = Predicate::Opposite(YanDui);
        assert_eq!(compile([a, b]), Err(GraphError::Cycle));
    }

    #[test]
    fn declaration_order_does_not_resolve_coincidences_or_exceptions() {
        let mut reversed = RULES;
        reversed.reverse();
        let other = compile(reversed).unwrap();
        let calendar = SolarCalendar::build().unwrap();
        let engine = MarkerEngine::default();
        for text in ["2026-02-18", "2026-03-02", "2028-08-01"] {
            let date = CivilDate::parse(text).unwrap();
            let pillars = calendar.on_date(date).unwrap();
            assert_eq!(
                engine.resolve(date, pillars, &other),
                engine.on_date(&calendar, date)
            );
        }
    }

    #[test]
    fn missing_month_keeps_independent_day_conditions() {
        let report = MarkerEngine::default()
            .resolve(
                CivilDate::parse("2026-02-15").unwrap(),
                YearMonth {
                    method: Method::JieDateV1,
                    year: Err(Error::MissingContext),
                    month: Err(Error::MissingContext),
                },
                &PLAN,
            )
            .unwrap();
        assert_eq!(report.trace(BaZhuan).unwrap().outcome, Outcome::Matched);
        assert_eq!(report.trace(HaiRi).unwrap().outcome, Outcome::NotMatched);
        for id in [YuePo, YueYan, YanDui, BuJiang, TianDeHe] {
            assert_eq!(
                report.trace(id),
                Err(Unavailable::Solar(Error::MissingContext))
            );
        }
    }
}
