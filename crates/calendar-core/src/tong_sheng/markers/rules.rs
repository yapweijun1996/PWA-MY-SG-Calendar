//! XJ-11, 嫁娶 only. Polarity is contextual, not an activity decision.

use super::Target;
use crate::tong_sheng::officers::Officer as DayOfficer;
use Marker::*;

pub const VOCABULARY: &str = "XJ11-MARRIAGE/v1";
pub const METHOD: &str = "MY-XJ-MARKERS/v1";

/// Stable IDs within VOCABULARY. Officer and day conditions are not new gods.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Marker {
    TianDe = 0,
    YueDe = 1,
    TianDeHe = 2,
    YueDeHe = 3,
    TianShe = 4,
    TianYuan = 5,
    SanHe = 6,
    TianXi = 7,
    LiuHe = 8,
    BuJiang = 9,
    YuePo = 10,
    PingRi = 11,
    ShouRi = 12,
    BiRi = 13,
    JieSha = 14,
    ZaiSha = 15,
    YueSha = 16,
    YueXing = 17,
    YueHai = 18,
    YueYan = 19,
    YanDui = 20,
    DaShi = 21,
    TianLi = 22,
    SiFei = 23,
    SiJi = 24,
    SiQiong = 25,
    WuMu = 26,
    WangWang = 27,
    BaZhuan = 28,
    HaiRi = 29,
}

pub(super) const COUNT: usize = HaiRi as usize + 1;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Polarity {
    Favourable,
    Adverse,
}

/// Fact inputs are explicit. Derived rules consume the parent's target, not its hit.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Predicate {
    CivilDay(Target),
    Officer(DayOfficer),
    Trine,
    Reverse { from_yin: u8, step: u8 },
    Seasonal([(u8, u8); 4]),
    HeavenlyVirtue,
    MonthlyVirtue,
    StemPartner(Marker),
    Wish(Marker),
    Opposite(Marker),
    NonGeneral(Marker),
    Punishment,
    SeasonalWaste,
    Tomb,
    Departure,
}

impl Predicate {
    pub const fn dependency(self) -> Option<Marker> {
        match self {
            Self::StemPartner(id) | Self::Wish(id) | Self::Opposite(id) | Self::NonGeneral(id) => {
                Some(id)
            }
            _ => None,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Exception {
    /// XJ-04, editorial note on 陰陽不將, not a blanket activity prohibition.
    WeiMonthWuWu,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Rule {
    pub id: Marker,
    pub polarity: Polarity,
    pub source: &'static str,
    pub predicate: Predicate,
    pub exception: Option<Exception>,
}

const fn rule(id: Marker, polarity: Polarity, source: &'static str, predicate: Predicate) -> Rule {
    Rule {
        id,
        polarity,
        source,
        predicate,
        exception: None,
    }
}

const fn reverse(from_yin: u8, step: u8) -> Predicate {
    Predicate::Reverse { from_yin, step }
}

use Polarity::{Adverse as A, Favourable as F};
use Predicate::*;

// The presentation order follows XJ-11, deliberately not dependency order.
pub const RULES: [Rule; COUNT] = [
    rule(TianDe, F, "XJ05:天德", HeavenlyVirtue),
    rule(YueDe, F, "XJ05:月德", MonthlyVirtue),
    rule(TianDeHe, F, "XJ05:天德合", StemPartner(TianDe)),
    rule(YueDeHe, F, "XJ05:月德合", StemPartner(YueDe)),
    rule(
        TianShe,
        F,
        "XJ05:天赦",
        Seasonal([(4, 2), (0, 6), (4, 8), (0, 0)]),
    ),
    rule(TianYuan, F, "XJ05:天愿/按", Wish(LiuHe)),
    rule(SanHe, F, "XJ06:三合", Trine),
    rule(TianXi, F, "XJ04:成/天喜", Officer(DayOfficer::Cheng)),
    rule(LiuHe, F, "XJ06:六合", reverse(11, 1)),
    Rule {
        exception: Some(Exception::WeiMonthWuWu),
        ..rule(BuJiang, F, "XJ04:阴阳不将", NonGeneral(YueYan))
    },
    rule(YuePo, A, "XJ04:破", Officer(DayOfficer::Po)),
    rule(PingRi, A, "XJ04:平", Officer(DayOfficer::Ping)),
    rule(ShouRi, A, "XJ04:收", Officer(DayOfficer::Shou)),
    rule(BiRi, A, "XJ04:闭", Officer(DayOfficer::Bi)),
    rule(JieSha, A, "XJ06:劫煞", reverse(11, 3)),
    rule(ZaiSha, A, "XJ06:灾煞/按", reverse(0, 3)),
    rule(YueSha, A, "XJ06:月煞", reverse(1, 3)),
    rule(YueXing, A, "XJ06:月刑/XJ03:岁刑", Punishment),
    rule(YueHai, A, "XJ06:月害", reverse(5, 1)),
    rule(YueYan, A, "XJ04:月厌", reverse(10, 1)),
    rule(YanDui, A, "XJ04:厌对", Opposite(YueYan)),
    rule(DaShi, A, "XJ06:大时", reverse(3, 3)),
    rule(TianLi, A, "XJ06:天吏", reverse(9, 3)),
    rule(SiFei, A, "XJ05:四废", SeasonalWaste),
    rule(
        SiJi,
        A,
        "XJ05:四忌",
        Seasonal([(0, 0), (2, 0), (6, 0), (8, 0)]),
    ),
    rule(
        SiQiong,
        A,
        "XJ05:四穷",
        Seasonal([(1, 11), (3, 11), (7, 11), (9, 11)]),
    ),
    rule(WuMu, A, "XJ05:五墓", Tomb),
    rule(WangWang, A, "XJ06:往亡", Departure),
    rule(BaZhuan, A, "XJ05:八专", CivilDay(Target::EightSpecial)),
    rule(HaiRi, A, "XJ11:嫁娶/亥日", CivilDay(Target::Branch(11))),
];
