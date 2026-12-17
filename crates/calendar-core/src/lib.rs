//! Experimental calendar computation core. Pure Rust, no browser or I/O dependency.
//!
//! Status: PROPOSED/EXPERIMENTAL (see docs/ARCHITECTURE.md). Not used by the app.
//! The TypeScript domain in `app/src/domain/` remains the shipped implementation.

pub mod astro;
pub mod chinese;
pub mod civil;
pub mod hijri;
pub mod saka;

pub use chinese::{BuildError, LunarDay, LunarTable, METHOD};
pub use civil::CivilDate;
pub use hijri::{hijri_date, HijriDate};
pub use saka::{saka_date, SakaDate};
