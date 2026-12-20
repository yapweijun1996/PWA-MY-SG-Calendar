//! XJ-11: individual candidate scopes for the seven linked annotations.

use super::{Activity, Marker, Officer, Report};
use crate::tong_sheng::markers::{Outcome, Polarity, Unavailable, RULES};
use Extra::*;
use Marker::*;

/// Conditions for the linked activities and the B3 subset. Not B1 IDs.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Extra {
    YueEn,
    SiXiang,
    ShiDe,
    MinRi,
    WuHe,
    WuLi,
    Jian,
    Man,
    Ding,
    Wei,
    Kai,
    ChouDay,
    ShenDay,
    TianCang,
    JiuKong,
    YiMa,
    TianMa,
    GuiJi,
    WuFu,
    MuCang,
    XiaoHao,
    SiHao,
    EarthOffice,
    EarthTalisman,
    DiNang,
    WangRi,
    JiQi,
    TianZei,
    SiDay,
    TianWu,
    TianGou,
    YinDay,
    PuHu,
    FuSheng,
    ShengXin,
    YiHou,
    XuShi,
    YouHuo,
    FuRi,
    ChongRi,
    MingFei,
    MingFeiDui,
}

/// A fixed-size set. The two namespaces are disjoint even if their names coincide.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Signs(u128);

const _: () = assert!(RULES.len() + (MingFeiDui as usize) < 128);

impl Signs {
    pub fn has(self, id: Marker) -> bool {
        self.0 & (1 << id as u8) != 0
    }

    pub fn has_extra(self, id: Extra) -> bool {
        self.0 & (1 << (RULES.len() + id as usize)) != 0
    }

    pub fn is_empty(self) -> bool {
        self.0 == 0
    }

    pub(super) fn add(&mut self, id: Marker) {
        self.0 |= 1 << id as u8;
    }

    pub(in crate::tong_sheng) fn add_extra(&mut self, id: Extra) {
        self.0 |= 1 << (RULES.len() + id as usize);
    }

    pub(in crate::tong_sheng) fn only(self, ids: &[Marker]) -> Self {
        self.select(ids, &[])
    }

    pub(in crate::tong_sheng) fn select(self, ids: &[Marker], extra: &[Extra]) -> Self {
        let mut mask = Self::default();
        for &id in ids {
            mask.add(id);
        }
        for &id in extra {
            mask.add_extra(id);
        }
        self.intersection(mask)
    }

    pub(in crate::tong_sheng) fn intersection(self, other: Self) -> Self {
        Self(self.0 & other.0)
    }
    pub(in crate::tong_sheng) fn without(self, other: Self) -> Self {
        Self(self.0 & !other.0)
    }
    pub(in crate::tong_sheng) fn union(self, other: Self) -> Self {
        Self(self.0 | other.0)
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Candidates {
    pub favourable: Signs,
    pub adverse: Signs,
}

pub(super) fn collect(
    report: &Report,
    month: u8,
    officer: Officer,
) -> Result<(Candidates, Signs, Signs), Unavailable> {
    let mut wedding = Candidates::default();
    let mut missing = Signs::default();
    for rule in &RULES {
        match report.trace(rule.id) {
            Ok(trace) if trace.outcome == Outcome::Matched => match rule.polarity {
                Polarity::Favourable => wedding.favourable.add(rule.id),
                Polarity::Adverse => wedding.adverse.add(rule.id),
            },
            Ok(_) => {}
            Err(Unavailable::Withdrawn(_)) => missing.add(rule.id),
            Err(error) => return Err(error),
        }
    }
    let mut hits = wedding.favourable.union(wedding.adverse);
    let m = (month + 10) % 12;
    let season = usize::from(m / 3);
    let b = report.day.branch;
    let s = report.day.stem;
    // XJ-05 seasonal stems and branches; XJ-06 monthly rotations.
    for (id, active) in [
        (
            YueEn,
            s == [2, 3, 6, 5, 4, 7, 8, 9, 6, 1, 0, 7][usize::from(m)],
        ),
        (SiXiang, s / 2 == [1, 2, 4, 0][season]),
        (ShiDe, b == [6, 4, 0, 2][season]),
        (MinRi, b == [6, 9, 0, 3][season]),
        (WuHe, matches!(b, 2 | 3)),
        (WuLi, matches!(b, 8 | 9)),
        (Jian, officer == Officer::Jian),
        (Man, officer == Officer::Man),
        (Ding, officer == Officer::Ding),
        (Wei, officer == Officer::Wei),
        (Kai, officer == Officer::Kai),
        (ChouDay, b == 1),
        (ShenDay, b == 8),
        (TianCang, (b + m) % 12 == 2),
        (JiuKong, (b + 3 * m) % 12 == 4),
        (YiMa, (b + 3 * m) % 12 == 8),
        (TianMa, b == (6 + 2 * m) % 12),
        (GuiJi, b == [1, 2, 0][usize::from(m % 3)]),
    ] {
        if active {
            hits.add_extra(id);
        }
    }
    Ok((wedding, hits, missing))
}

pub(super) fn candidates(activity: Activity, wedding: Candidates, hits: Signs) -> Candidates {
    use Activity::*;
    // Shared adverse core, split where XJ-11 omits a condition. Ping also
    // represents its co-located 死神 for household admission.
    let common = hits.only(&[
        YuePo, PingRi, JieSha, ZaiSha, YueSha, YueXing, YueYan, DaShi, TianLi, SiFei, WuMu,
    ]);
    match activity {
        Wedding => wedding,
        Alliance | Betrothal => {
            let mut favourable = hits.select(
                &[
                    TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan, SanHe, TianXi,
                ],
                &[YueEn, SiXiang, ShiDe, MinRi],
            );
            if activity == Alliance {
                favourable = favourable.union(hits.select(&[LiuHe], &[WuHe]));
            }
            Candidates {
                favourable,
                adverse: common.union(hits.select(
                    &[ShouRi, BiRi, YueHai, SiJi, SiQiong, BaZhuan],
                    &[Jian, Man, WuLi],
                )),
            }
        }
        Capping => Candidates {
            favourable: hits.select(&[], &[Ding]),
            adverse: common.union(hits.select(&[ShouRi], &[ChouDay])),
        },
        Admission => Candidates {
            favourable: hits.select(&[TianYuan, SanHe, ShouRi, LiuHe], &[MinRi, Man, TianCang]),
            adverse: common.union(hits.select(&[BiRi, YueHai, SiQiong, WangWang], &[JiuKong])),
        },
        Moving => Candidates {
            favourable: hits.select(
                &[TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan, TianXi],
                &[YueEn, SiXiang, ShiDe, MinRi, YiMa, TianMa, Kai],
            ),
            adverse: common.union(hits.select(&[ShouRi, BiRi, WangWang], &[GuiJi])),
        },
        Bed => Candidates {
            favourable: hits.select(&[], &[Wei]),
            adverse: common.union(hits.select(&[ShouRi, BiRi], &[ShenDay])),
        },
    }
}
