//! XJ-04/05/06/09 predicates, then XJ-11 activity-specific polarity.

use super::Rule::{self, *};
use crate::tong_sheng::{
    markers::Marker::*,
    marriage::{Candidates, Context, Extra::*, Signs},
    officers::Officer,
    DayFacts,
};

// m starts at Yin; day stem and branch start at Jia and Zi respectively.
fn earth_sack(m: u8, day: DayFacts) -> bool {
    // XJ-06's corrected inner/outer pairs, not the superseded list above it.
    let (s, b) = (day.stem, day.branch);
    match m {
        0 => s == 6 && matches!(b, 0 | 6),
        1 => matches!((s, b), (1, 7) | (9, 1)),
        2 => matches!((s, b), (0, 0) | (8, 6)),
        3 => s == 5 && b % 6 == 3,
        4 => matches!((s, b), (8, 10) | (0, 4)),
        5 => s == 2 && b % 6 == 4,
        6 => s == 3 && b % 6 == 5,
        7 => s == 2 && b % 6 == 2,
        8 => s == 7 && b % 6 == 1,
        9 => s == 4 && b % 6 == 2,
        10 => s == 7 && b % 6 == 3,
        11 => matches!((s, b), (9, 9) | (1, 3)),
        _ => unreachable!("solar month"),
    }
}

pub(super) fn collect(context: &Context, day: DayFacts) -> Signs {
    let mut hits = context.hits;
    let m = (context.month + 10) % 12;
    let season = m / 3;
    let s = day.stem;
    let b = day.branch;
    // The five ritual rotations advance one step per pair of months, with
    // opposite starting branches in the second month of every pair.
    let ritual = (m / 2 + 6 * (m % 2)) % 12;
    let mother = match season {
        0 => matches!(b, 11 | 0),
        1 => matches!(b, 2 | 3),
        2 => b % 3 == 1,
        _ => matches!(b, 8 | 9),
    };
    for (id, active) in [
        (WuFu, b == (11 + 3 * m) % 12),
        (MuCang, mother),
        (XiaoHao, context.officer == Officer::Zhi),
        (SiHao, b == 3 * season && s == (8 + 3 * season) % 10),
        (EarthOffice, context.officer == Officer::Jian),
        (EarthTalisman, b == (1 + season + 4 * (m % 3)) % 12),
        (DiNang, earth_sack(m, day)),
        (WangRi, b == (3 + 3 * season) % 12),
        (JiQi, context.officer == Officer::Chu),
        (TianZei, (b + m) % 12 == 1),
        (SiDay, b == 5),
        (TianWu, context.officer == Officer::Man),
        // XJ-04's editorial distinction: only Xu on Man, not every Man day.
        (TianGou, context.officer == Officer::Man && b == 10),
        (YinDay, b == 2),
        (PuHu, b == (ritual + 8) % 12),
        (FuSheng, b == (ritual + 9) % 12),
        (ShengXin, b == (ritual + 11) % 12),
        (YiHou, b == ritual),
        (XuShi, b == (ritual + 1) % 12),
        (YouHuo, (b + 3 * m) % 12 == 5),
        (
            FuRi,
            s == [0, 1, 4, 2, 3, 5, 6, 7, 4, 8, 9, 5][usize::from(m)],
        ),
        (ChongRi, matches!(b, 5 | 11)),
        (MingFei, b == 9 || (matches!(b, 6 | 8) && s != 4)),
        (
            MingFeiDui,
            matches!(
                (s, b),
                (2 | 6 | 8, 0) | (0 | 2 | 6 | 8, 2) | (1 | 3 | 7 | 9, 3)
            ),
        ),
    ] {
        if active {
            hits.add_extra(id);
        }
    }
    hits
}

pub(super) fn candidates(rule: Rule, hits: Signs) -> Candidates {
    let virtues = hits.only(&[TianDe, YueDe, TianDeHe, YueDeHe, TianShe, TianYuan]);
    let grace = virtues.union(hits.select(&[], &[YueEn, SiXiang, ShiDe, Kai]));
    let common = hits.only(&[
        YuePo, PingRi, JieSha, ZaiSha, YueSha, YueXing, YueYan, SiFei,
    ]);
    let timed = common.union(hits.only(&[DaShi, TianLi]));
    match rule {
        Market | Contracts | Receipts => {
            // 大耗 is co-located with 月破. 成日 uses B1's 天喜 identity.
            let gain = hits.select(&[TianYuan], &[MinRi, Man, WuFu]);
            let loss = timed.union(hits.select(&[YueHai, SiQiong], &[XiaoHao, SiHao, JiuKong]));
            match rule {
                Market => Candidates {
                    favourable: gain.union(hits.select(&[TianXi], &[Kai])),
                    adverse: loss.union(hits.only(&[ShouRi, BiRi, WuMu])),
                },
                Contracts => Candidates {
                    favourable: gain.union(hits.select(&[SanHe, LiuHe], &[WuHe])),
                    adverse: loss.union(hits.select(&[ShouRi, WuMu], &[WuLi])),
                },
                _ => Candidates {
                    favourable: gain.union(hits.select(
                        &[SanHe, ShouRi, LiuHe],
                        &[MuCang, YueEn, SiXiang, ShiDe, TianCang],
                    )),
                    adverse: loss,
                },
            }
        }
        Earthworks => Candidates {
            favourable: grace.union(hits.only(&[SanHe])),
            adverse: timed.union(hits.select(
                &[ShouRi, BiRi, WuMu],
                &[Jian, EarthOffice, EarthTalisman, DiNang],
            )),
        },
        Travel => Candidates {
            favourable: grace.union(hits.select(&[TianXi], &[WangRi, YiMa, TianMa, Jian, JiQi])),
            adverse: timed.union(hits.select(&[ShouRi, BiRi, WuMu, WangWang], &[TianZei, SiDay])),
        },
        Offering | Prayer => Candidates {
            favourable: grace
                .union(hits.select(&[], &[TianWu, PuHu, FuSheng, ShengXin, YiHou, XuShi])),
            adverse: if rule == Offering {
                hits.select(&[], &[TianGou, YinDay])
            } else {
                timed.union(hits.select(&[ShouRi, YueHai], &[Jian, YouHuo]))
            },
        },
        Burial | Exhumation => {
            let funerary =
                common.union(hits.select(&[ShouRi, YueHai, WuMu], &[Jian, FuRi, ChongRi]));
            if rule == Burial {
                Candidates {
                    favourable: virtues.union(hits.select(&[LiuHe], &[MingFei])),
                    adverse: funerary.union(hits.only(&[SiJi, SiQiong])),
                }
            } else {
                Candidates {
                    favourable: hits.select(&[], &[MingFeiDui]),
                    adverse: funerary,
                }
            }
        }
    }
}
