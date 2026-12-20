//! Date-only (civil) arithmetic. No time zone is involved.

/// A proleptic Gregorian calendar date without a time zone.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct CivilDate {
    pub year: i32,
    pub month: u8,
    pub day: u8,
}

fn is_leap(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

fn days_in_month(year: i32, month: u8) -> u8 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        _ if is_leap(year) => 29,
        _ => 28,
    }
}

impl CivilDate {
    /// Returns `None` for an impossible date such as 2027-02-29.
    pub fn new(year: i32, month: u8, day: u8) -> Option<Self> {
        if !(1..=12).contains(&month) || day == 0 || day > days_in_month(year, month) {
            return None;
        }
        Some(Self { year, month, day })
    }

    /// Parses strict `YYYY-MM-DD`.
    pub fn parse(text: &str) -> Option<Self> {
        let mut parts = text.split('-');
        let (y, m, d) = (parts.next()?, parts.next()?, parts.next()?);
        if parts.next().is_some() || y.len() != 4 || m.len() != 2 || d.len() != 2 {
            return None;
        }
        // Integer parsing alone also accepts a leading '+', e.g. 2026-+2-04.
        if ![y, m, d]
            .iter()
            .all(|part| part.bytes().all(|b| b.is_ascii_digit()))
        {
            return None;
        }
        Self::new(y.parse().ok()?, m.parse().ok()?, d.parse().ok()?)
    }

    /// Julian Day Number of this civil date (the integer day count).
    pub fn to_jdn(self) -> i64 {
        let (y, m, d) = (
            i64::from(self.year),
            i64::from(self.month),
            i64::from(self.day),
        );
        let a = (14 - m) / 12;
        let y2 = y + 4800 - a;
        let m2 = m + 12 * a - 3;
        d + (153 * m2 + 2) / 5 + 365 * y2 + y2 / 4 - y2 / 100 + y2 / 400 - 32045
    }

    pub fn from_jdn(jdn: i64) -> Self {
        let a = jdn + 32044;
        let b = (4 * a + 3) / 146_097;
        let c = a - 146_097 * b / 4;
        let d = (4 * c + 3) / 1461;
        let e = c - 1461 * d / 4;
        let m = (5 * e + 2) / 153;
        Self {
            year: (100 * b + d - 4800 + m / 10) as i32,
            month: (m + 3 - 12 * (m / 10)) as u8,
            day: (e - (153 * m + 2) / 5 + 1) as u8,
        }
    }

    pub fn add_days(self, days: i64) -> Self {
        Self::from_jdn(self.to_jdn() + days)
    }

    /// 0 = Sunday ... 6 = Saturday.
    pub fn weekday(self) -> u8 {
        ((self.to_jdn() + 1).rem_euclid(7)) as u8
    }
}

impl std::fmt::Display for CivilDate {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{:04}-{:02}-{:02}", self.year, self.month, self.day)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_impossible_dates() {
        assert!(CivilDate::new(2027, 2, 29).is_none());
        assert!(CivilDate::new(2028, 2, 29).is_some());
        assert!(CivilDate::new(2100, 2, 29).is_none());
        for text in [
            "2027-2-6",
            "+026-02-04",
            "2026-+2-04",
            "2026-02-+4",
            "2026-02-04T23:00",
        ] {
            assert!(CivilDate::parse(text).is_none(), "{text}");
        }
        assert_eq!(CivilDate::parse("2027-02-06").unwrap().weekday(), 6);
    }

    #[test]
    fn jdn_round_trips_over_two_centuries() {
        let start = CivilDate::new(1900, 1, 1).unwrap().to_jdn();
        for j in start..start + 73_000 {
            assert_eq!(CivilDate::from_jdn(j).to_jdn(), j);
        }
        assert_eq!(CivilDate::new(2000, 1, 1).unwrap().to_jdn(), 2_451_545);
    }
}
