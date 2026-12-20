//! C2 local two-hour intervals for the fixed +08:00 research window.
//! This defines civil intervals only: no hour stem, verdict, or personal result.

pub const METHOD: &str = "local-hour-branch/v1";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ZiHalf {
    /// 00:00–00:59 on the current civil date.
    Early,
    /// 23:00–23:59 on the current civil date.
    Late,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct HourInterval {
    /// Zero-based earthly branch (子 = 0).
    pub branch: u8,
    /// Inclusive local minute of day (0 = 00:00).
    pub start_minute: u16,
    /// Exclusive local minute of day (1440 = 24:00).
    pub end_minute: u16,
    /// Distinguishes the two civil-day halves of 子; None for other branches.
    pub zi_half: Option<ZiHalf>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HourError {
    InvalidMinute,
}

/// Resolve a local civil minute of day (0–1439) to its half-open two-hour interval.
/// Day changes at civil midnight; both halves of 子 belong to their respective civil date.
pub fn at_local_minute(minute: u16) -> Result<HourInterval, HourError> {
    if minute >= 1440 {
        return Err(HourError::InvalidMinute);
    }
    let branch = (((minute + 60) / 120) % 12) as u8;
    if branch == 0 {
        let (start_minute, end_minute, zi_half) = if minute < 60 {
            (0, 60, ZiHalf::Early)
        } else {
            (1380, 1440, ZiHalf::Late)
        };
        return Ok(HourInterval {
            branch,
            start_minute,
            end_minute,
            zi_half: Some(zi_half),
        });
    }
    let start_minute = u16::from(branch) * 120 - 60;
    Ok(HourInterval {
        branch,
        start_minute,
        end_minute: start_minute + 120,
        zi_half: None,
    })
}
