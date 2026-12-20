//! A5: candidate daily deity rotation, independent of officers and hourly rules.

use super::pillars::{DayMonth, Error, Method, Pillar, SolarCalendar};
use super::DayFacts;
use crate::CivilDate;

pub const METHOD: &str = "XJ07-DAY-DEITY/v1";

/// Stable cycle positions starting at 青龙. 元武 and 玄武 denote one identity.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Deity {
    QingLong = 0,
    MingTang = 1,
    TianXing = 2,
    ZhuQue = 3,
    JinKui = 4,
    TianDe = 5,
    BaiHu = 6,
    YuTang = 7,
    TianLao = 8,
    XuanWu = 9,
    SiMing = 10,
    GouChen = 11,
}

/// 黄道 or 黑道, not an activity verdict.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Path {
    Yellow,
    Black,
}

impl Deity {
    pub const fn path(self) -> Path {
        use Deity::*;
        match self {
            QingLong | MingTang | JinKui | TianDe | YuTang | SiMing => Path::Yellow,
            TianXing | ZhuQue | BaiHu | TianLao | XuanWu | GouChen => Path::Black,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DailyDeity {
    pub deity: Deity,
    /// Day branch occupied by Qing Long in this month, with Zi = 0.
    pub anchor_branch: u8,
    pub date: CivilDate,
    pub day: DayFacts,
    pub month_method: Method,
    pub month: Pillar,
}

fn resolve(input: DayMonth) -> DailyDeity {
    use Deity::*;
    const ORDER: [Deity; 12] = [
        QingLong, MingTang, TianXing, ZhuQue, JinKui, TianDe, BaiHu, YuTang, TianLao, XuanWu,
        SiMing, GouChen,
    ];
    // Yin month starts Qing Long at Zi. Each jie moves the anchor two branches.
    let anchor_branch = (2 * input.month.branch + 8) % 12;
    let index = (input.day.branch + 12 - anchor_branch) % 12;
    DailyDeity {
        deity: ORDER[usize::from(index)],
        anchor_branch,
        date: input.date,
        day: input.day,
        month_method: input.method,
        month: input.month,
    }
}

impl SolarCalendar {
    /// Change the daily anchor on the local date of the jie.
    pub fn deity_on_date(&self, date: CivilDate) -> Result<DailyDeity, Error> {
        self.day_month_on_date(date).map(resolve)
    }

    /// Resolve the daily anchor at a UT Julian day, not the deity of the hour.
    pub fn deity_at_ut(&self, ut_jd: f64) -> Result<DailyDeity, Error> {
        self.day_month_at_ut(ut_jd).map(resolve)
    }
}
