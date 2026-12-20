//! XJ-10 special cases. Restrictions on one activity never create a general ban.

use super::{Activity, Comparison, Extra::*, Marker::*, Policy, Signs};
use crate::tong_sheng::DayFacts;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Restriction {
    Grade,
    WasteOnBreak,
    MajorMeeting,
    MinorMeeting,
    YinPosition,
    Opposed,
    TripleYin,
    Severance,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Relief {
    NamedDay,
    VirtueWithPardonOrWish,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Blanket {
    AllAvoid(Restriction),
    NoTaboos(Relief),
}

/// XJ-10 月建, 月破, 月厌, 四废. Here m is the solar month ordinal 1..12.
fn restriction(m: u8, day: DayFacts, hits: Signs, policy: Policy) -> Option<Restriction> {
    use Restriction::*;
    Some(match (m, day.stem, day.branch) {
        (1, 0, 10)
        | (2, 1, 9)
        | (5, 2, 6)
        | (6, 3, 5)
        | (7, 6, 4)
        | (8, 7, 3)
        | (11, 8, 0)
        | (12, 9, 11) => MajorMeeting,
        (2, 5, 3)
        | (3, 4, 4)
        | (4, 5, 5)
        | (5, 4, 6)
        | (8, 5, 9)
        | (9, 4, 10)
        | (10, 5, 11)
        | (11, 4, 0) => MinorMeeting,
        (3, 6, 4) | (9, 0, 10) => YinPosition,
        (4, 9, 11)
        | (10, 3, 5)
        | (5, 8, 0)
        | (11, 2, 6)
        | (6, 9, 1)
        | (12, 3, 7)
        | (2, 5, 9)
        | (8, 5, 3) => Opposed,
        (1, 7, 9) | (7, 1, 3) => TripleYin,
        (4, 4, 4) | (10, 4, 10) => Severance,
        _ if hits.has(SiFei) && hits.has(YuePo) => WasteOnBreak,
        _ if policy == Policy::Blanket => Grade,
        _ => return None,
    })
}

fn relief(m: u8, day: DayFacts, hits: Signs) -> Option<Relief> {
    match (m, day.stem, day.branch) {
        (2, 0, 10)
        | (4, 2, 8)
        | (6, 0, 0)
        | (7, 4, 8)
        | (8, 6, 4)
        | (9, 7, 3)
        | (10, 0, 0)
        | (12, 0, 0) => Some(Relief::NamedDay),
        _ if (hits.has(TianShe) || hits.has(TianYuan))
            && !hits.only(&[TianDe, YueDe, TianDeHe, YueDeHe]).is_empty() =>
        {
            Some(Relief::VirtueWithPardonOrWish)
        }
        _ => None,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Deletion {
    SuiBo,
    ZhuZhen,
    YangCuo,
    YinCuo,
}

/// XJ-10: removal of positive annotations is distinct from adding a taboo.
fn deletion(m: u8, day: DayFacts) -> Option<Deletion> {
    match (m, day.stem, day.branch) {
        (4, 2 | 4, 6) | (10, 8 | 4, 0) => Some(Deletion::SuiBo),
        (6, 2 | 4, 6) | (12, 8 | 4, 0) => Some(Deletion::ZhuZhen),
        (6, 5, 7) => Some(Deletion::YangCuo),
        (6, 5, 5) => Some(Deletion::YinCuo),
        _ => None,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Exceptions {
    pub blanket: Option<Blanket>,
    pub deletion: Option<Deletion>,
    pub persistent: Signs,
    pub lifted: Signs,
    pub grace: Signs,
    pub restore_death: bool,
}

impl Exceptions {
    pub(super) fn resolve(
        month: u8,
        day: DayFacts,
        hits: Signs,
        comparison: Comparison,
    ) -> Result<Self, super::Error> {
        let m = (month + 10) % 12 + 1;
        let blanket = match (
            restriction(m, day, hits, comparison.policy),
            relief(m, day, hits),
        ) {
            (Some(_), Some(_)) => return Err(super::Error::ConflictingBlankets),
            (Some(reason), None) => Some(Blanket::AllAvoid(reason)),
            (None, Some(reason)) => Some(Blanket::NoTaboos(reason)),
            _ => None,
        };
        let deletion = deletion(m, day);
        let virtue = !hits.only(&[TianDe, YueDe, TianDeHe, YueDeHe]).is_empty();
        let mut lifted = Signs::default();
        if (virtue || hits.has(TianShe)) && !hits.has(YuePo) {
            lifted.add(YanDui);
        }
        if hits.has(TianYuan) {
            lifted.add(BaZhuan);
            if m == 1 && (day.stem, day.branch) == (1, 11) {
                lifted.add(SiQiong);
            }
        }
        if matches!(m, 5 | 11) && hits.has(YueDe) {
            lifted.add(WuMu);
        }
        let grace = hits.select(
            &[TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan],
            &[YueEn, SiXiang, ShiDe],
        );
        if virtue || hits.has(TianShe) || hits.has(SanHe) || hits.has(LiuHe) {
            lifted = lifted.union(hits.select(&[], &[WuLi]));
        }
        if (virtue || hits.has(TianShe) || hits.has_extra(YueEn) || hits.has_extra(SiXiang))
            && deletion != Some(Deletion::YangCuo)
            && !hits.has(YueXing)
            && !hits.has(YueYan)
        {
            lifted = lifted.union(hits.select(&[], &[Jian]));
        }
        if (virtue || hits.has_extra(YueEn) || hits.has_extra(SiXiang))
            && !hits.has(ZaiSha)
            && !hits.has(YueYan)
        {
            lifted = lifted.union(hits.select(&[], &[Man]));
        }
        if virtue && !hits.has(YuePo) && !hits.has(YueYan) {
            lifted = lifted.union(hits.select(&[], &[JiuKong]));
        }
        let lifted = lifted.intersection(hits);
        let mut persistent = hits.select(
            &[
                YuePo, SiFei, SiJi, SiQiong, BaZhuan, WangWang, HaiRi, YanDui, WuMu,
            ],
            &[ChouDay, ShenDay, GuiJi],
        );
        let restore_death =
            hits.has(SiFei) || matches!(deletion, Some(Deletion::SuiBo | Deletion::ZhuZhen));
        if restore_death {
            persistent = persistent.union(hits.only(&[TianLi, DaShi]));
        }
        Ok(Self {
            blanket,
            deletion,
            persistent: persistent.without(lifted),
            lifted,
            grace,
            restore_death,
        })
    }

    pub(super) fn retained(self, activity: Activity, month: u8, adverse: Signs) -> Signs {
        // Even when virtue overcomes 月厌, the marriage group and moving remain restricted.
        let mut retained = self.persistent.intersection(adverse);
        if matches!(month, 1 | 2 | 7 | 8)
            && matches!(
                activity,
                Activity::Wedding | Activity::Alliance | Activity::Betrothal | Activity::Moving
            )
            && adverse.has(YueYan)
        {
            retained.add(YueYan);
        }
        retained
    }
}
