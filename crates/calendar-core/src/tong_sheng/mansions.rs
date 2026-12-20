//! C1: conventional daily lodges, not observations of the Moon or auspices.
//! XJ-01's seven Jia Zi starts are phased by the weekday of the civil day.

use super::pillars::{local_jdn, validate_ut, validated_day, Error, FIRST_YEAR, LAST_YEAR};
use super::DayFacts;
use crate::CivilDate;

pub const METHOD: &str = "MY-XJ01-DAY-MANSION/v1";

/// Zero-based daily order from 角. Distinguish the three Wei and two Bi IDs.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Mansion {
    Jiao = 0,
    Kang = 1,
    Di = 2,
    Fang = 3,
    Xin = 4,
    WeiTail = 5,
    Ji = 6,
    Dou = 7,
    Niu = 8,
    Nu = 9,
    Xu = 10,
    WeiRoof = 11,
    Shi = 12,
    BiWall = 13,
    Kui = 14,
    Lou = 15,
    WeiStomach = 16,
    Mao = 17,
    BiNet = 18,
    ZiBeak = 19,
    Shen = 20,
    Jing = 21,
    Gui = 22,
    Liu = 23,
    Xing = 24,
    Zhang = 25,
    Yi = 26,
    Zhen = 27,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Quadrant {
    EastAzureDragon,
    NorthDarkWarrior,
    WestWhiteTiger,
    SouthVermilionBird,
}

/// The seven luminaries, numbered like CivilDate::weekday (Sunday = 0).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Luminary {
    Sun = 0,
    Moon = 1,
    Mars = 2,
    Mercury = 3,
    Jupiter = 4,
    Venus = 5,
    Saturn = 6,
}

/// Traditional animal emblems, not the twelve branch animals of A4.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Emblem {
    FloodDragon,
    Dragon,
    RaccoonDog,
    Rabbit,
    Fox,
    Tiger,
    Leopard,
    Xie,
    Ox,
    Bat,
    Rat,
    Swallow,
    Pig,
    Yu,
    Wolf,
    Dog,
    Pheasant,
    Rooster,
    Crow,
    Monkey,
    Ape,
    An,
    Goat,
    WaterDeer,
    Horse,
    Deer,
    Snake,
    Earthworm,
}

impl Mansion {
    const ORDER: [Self; 28] = {
        use Mansion::*;
        [
            Jiao, Kang, Di, Fang, Xin, WeiTail, Ji, Dou, Niu, Nu, Xu, WeiRoof, Shi, BiWall, Kui,
            Lou, WeiStomach, Mao, BiNet, ZiBeak, Shen, Jing, Gui, Liu, Xing, Zhang, Yi, Zhen,
        ]
    };

    pub const fn quadrant(self) -> Quadrant {
        use Quadrant::*;
        [
            EastAzureDragon,
            NorthDarkWarrior,
            WestWhiteTiger,
            SouthVermilionBird,
        ][self as usize / 7]
    }

    pub const fn luminary(self) -> Luminary {
        use Luminary::*;
        [Jupiter, Venus, Saturn, Sun, Moon, Mars, Mercury][self as usize % 7]
    }

    pub const fn emblem(self) -> Emblem {
        use Emblem::*;
        use Mansion::*;
        match self {
            Jiao => FloodDragon,
            Kang => Dragon,
            Di => RaccoonDog,
            Fang => Rabbit,
            Xin => Fox,
            WeiTail => Tiger,
            Ji => Leopard,
            Dou => Xie,
            Niu => Ox,
            Nu => Bat,
            Xu => Rat,
            WeiRoof => Swallow,
            Shi => Pig,
            BiWall => Yu,
            Kui => Wolf,
            Lou => Dog,
            WeiStomach => Pheasant,
            Mao => Rooster,
            BiNet => Crow,
            ZiBeak => Monkey,
            Shen => Ape,
            Jing => An,
            Gui => Goat,
            Liu => WaterDeer,
            Xing => Horse,
            Zhang => Deer,
            Yi => Snake,
            Zhen => Earthworm,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DailyMansion {
    pub date: CivilDate,
    pub day: DayFacts,
    /// One-based 60-day block within the joint 420-day cycle.
    pub yuan: u8,
    pub mansion: Mansion,
}

/// Each Jia Zi advances four weekdays and four mansions (60 mod 7 and 28).
/// Yuan one starts at Xu on Sunday. Multiplying the Jia Zi weekday by two
/// recovers the zero-based yuan because 2 × 4 ≡ 1 (mod 7).
pub fn on_date(date: CivilDate) -> Result<DailyMansion, Error> {
    let day = validated_day(date)?;
    if !(FIRST_YEAR..=LAST_YEAR).contains(&date.year) {
        return Err(Error::OutsideRange);
    }
    let offset = day.position - 1;
    let start_weekday = (date.weekday() + 7 - offset % 7) % 7;
    let block = (2 * start_weekday) % 7;
    let index = (Mansion::Xu as u8 + 4 * block + offset) % 28;
    Ok(DailyMansion {
        date,
        day,
        yuan: block + 1,
        mansion: Mansion::ORDER[usize::from(index)],
    })
}

/// A UT Julian day selects the +08:00 civil date only. No jie dependency.
pub fn at_ut(ut_jd: f64) -> Result<DailyMansion, Error> {
    validate_ut(ut_jd)?;
    on_date(CivilDate::from_jdn(local_jdn(ut_jd)))
}
