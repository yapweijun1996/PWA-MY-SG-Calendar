//! Opt-in native research with synthetic examples. No storage, I/O or public WASM ABI.
//! Rules and limitations: docs/PERSONAL-CHARTS-RESEARCH.md.

pub mod bazi;
pub mod lunar;
mod time;
pub mod western;
pub mod ziwei;

pub use time::{Birth, InputError, Region, FIRST_YEAR, LAST_YEAR, TZDB_VERSION};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Element {
    Wood,
    Fire,
    Earth,
    Metal,
    Water,
}

impl Element {
    /// Only for a validated, zero-based heavenly stem.
    fn from_stem(stem: u8) -> Self {
        use Element::*;
        [Wood, Fire, Earth, Metal, Water][usize::from(stem / 2)]
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LunarError {
    InvalidDate,
    OutsideRange,
    Unavailable,
    Uncertain,
}

/// A computed lunar date. The original leap flag survives any later chart convention.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct LunarDate {
    year: i32,
    month: u8,
    day: u8,
    leap: bool,
}

impl LunarDate {
    pub fn year(self) -> i32 {
        self.year
    }
    pub fn month(self) -> u8 {
        self.month
    }
    pub fn day(self) -> u8 {
        self.day
    }
    pub fn leap(self) -> bool {
        self.leap
    }
}
