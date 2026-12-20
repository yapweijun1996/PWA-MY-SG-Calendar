//! B2 research: MY solar-month tables, not annual overlays or publishable advice.
//! XJ-11 candidates -> XJ-10 grade and exceptions -> simultaneous linked omissions.

mod candidates;
mod exceptions;
mod grade;

use super::markers::{Marker, MarkerEngine, Report, Unavailable};
use super::officers::Officer;
use super::pillars::{Error as SolarError, SolarCalendar};
use crate::CivilDate;
pub use candidates::{Candidates, Extra, Signs};
pub use exceptions::{Blanket, Deletion, Exceptions, Relief, Restriction};
pub use grade::{Comparison, Grade, Policy};
use Activity::*;

pub const METHOD: &str = "MY-XJ-MARRIAGE-MONTH/v1";

/// In order: 嫁娶, 結婚姻, 納采問名, 冠帶, 進人口, 般移, 安牀.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Activity {
    Wedding,
    Alliance,
    Betrothal,
    Capping,
    Admission,
    Moving,
    Bed,
}

pub const ACTIVITIES: [Activity; 7] = [
    Wedding, Alliance, Betrothal, Capping, Admission, Moving, Bed,
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    Solar(SolarError),
    Withdrawn(Marker),
    ConflictingBlankets,
}

