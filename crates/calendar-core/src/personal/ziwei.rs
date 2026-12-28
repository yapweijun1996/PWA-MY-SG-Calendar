//! Research placement rules from docs/PERSONAL-CHARTS-RESEARCH.md section 3.
//! Only the Life/Body calculation adjusts leap months. All returned branch
//! indices start at Zi (0), independent of how a chart is drawn.

use super::{lunar, Birth, LunarDate, LunarError};
use crate::tong_sheng::{hours::at_local_minute, pillars::tiger_stem};

pub const METHOD: &str = "ziwei/lunar-major-stars-v1";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LeapPolicy {
    NextMonth,
    SplitAfter15,
    KeepMonth,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    UnknownHour,
    InvalidMinute,
    Lunar(LunarError),
    LeapYearRollover,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Bureau {
    Water = 2,
    Wood = 3,
    Metal = 4,
    Earth = 5,
    Fire = 6,
}

/// IDs in reverse branch order from Life. Body can coincide with any applicable palace.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum PalaceId {
    Life = 0,
    Siblings,
    Spouse,
    Children,
    Wealth,
    Health,
    Travel,
    Friends,
    Career,
    Property,
    Fortune,
    Parents,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub enum Star {
    ZiWei = 0,
    TianJi,
    TaiYang,
    WuQu,
    TianTong,
    LianZhen,
    TianFu,
    TaiYin,
    TanLang,
    JuMen,
    TianXiang,
    TianLiang,
    QiSha,
    PoJun,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Palace {
    /// Jia = 0.
    pub stem: u8,
    pub branch: u8,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Chart {
    pub lunar: LunarDate,
    pub policy: LeapPolicy,
    pub effective_month: u8,
    pub hour_branch: u8,
    pub body: u8,
    pub bureau: Bureau,
    /// Indexed by PalaceId. Body is a marker, never a thirteenth palace.
    pub palaces: [Palace; 12],
    /// Indexed by Star. Multiple stars can occupy the same branch.
    pub stars: [u8; 14],
}

impl Chart {
    pub fn life(&self) -> Palace {
        self.palace(PalaceId::Life)
    }

    pub fn palace(&self, id: PalaceId) -> Palace {
        self.palaces[id as usize]
    }

    pub fn star(&self, id: Star) -> u8 {
        self.stars[id as usize]
    }
}

/// Derive both chart inputs from the same validated local birth record.
pub fn calculate(birth: Birth, policy: LeapPolicy) -> Result<Chart, Error> {
    let minute = birth.minute().ok_or(Error::UnknownHour)?;
    let hour = at_local_minute(minute).map_err(|_| Error::InvalidMinute)?;
    let date = lunar::resolve(birth.date()).map_err(Error::Lunar)?;
    place(date, hour.branch, policy)
}

fn place(lunar: LunarDate, hour_branch: u8, policy: LeapPolicy) -> Result<Chart, Error> {
    let advance = lunar.leap()
        && match policy {
            LeapPolicy::NextMonth => true,
            LeapPolicy::SplitAfter15 => lunar.day() > 15,
            LeapPolicy::KeepMonth => false,
        };
    let effective_month = lunar.month() + u8::from(advance);
    if effective_month > 12 {
        // The research convention does not settle which year's stem to use.
        return Err(Error::LeapYearRollover);
    }

    let year_stem = (lunar.year() - 1984).rem_euclid(10) as u8;
    let month = effective_month - 1;
    let life = (month + 12 - hour_branch) % 12;
    let body = branch(month + hour_branch);
    let palaces = std::array::from_fn(|id| {
        let position = (life + 12 - id as u8) % 12;
        Palace {
            stem: tiger_stem(year_stem, position),
            branch: branch(position),
        }
    });
    let bureau = life_bureau(palaces[PalaceId::Life as usize]);
    Ok(Chart {
        lunar,
        policy,
        effective_month,
        hour_branch,
        body,
        bureau,
        palaces,
        stars: major_stars(bureau, lunar.day()),
    })
}

/// Convert a forward offset from the Tiger palace to the shared Zi-based branch.
fn branch(position: u8) -> u8 {
    (position + 2) % 12
}

fn life_bureau(life: Palace) -> Bureau {
    // In the Na Yin sequence, stem pairs advance one step through five
    // elements, and branch pairs add an offset that repeats after six branches.
    use Bureau::*;
    let pair = life.stem / 2 + (life.branch % 6) / 2;
    [Metal, Water, Fire, Earth, Wood][usize::from(pair % 5)]
}

fn major_stars(bureau: Bureau, day: u8) -> [u8; 14] {
    let k = bureau as u8;
    let q = day.div_ceil(k);
    let r = q * k - day;
    let z = (q - 1 + if r.is_multiple_of(2) { r } else { 12 - r }) % 12;
    // Reflect about the Tiger–Monkey axis before converting to branch IDs.
    let f = (12 - z) % 12;
    let mut stars = [0; 14];
    for (id, offset) in [0, -1, -3, -4, -5, -8].into_iter().enumerate() {
        stars[id] = branch((z as i8 + offset).rem_euclid(12) as u8);
    }
    for (id, offset) in [0, 1, 2, 3, 4, 5, 6, 10].into_iter().enumerate() {
        stars[Star::TianFu as usize + id] = branch(f + offset);
    }
    stars
}

#[cfg(test)]
mod tests {
    use super::*;
    use Bureau::*;
    use LeapPolicy::*;

    #[test]
    fn every_life_pair_agrees_with_the_volume_two_na_yin_sequence() {
        // Successive pairs, starting at Jia Zi, from the Na Yin verse in
        // volume 2 (revision 1963110). Independent of the compressed pair rule.
        let elements = [
            Metal, Fire, Wood, Earth, Metal, Fire, Water, Earth, Metal, Wood, Water, Earth, Fire,
            Wood, Water, Metal, Fire, Wood, Earth, Metal, Fire, Water, Earth, Metal, Wood, Water,
            Earth, Fire, Wood, Water,
        ];
        for index in 0..60 {
            let life = Palace {
                stem: index % 10,
                branch: index % 12,
            };
            assert_eq!(
                life_bureau(life),
                elements[usize::from(index / 2)],
                "{index}"
            );
        }
    }

    #[test]
    fn five_bureaus_by_thirty_days_and_all_reflections() {
        // Arithmetic check: after each initial block of k days, every
        // anchor moves forward one branch. This does not resolve the three
        // missing or ambiguous historical diagram entries in the research.
        let seeds: [(Bureau, &[u8]); 5] = [
            (Water, &[1, 2]),
            (Wood, &[4, 1, 2]),
            (Metal, &[11, 4, 1, 2]),
            (Earth, &[6, 11, 4, 1, 2]),
            (Fire, &[9, 6, 11, 4, 1, 2]),
        ];
        let reflected = [4, 3, 2, 1, 0, 11, 10, 9, 8, 7, 6, 5];
        let mut visited = [false; 12];
        for (bureau, first) in seeds {
            assert_eq!(first.len(), bureau as usize);
            let mut expected = first.to_vec();
            for day in 1..=30 {
                let stars = major_stars(bureau, day);
                let z = stars[Star::ZiWei as usize];
                let f = stars[Star::TianFu as usize];
                let slot = usize::from(day - 1) % first.len();
                assert_eq!(z, expected[slot], "{bureau:?} {day}");
                expected[slot] = (z + 1) % 12;
                assert_eq!(f, reflected[usize::from(z)]);
                visited[usize::from(z)] = true;
                assert_eq!(z == f, matches!(z, 2 | 8));
                assert!(stars.iter().all(|b| *b < 12));
                let gaps = |pair: &[u8]| (pair[1] + 12 - pair[0]) % 12;
                assert!(stars[..6].windows(2).map(gaps).eq([11, 10, 11, 11, 9]));
                assert!(stars[6..].windows(2).map(gaps).eq([1, 1, 1, 1, 1, 1, 4]));
            }
        }
        assert!(visited.into_iter().all(|seen| seen));
    }

    #[test]
    fn palace_rotation_across_all_months_and_hours() {
        for month in 1..=12 {
            let lunar = LunarDate {
                year: 1983,
                month,
                day: 16,
                leap: false,
            };
            let mut life = (month + 1) % 12;
            let mut body = life;
            for hour in 0..12 {
                let chart = place(lunar, hour, NextMonth).unwrap();
                assert_eq!(chart.effective_month, month);
                assert_eq!((chart.life().branch, chart.body), (life, body));
                assert_eq!(life == body, hour == 0 || hour == 6);
                let mut branch = life;
                for palace in chart.palaces {
                    assert_eq!(palace.branch, branch);
                    // Gui year, Jia at Yin. Stems wrap after Hai.
                    assert_eq!(
                        palace.stem,
                        [0, 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9][usize::from(branch)]
                    );
                    branch = (branch + 11) % 12;
                }
                life = (life + 11) % 12;
                body = (body + 1) % 12;
            }
        }
    }

    #[test]
    fn a_leap_twelfth_month_must_not_infer_a_new_year() {
        let lunar = LunarDate {
            year: 2024,
            month: 12,
            day: 16,
            leap: true,
        };
        for policy in [NextMonth, SplitAfter15] {
            assert_eq!(place(lunar, 2, policy), Err(Error::LeapYearRollover));
        }
        assert_eq!(place(lunar, 2, KeepMonth).unwrap().effective_month, 12);
        let early = LunarDate { day: 15, ..lunar };
        assert_eq!(place(early, 2, SplitAfter15).unwrap().effective_month, 12);
    }
}
