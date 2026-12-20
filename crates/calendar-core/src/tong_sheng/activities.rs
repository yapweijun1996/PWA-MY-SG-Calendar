//! B3: MY monthly research subset only. No annual overlays or public advice.
//! The XJ-11 entry, not the translated activity name, selects each rule.

mod rules;

use super::markers::{Marker::*, MarkerEngine, Report};
use super::marriage::{
    self, Activity as Linked, Comparison, Context, Decision, Deletion, Error, Exceptions, Extra::*,
    Omission, Policy, Reason, Ruling, Signs, Trace,
};
use super::pillars::SolarCalendar;
use crate::CivilDate;
use Rule::*;

pub const METHOD: &str = "MY-XJ-ACTIVITIES-MONTH/v1";

/// Stable IDs within METHOD. The review dictionary and wording live outside Rust.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Activity {
    OpenMarket = 1,
    HomeEntry = 2,
    Relocate = 3,
    BreakGround = 4,
    Journey = 5,
    MakeOffering = 6,
    SeekBlessing = 7,
    InstallBed = 8,
    Renovate = 9,
    Inter = 10,
}

pub const ACTIVITIES: [Activity; 10] = [
    Activity::OpenMarket,
    Activity::HomeEntry,
    Activity::Relocate,
    Activity::BreakGround,
    Activity::Journey,
    Activity::MakeOffering,
    Activity::SeekBlessing,
    Activity::InstallBed,
    Activity::Renovate,
    Activity::Inter,
];