impl From<Unavailable> for Error {
    fn from(reason: Unavailable) -> Self {
        match reason {
            Unavailable::Solar(e) => Self::Solar(e),
            Unavailable::Withdrawn(id) => Self::Withdrawn(id),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Decision {
    Favour,
    Avoid,
    NotListed,
    /// The whole-scope restriction is not seven separate activity prohibitions.
    Blanket,
    /// A remaining overlap has no documented tie-break. Never a neutral result.
    Conflict,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Reason {
    NoMatch,
    OneSided,
    Grade,
    Balanced,
    Persistent,
    Lifted,
    Grace,
    Deleted(Deletion),
    Blanket(Blanket),
    Conflict,
    Linked(Activity),
    Omitted(Omission),
}

/// Additional XJ-10 omission clauses for activities outside the wedding group.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Omission {
    OfferingBan,
    OpenDay,
    Repetition,
    FourTaboos,
    Market,
    Contracts,
    Receipts,
    Exhumation,
    Burial,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Ruling {
    pub decision: Decision,
    pub reason: Reason,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Trace {
    pub candidates: Candidates,
    pub lifted: Signs,
    pub retained: Signs,
    pub base: Ruling,
    pub result: Ruling,
}

#[derive(Debug, PartialEq)]
pub struct Assessment {
    pub facts: Report,
    pub hits: Signs,
    pub comparison: Comparison,
    pub exceptions: Exceptions,
    traces: [Trace; ACTIVITIES.len()],
}

impl Assessment {
    pub fn trace(&self, activity: Activity) -> &Trace {
        &self.traces[activity as usize]
    }
}

fn decide(positive: bool, negative: bool, policy: Policy) -> Ruling {
    use Decision::*;
    let (decision, reason) = match (positive, negative, policy) {
        (_, _, Policy::Blanket) => unreachable!("blankets resolved before activity conflicts"),
        (false, false, _) => (NotListed, Reason::NoMatch),
        (true, false, _) => (Favour, Reason::OneSided),
        (false, true, _) => (Avoid, Reason::OneSided),
        (true, true, Policy::PreferFavour) => (Favour, Reason::Grade),
        (true, true, Policy::PreferAvoid) => (Avoid, Reason::Grade),
        (true, true, Policy::Balance) => (NotListed, Reason::Balanced),
        (true, true, Policy::NoGrade) => (Conflict, Reason::Conflict),
    };
    Ruling { decision, reason }
}

fn base(
    activity: Activity,
    raw: Candidates,
    month: u8,
    comparison: Comparison,
    exceptions: Exceptions,
) -> Trace {
    let retained = exceptions.retained(activity, month, raw.adverse);
    let deletion = exceptions.deletion.filter(|kind| match kind {
        Deletion::YangCuo => matches!(activity, Alliance | Betrothal),
        _ => true,
    });
    arbitrate(
        raw,
        comparison,
        exceptions,
        retained,
        deletion,
        matches!(activity, Admission | Bed),
        None,
    )
}

/// Shared final precedence. Callers select the activity-specific exceptions first.
pub(super) fn arbitrate(
    raw: Candidates,
    comparison: Comparison,
    exceptions: Exceptions,
    retained: Signs,
    deletion: Option<Deletion>,
    grace_applies: bool,
    withheld: Option<Omission>,
) -> Trace {
    let lifted = raw.adverse.intersection(exceptions.lifted);
    let adverse = raw.adverse.without(lifted);
    let positive = !raw.favourable.is_empty() && deletion.is_none() && withheld.is_none();
    let without_taboo = if positive {
        Decision::Favour
    } else {
        Decision::NotListed
    };
    let policy = comparison.policy;
    let base = if let Some(blanket) = exceptions.blanket {
        let decision = match blanket {
            Blanket::AllAvoid(_) => Decision::Blanket,
            Blanket::NoTaboos(_) => without_taboo,
        };
        Ruling {
            decision,
            reason: Reason::Blanket(blanket),
        }
    } else if !retained.is_empty() {
        Ruling {
            decision: Decision::Avoid,
            reason: Reason::Persistent,
        }
    } else if !adverse.is_empty()
        && grace_applies
        && !exceptions.grace.is_empty()
        && policy != Policy::PreferAvoid
    {
        Ruling {
            decision: without_taboo,
            reason: Reason::Grace,
        }
    } else if !adverse.is_empty()
        && policy == Policy::PreferFavour
        && adverse.without(comparison.triggers).is_empty()
    {
        // The favourable rows release their ordinary taboos. They do not add 宜.
        Ruling {
            decision: without_taboo,
            reason: Reason::Grade,
        }
    } else if let Some(kind) = deletion.filter(|_| !raw.favourable.is_empty()) {
        Ruling {
            decision: if adverse.is_empty() {
                Decision::NotListed
            } else {
                Decision::Avoid
            },
            reason: Reason::Deleted(kind),
        }
    } else if let Some(cause) =
        withheld.filter(|_| !raw.favourable.is_empty() && adverse.is_empty())
    {
        Ruling {
            decision: Decision::NotListed,
            reason: Reason::Omitted(cause),
        }
    } else if !lifted.is_empty() && adverse.is_empty() {
        Ruling {
            decision: without_taboo,
            reason: Reason::Lifted,
        }
    } else {
        decide(positive, !adverse.is_empty(), policy)
    };
    Trace {
        candidates: raw,
        lifted,
        retained,
        base,
        result: base,
    }
}

// XJ-10 pp.226–227. Every edge reads the same pre-link snapshot. A linked
// omission cannot initiate another omission or turn into a positive listing.
fn apply_links(traces: &mut [Trace; ACTIVITIES.len()], hits: Signs) {
    let balanced = |id: Activity| traces[id as usize].base.reason == Reason::Balanced;
    let alliance = balanced(Alliance);
    let wedding = balanced(Wedding) && !hits.has(Marker::BuJiang);
    let moving = balanced(Moving);
    let bed = balanced(Bed);
    for activity in ACTIVITIES {
        let trace = &mut traces[activity as usize];
        if trace.base.decision != Decision::Avoid || !trace.retained.is_empty() {
            continue;
        }
        let source = match activity {
            Capping | Betrothal | Wedding | Admission if alliance => Alliance,
            Capping | Alliance | Betrothal | Admission | Moving | Bed if wedding => Wedding,
            Bed if moving => Moving,
            Moving if bed => Bed,
            _ => continue,
        };
        trace.result = Ruling {
            decision: Decision::NotListed,
            reason: Reason::Linked(source),
        };
    }
}

pub(super) struct Context {
    pub month: u8,
    pub officer: Officer,
    pub hits: Signs,
    pub missing: Signs,
    pub comparison: Comparison,
    pub exceptions: Exceptions,
    wedding: Candidates,
}

impl Context {
    pub fn new(facts: &Report) -> Result<Self, Error> {
        let month = facts.month.map_err(Error::Solar)?.branch;
        let officer = facts.officer.map_err(Error::Solar)?;
        let (wedding, hits, missing) = candidates::collect(facts, month, officer)?;
        // A withdrawn comparison or blanket input blocks every dependent activity.
        if !missing.is_empty() {
            use Marker::*;
            let common = missing.only(&[
                TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan, YuePo, SiFei,
            ]);
            require(facts, common.union(grade::compare(month, missing).triggers))?;
        }
        let comparison = grade::compare(month, hits);
        let exceptions = Exceptions::resolve(month, facts.day, hits, comparison)?;
        Ok(Self {
            month,
            officer,
            hits,
            missing,
            comparison,
            exceptions,
            wedding,
        })
    }

    pub fn linked(&self, facts: &Report) -> Result<[Trace; ACTIVITIES.len()], Error> {
        require(facts, self.missing)?;
        let mut traces = ACTIVITIES.map(|activity| {
            base(
                activity,
                candidates::candidates(activity, self.wedding, self.hits),
                self.month,
                self.comparison,
                self.exceptions,
            )
        });
        apply_links(&mut traces, self.hits);
        Ok(traces)
    }
}

pub(super) fn require(facts: &Report, missing: Signs) -> Result<(), Error> {
    if !missing.is_empty() {
        for rule in &super::markers::RULES {
            if missing.has(rule.id) {
                facts.trace(rule.id)?;
            }
        }
    }
    Ok(())
}

fn resolve(facts: Report) -> Result<Assessment, Error> {
    let context = Context::new(&facts)?;
    let traces = context.linked(&facts)?;
    Ok(Assessment {
        facts,
        hits: context.hits,
        comparison: context.comparison,
        exceptions: context.exceptions,
        traces,
    })
}

impl MarkerEngine {
    /// Evaluate one +08:00 civil date under the jie-date monthly hypothesis.
    pub fn marriage_on_date(
        &self,
        calendar: &SolarCalendar,
        date: CivilDate,
    ) -> Result<Assessment, Error> {
        resolve(self.on_date(calendar, date).map_err(Error::Solar)?)
    }

    /// Point query only. An intraday result is not a day-level recommendation.
    pub fn marriage_at_ut(&self, calendar: &SolarCalendar, ut: f64) -> Result<Assessment, Error> {
        resolve(self.at_ut(calendar, ut).map_err(Error::Solar)?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use Marker::*;

    #[test]
    fn no_match_is_not_a_balance_or_an_unresolved_overlap() {
        assert_eq!(
            decide(false, false, Policy::NoGrade).reason,
            Reason::NoMatch
        );
        assert_eq!(
            decide(true, false, Policy::PreferAvoid).decision,
            Decision::Favour
        );
        assert_eq!(
            decide(false, true, Policy::Balance).decision,
            Decision::Avoid
        );
        assert_eq!(
            decide(true, true, Policy::NoGrade).decision,
            Decision::Conflict
        );
        assert_eq!(decide(true, true, Policy::Balance).reason, Reason::Balanced);
    }

    #[test]
    fn controlling_grade_is_independent_of_marker_insertion_order() {
        let mut first = Signs::default();
        first.add(PingRi);
        first.add(TianLi);
        let mut second = Signs::default();
        second.add(TianLi);
        second.add(PingRi);
        let c = grade::compare(0, first);
        assert_eq!(c, grade::compare(0, second));
        assert!(c.controlling.has(PingRi) && c.controlling.has(TianLi));
        assert_eq!(c.grade, Some(Grade::Lower));
        // Simulate two competing weights, not a real date.
        first.add(DaShi);
        let c = grade::compare(0, first);
        assert!(c.triggers.has(DaShi) && !c.controlling.has(DaShi));
    }

    #[test]
    fn linked_exceptions_do_not_cascade_or_turn_omissions_into_advice() {
        let avoid = Ruling {
            decision: Decision::Avoid,
            reason: Reason::OneSided,
        };
        let balanced = decide(true, true, Policy::Balance);
        let mut traces = [Trace {
            candidates: Candidates::default(),
            lifted: Signs::default(),
            retained: Signs::default(),
            base: avoid,
            result: avoid,
        }; 7];
        traces[Alliance as usize].base = balanced;
        traces[Alliance as usize].result = balanced;
        traces[Betrothal as usize].retained.add(BaZhuan);
        apply_links(&mut traces, Signs::default());
        assert_eq!(
            traces[Wedding as usize].result.reason,
            Reason::Linked(Alliance)
        );
        assert_eq!(traces[Betrothal as usize].result, avoid);
        // Omitting Wedding by link must not start a new omission at Moving.
        assert_eq!(traces[Moving as usize].result, avoid);
        traces[Wedding as usize].base = balanced;
        traces[Wedding as usize].result = balanced;
        let mut hits = Signs::default();
        hits.add(BuJiang);
        apply_links(&mut traces, hits);
        assert_eq!(traces[Moving as usize].result, avoid);
        apply_links(&mut traces, Signs::default());
        assert_eq!(
            traces[Moving as usize].result.reason,
            Reason::Linked(Wedding)
        );
    }
}
