use crate::CivilDate;

pub use crate::astro::{FIRST_YEAR, LAST_YEAR};
pub const TZDB_VERSION: &str = "2025b";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Region {
    Singapore,
    PeninsularMalaysia,
    EastMalaysia,
}

impl Region {
    pub fn zone_id(self) -> &'static str {
        match self {
            Self::Singapore => "Asia/Singapore",
            Self::PeninsularMalaysia => "Asia/Kuala_Lumpur",
            Self::EastMalaysia => "Asia/Kuching",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum InputError {
    InvalidDate,
    OutsideRange,
    InvalidMinute,
    NonexistentTime,
    AmbiguousTime,
    TransitionDay,
}

// tzdb 2025b asia (Singapore, Kuching, NBorneo) and backzone (Kuala Lumpur).
// Each transition is expressed on the wall clock *before* the change. All
// offsets are seconds east of UT. See docs/CHART-RANGE.md for assumptions.
fn local_offset(date: CivilDate, minute: Option<u16>, region: Region) -> Result<i32, InputError> {
    let midnight = date.to_jdn() * 86_400;
    let start = midnight + i64::from(minute.unwrap_or(0)) * 60;
    let end = start + if minute.is_some() { 60 } else { 86_400 };
    let mut offset = match region {
        Region::Singapore => 6 * 3600 + 55 * 60 + 25,
        Region::PeninsularMalaysia => 6 * 3600 + 46 * 60 + 46,
        Region::EastMalaysia => 7 * 3600 + 21 * 60 + 20,
    };
    let mut change = |year, month, day, wall_min: i32, after: i32| {
        let old_wall =
            CivilDate::new(year, month, day).unwrap().to_jdn() * 86_400 + i64::from(wall_min) * 60;
        let new_wall = old_wall + i64::from(after - offset);
        if start >= old_wall.max(new_wall) {
            offset = after;
        } else if end > old_wall.min(new_wall) {
            // Reject even partial overlap (e.g. a sub-minute LMT transition).
            return Err(if minute.is_none() {
                InputError::TransitionDay
            } else if new_wall > old_wall {
                InputError::NonexistentTime
            } else {
                InputError::AmbiguousTime
            });
        }
        Ok(())
    };
    match region {
        Region::Singapore | Region::PeninsularMalaysia => {
            if region == Region::PeninsularMalaysia {
                change(1901, 1, 1, 0, 6 * 3600 + 55 * 60 + 25)?;
            }
            change(1905, 6, 1, 0, 7 * 3600)?;
            change(1933, 1, 1, 0, 7 * 3600 + 20 * 60)?;
            change(1941, 9, 1, 0, 7 * 3600 + 30 * 60)?;
            change(1942, 2, 16, 0, 9 * 3600)?;
            change(1945, 9, 12, 0, 7 * 3600 + 30 * 60)?;
            // 16:00 UT on 31 December, still 23:30 on the old clock.
            change(1981, 12, 31, 23 * 60 + 30, 8 * 3600)?;
        }
        Region::EastMalaysia => {
            change(1926, 3, 1, 0, 7 * 3600 + 30 * 60)?;
            change(1933, 1, 1, 0, 8 * 3600)?;
            for year in 1935..=1941 {
                change(year, 9, 14, 0, 8 * 3600 + 20 * 60)?;
                change(year, 12, 14, 0, 8 * 3600)?;
            }
            change(1942, 2, 16, 0, 9 * 3600)?;
            change(1945, 9, 12, 0, 8 * 3600)?;
        }
    }
    Ok(offset)
}

/// A checked local civil label. None denotes the entire local day.
/// Intentionally lacks Debug so diagnostics cannot print the input by default.
#[derive(Clone, Copy, PartialEq, Eq)]
pub struct Birth {
    date: CivilDate,
    minute: Option<u16>,
    region: Region,
    offset_seconds: i32,
}

impl Birth {
    pub fn new(date: CivilDate, minute: Option<u16>, region: Region) -> Result<Self, InputError> {
        CivilDate::new(date.year, date.month, date.day).ok_or(InputError::InvalidDate)?;
        if !(FIRST_YEAR..=LAST_YEAR).contains(&date.year) {
            return Err(InputError::OutsideRange);
        }
        if minute.is_some_and(|m| m >= 1440) {
            return Err(InputError::InvalidMinute);
        }
        Ok(Self {
            date,
            minute,
            region,
            offset_seconds: local_offset(date, minute, region)?,
        })
    }

    pub fn date(self) -> CivilDate {
        self.date
    }
    pub fn minute(self) -> Option<u16> {
        self.minute
    }
    pub fn region(self) -> Region {
        self.region
    }
    pub fn offset_seconds(self) -> i32 {
        self.offset_seconds
    }

    /// Half-open UT Julian days. Convert endpoints separately so consecutive
    /// minutes meet exactly. The term comparison owns the UTC/UT1 allowance.
    pub fn ut_interval(self) -> (f64, f64) {
        let (start, end) = self.minute.map_or((0, 1440), |m| (m, m + 1));
        let midnight = self.date.to_jdn() * 86_400 - 43_200 - i64::from(self.offset_seconds);
        let jd = |minute| (midnight + i64::from(minute) * 60) as f64 / 86_400.0;
        (jd(start), jd(end))
    }
}