/// Contracts, receipts and exhumation are dependencies, not extra published activities.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Rule {
    Market,
    Contracts,
    Receipts,
    Earthworks,
    Travel,
    Offering,
    Prayer,
    Burial,
    Exhumation,
}
const RULES: [Rule; 9] = [
    Market, Contracts, Receipts, Earthworks, Travel, Offering, Prayer, Burial, Exhumation,
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Unavailable {
    NoIndependentEntry,
    Dependency(Error),
    Conflict(Rule),
    LinkedConflict(Linked),
}

#[derive(Debug, PartialEq)]
pub struct Assessment {
    pub facts: Report,
    pub hits: Signs,
    pub comparison: Comparison,
    pub exceptions: Exceptions,
    linked: Result<[Trace; marriage::ACTIVITIES.len()], Error>,
    rules: [Result<Trace, Error>; RULES.len()],
}

impl Assessment {
    /// Includes the pre-link trace even if the final overlap remains unresolved.
    pub fn rule(&self, id: Rule) -> Result<&Trace, Error> {
        self.rules[id as usize].as_ref().map_err(|e| *e)
    }

    pub fn linked(&self, id: Linked) -> Result<&Trace, Error> {
        self.linked
            .as_ref()
            .map(|group| &group[id as usize])
            .map_err(|e| *e)
    }

    /// Only the requested subset. Unavailable never becomes an empty annotation.
    pub fn trace(&self, activity: Activity) -> Result<&Trace, Unavailable> {
        use Activity::*;
        let rule = match activity {
            OpenMarket => Market,
            HomeEntry => return Err(Unavailable::NoIndependentEntry),
            Relocate | InstallBed => {
                let id = if activity == Relocate {
                    Linked::Moving
                } else {
                    Linked::Bed
                };
                let trace = self.linked(id).map_err(Unavailable::Dependency)?;
                return if trace.result.decision == Decision::Conflict {
                    Err(Unavailable::LinkedConflict(id))
                } else {
                    Ok(trace)
                };
            }
            BreakGround | Renovate => Earthworks, // XJ-11 explicitly says 修造同.
            Journey => Travel,
            MakeOffering => Offering,
            SeekBlessing => Prayer,
            Inter => Burial,
        };
        let trace = self.rule(rule).map_err(Unavailable::Dependency)?;
        if trace.result.decision == Decision::Conflict {
            Err(Unavailable::Conflict(rule))
        } else {
            Ok(trace)
        }
    }
}

// XJ-10: 小耗, 四耗 and 復日/重日 have their own release clauses.
fn exceptions(context: &Context, hits: Signs) -> Exceptions {
    let mut ex = context.exceptions;
    let virtue = !hits.only(&[TianDe, YueDe, TianDeHe, YueDeHe]).is_empty();
    let month = context.month;
    if (virtue || hits.has(TianYuan)) && !hits.has(JieSha) {
        ex.lifted = ex.lifted.union(hits.select(&[], &[XiaoHao]));
    }
    if (month == 4 && (hits.has(TianDe) || hits.has(YueDe)))
        || (matches!(month, 2 | 8) && hits.has(TianDeHe))
        || (month == 5 && hits.has(YueDeHe))
        || (month % 3 == 1 && hits.has(SanHe))
    {
        ex.lifted = ex.lifted.union(hits.select(&[], &[SiHao]));
    }
    if virtue || hits.has(TianShe) || hits.has(LiuHe) {
        ex.lifted = ex.lifted.union(hits.select(&[], &[FuRi, ChongRi]));
    }
    // A released 月建 is not a released 土府, even on the same branch.
    let mut special = hits.select(
        &[],
        &[
            EarthOffice,
            EarthTalisman,
            DiNang,
            TianZei,
            SiDay,
            TianGou,
            YinDay,
            YouHuo,
            FuRi,
            ChongRi,
            XiaoHao,
            SiHao,
            WuLi,
        ],
    );
    // On the remaining branches these restrictions follow the heavier comparison.
    if !hits.has(YueXing) && !hits.has(YueYan) {
        special = special.union(hits.select(&[], &[Jian]));
    }
    if !hits.has(YuePo) && !hits.has(YueYan) {
        special = special.union(hits.select(&[], &[JiuKong]));
    }
    ex.persistent = ex.persistent.union(special.without(ex.lifted));
    ex
}

fn commerce(rule: Rule) -> bool {
    matches!(rule, Market | Contracts | Receipts)
}

fn require(facts: &Report, missing: Signs, rule: Rule) -> Result<(), Error> {
    if missing.is_empty() {
        return Ok(());
    }
    // Project missing IDs through the same masks as hits, including every
    // member of a reciprocal omission group. Never invent a second whitelist.
    let dependencies = |id| {
        let scope = rules::candidates(id, missing);
        scope.favourable.union(scope.adverse)
    };
    let needed = match rule {
        Market | Contracts | Receipts => dependencies(Market)
            .union(dependencies(Contracts))
            .union(dependencies(Receipts)),
        Burial | Exhumation => dependencies(Burial).union(dependencies(Exhumation)),
        _ => dependencies(rule),
    };
    marriage::require(facts, needed)
}

fn evaluate(rule: Rule, context: &Context, hits: Signs, ex: Exceptions) -> Trace {
    let raw = rules::candidates(rule, hits);
    let mut retained = raw.adverse.intersection(ex.persistent);
    if rule == Travel && matches!(context.month, 1 | 2 | 7 | 8) {
        retained = retained.union(hits.only(&[YueYan]));
    }
    let deletion = ex.deletion.filter(|kind| match kind {
        Deletion::YangCuo => matches!(rule, Earthworks | Prayer | Burial | Exhumation),
        _ => rule != Offering,
    });
    // Removing 宜 is not adding 忌. In particular an open day can still have
    // an independent burial taboo and a prohibited offering is not a prayer ban.
    let withheld = match rule {
        Prayer if hits.has_extra(TianGou) || hits.has_extra(YinDay) => Some(Omission::OfferingBan),
        Burial | Exhumation if hits.has_extra(Kai) => Some(Omission::OpenDay),
        Burial | Exhumation if ex.lifted.has_extra(FuRi) || ex.lifted.has_extra(ChongRi) => {
            Some(Omission::Repetition)
        }
        Exhumation if hits.has(SiJi) || hits.has(SiQiong) => Some(Omission::FourTaboos),
        _ => None,
    };
    marriage::arbitrate(
        raw,
        context.comparison,
        ex,
        retained,
        deletion,
        commerce(rule),
        withheld,
    )
}

type Traces = [Result<Trace, Error>; RULES.len()];

// XJ-10 lines 507 and 510: read only pre-link results. No repeated passes.
fn link(traces: &mut Traces, policy: Policy) {
    if policy != Policy::Balance {
        return;
    }
    let base = |rule: Rule| traces[rule as usize].as_ref().ok().map(|t| t.base);
    let commercial = [
        (Market, Omission::Market),
        (Contracts, Omission::Contracts),
        (Receipts, Omission::Receipts),
    ]
    .into_iter()
    .find(|(rule, _)| base(*rule).is_some_and(|b| b.reason == Reason::Balanced));
    let burial = base(Burial).is_some_and(|b| b.decision == Decision::Favour);
    let exhumation = base(Exhumation).is_some_and(|b| b.decision == Decision::Favour);
    for rule in RULES {
        let Ok(trace) = &mut traces[rule as usize] else {
            continue;
        };
        if trace.base.decision != Decision::Avoid || !trace.retained.is_empty() {
            continue;
        }
        let cause = match rule {
            Market | Contracts | Receipts => {
                if let Some((_, source)) = commercial {
                    source
                } else {
                    continue;
                }
            }
            Burial if exhumation => Omission::Exhumation,
            Exhumation if burial => Omission::Burial,
            _ => continue,
        };
        trace.result = Ruling {
            decision: Decision::NotListed,
            reason: Reason::Omitted(cause),
        };
    }
}

fn assess(facts: Report) -> Result<Assessment, Error> {
    let context = Context::new(&facts)?;
    let linked = context.linked(&facts);
    let hits = rules::collect(&context, facts.day);
    let exceptions = exceptions(&context, hits);
    let mut rules = RULES.map(|rule| {
        require(&facts, context.missing, rule)?;
        Ok(evaluate(rule, &context, hits, exceptions))
    });
    link(&mut rules, context.comparison.policy);
    Ok(Assessment {
        facts,
        hits,
        comparison: context.comparison,
        exceptions,
        linked,
        rules,
    })
}

/// Fixed +08:00 date query under the B1 jie-date convention.
pub fn on_date(
    engine: &MarkerEngine,
    calendar: &SolarCalendar,
    date: CivilDate,
) -> Result<Assessment, Error> {
    assess(engine.on_date(calendar, date).map_err(Error::Solar)?)
}

/// A point in UT Julian days; this result does not describe the whole civil day.
pub fn at_ut(
    engine: &MarkerEngine,
    calendar: &SolarCalendar,
    ut: f64,
) -> Result<Assessment, Error> {
    assess(engine.at_ut(calendar, ut).map_err(Error::Solar)?)
}
