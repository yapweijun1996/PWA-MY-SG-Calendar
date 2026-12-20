//! XJ-10 monthly comparisons (sections 平日 through 天吏). No marker counts.

use super::{Marker, Signs};
use Marker::*;

/// Ordered by increasing severity. None of the eleven comparisons is a seventh grade.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Grade {
    Upper,
    UpperMiddle,
    Middle,
    LowerMiddle,
    Lower,
    Bottom,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Policy {
    NoGrade,
    PreferFavour,
    Balance,
    PreferAvoid,
    Blanket,
}

impl Grade {
    pub const fn policy(self, virtue: bool) -> Policy {
        use Grade::*;
        use Policy::*;
        match (self, virtue) {
            (Upper, _) | (UpperMiddle | Middle, true) => PreferFavour,
            (UpperMiddle, false) | (LowerMiddle, true) => Balance,
            (Middle | LowerMiddle, false) | (Lower, true) => PreferAvoid,
            (Lower, false) | (Bottom, _) => Blanket,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Comparison {
    pub grade: Option<Grade>,
    pub triggers: Signs,
    pub controlling: Signs,
    pub virtues: Signs,
    pub policy: Policy,
}

// The companion branch/office in each clause is fixed by the month and the
// matched trigger. Group the months by season position (Zi = 0, Yin = 2).
fn severity(id: Marker, month: u8) -> Grade {
    use Grade::*;
    let first = month % 3 == 2;
    let last = month % 3 == 1;
    match id {
        PingRi => match month {
            11 => Upper,
            5 => UpperMiddle,
            8 => Middle,
            0 | 1 | 4 | 7 | 10 => Lower,
            _ => LowerMiddle,
        },
        ShouRi => match month {
            2 | 8 => Upper,
            4 | 5 | 7 | 11 => Middle,
            3 => Lower,
            _ => LowerMiddle,
        },
        BiRi if first => Lower,
        BiRi => LowerMiddle,
        JieSha if last => UpperMiddle,
        JieSha if matches!(month, 2 | 8) => Upper,
        JieSha if first => Middle,
        JieSha => LowerMiddle,
        ZaiSha if first => UpperMiddle,
        ZaiSha if last => Middle,
        ZaiSha if matches!(month, 0 | 6) => Lower,
        ZaiSha => Bottom,
        YueSha if matches!(month, 3 | 9) => UpperMiddle,
        YueSha if matches!(month, 0 | 6) => LowerMiddle,
        YueSha => Lower,
        YueXing if month == 5 => UpperMiddle,
        YueXing if matches!(month, 0 | 3 | 6 | 7 | 8) => Lower,
        YueXing => LowerMiddle,
        YueHai if matches!(month, 0 | 2 | 4 | 6 | 10) => LowerMiddle,
        YueHai => Middle,
        YueYan if matches!(month, 1 | 2 | 7 | 8) => Middle,
        YueYan if matches!(month, 0 | 6) => Lower,
        YueYan if matches!(month, 3 | 9) => Bottom,
        YueYan => LowerMiddle,
        DaShi if first || matches!(month, 4 | 10) => Upper,
        DaShi if last => Middle,
        DaShi if month == 3 => Lower,
        DaShi => LowerMiddle,
        TianLi if first => Middle,
        TianLi if month == 0 => Lower,
        TianLi => LowerMiddle,
        _ => unreachable!("not a grade trigger"),
    }
}

pub(super) fn compare(month: u8, hits: Signs) -> Comparison {
    let mut grade = None;
    let mut triggers = Signs::default();
    let mut controlling = Signs::default();
    for id in [
        PingRi, ShouRi, BiRi, JieSha, ZaiSha, YueSha, YueXing, YueHai, YueYan, DaShi, TianLi,
    ] {
        if !hits.has(id) {
            continue;
        }
        triggers.add(id);
        let next = Some(severity(id, month));
        // 從重: retain every equally controlling clause, never first-match.
        if next > grade {
            grade = next;
            controlling = Signs::default();
        }
        if next == grade {
            controlling.add(id);
        }
    }
    let virtues = if hits.has(YueYan) && matches!(month, 0 | 6) {
        // The meeting of both builders can only be relieved by Tian She.
        hits.only(&[TianShe])
    } else if hits.has(YueHai) && matches!(month, 1 | 3 | 7 | 9) {
        hits.only(&[TianDe, YueDe])
    } else {
        hits.only(&[TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan])
    };
    let policy = grade.map_or(Policy::NoGrade, |g| g.policy(!virtues.is_empty()));
    Comparison {
        grade,
        triggers,
        controlling,
        virtues,
        policy,
    }
}
