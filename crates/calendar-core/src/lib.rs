//! Pure Rust calendar computations, without browser or I/O dependencies.
//! The app uses astronomy through WASM. Its calendar adapters and D60 remain TypeScript.

pub mod astro;
pub mod chinese;
pub mod civil;
pub mod hijri;
#[cfg(feature = "personal-research")]
pub mod personal;
pub mod saka;
pub mod tong_sheng;

pub use chinese::{BuildError, LunarDay, LunarTable, METHOD};
pub use civil::CivilDate;
pub use hijri::{hijri_date, HijriDate};
pub use saka::{saka_date, SakaDate};
