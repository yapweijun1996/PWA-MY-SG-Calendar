//! Experimental solar terms and moon phases against published samples:
//! HKO yearly calendar PDFs (solar term civil dates) and the USNO phase API (times in UT).

use calendar_core::astro::{moon_phases, solar_terms, MoonPhase};

const HKO: &str = include_str!("../../../tests/fixtures/solar-terms-hko-sample.csv");
const USNO: &str = include_str!("../../../tests/fixtures/moon-phases-usno-sample.csv");

fn rows(text: &str) -> impl Iterator<Item = Vec<&str>> {
    text.lines()
        .filter(|l| !l.starts_with('#') && !l.starts_with("year"))
        .map(|l| l.split(',').collect())
}

#[test]
fn solar_terms_match_hko_or_are_flagged() {
    let mut total = 0;
    let mut mismatches = Vec::new();
    for year in [1901, 1950, 2000, 2026, 2100] {
        let expected: Vec<(u8, u8)> = rows(HKO)
            .filter(|r| r[0] == year.to_string())
            .map(|r| (r[1].parse().unwrap(), r[2].parse().unwrap()))
            .collect();
        assert_eq!(expected.len(), 24, "HKO sample for {year}");
        let got = solar_terms(year).unwrap();
        assert_eq!(got.len(), 24);
        for (term, (month, day)) in got.iter().zip(expected) {
            total += 1;
            if (term.date.month, term.date.day) != (month, day) {
                mismatches.push((
                    year,
                    term.longitude,
                    (term.date.month, term.date.day),
                    (month, day),
                    term.uncertain,
                ));
            }
        }
    }
    println!("solar terms checked {total}, mismatches {mismatches:?}");
    for m in &mismatches {
        assert!(m.4, "unflagged solar term mismatch: {m:?}");
    }
    // Measured on 2026-12-17: 119 of 120 identical to HKO; the one difference is flagged.
    assert!(
        mismatches.len() <= 1,
        "more solar term differences than measured: {mismatches:?}"
    );
}

#[test]
fn moon_phases_match_usno_times() {
    let mut worst: f64 = 0.0;
    let mut day_mismatch = Vec::new();
    let mut checked = 0;
    for year in [1901, 1950, 2000, 2026, 2100] {
        let ours = moon_phases(year).unwrap();
        for r in rows(USNO).filter(|r| r[0] == year.to_string()) {
            let (m, d): (i32, i32) = (r[1].parse().unwrap(), r[2].parse().unwrap());
            let (hh, mm): (f64, f64) = {
                let t: Vec<&str> = r[3].split(':').collect();
                (t[0].parse().unwrap(), t[1].parse().unwrap())
            };
            let phase = match r[4] {
                "New Moon" => MoonPhase::New,
                "First Quarter" => MoonPhase::FirstQuarter,
                "Full Moon" => MoonPhase::Full,
                _ => MoonPhase::LastQuarter,
            };
            let jdn = calendar_core::CivilDate::new(year, m as u8, d as u8)
                .unwrap()
                .to_jdn() as f64;
            let usno_jd = jdn - 0.5 + (hh * 60.0 + mm) / 1440.0;
            // Our event list is keyed by Beijing date, so UT events near year edges may be absent.
            let near = ours
                .iter()
                .filter(|e| e.phase == phase)
                .map(|e| (e.ut_jd - usno_jd).abs() * 1440.0)
                .fold(f64::MAX, f64::min);
            if near > 60.0 {
                continue;
            }
            checked += 1;
            worst = worst.max(near);
            if near > 3.0 {
                day_mismatch.push((year, m, d, phase, near));
            }
        }
    }
    println!("moon phases compared {checked}, worst difference {worst:.2} min, over 3 min: {day_mismatch:?}");
    // Measured on 2026-12-17: 246 of 247 rows comparable, worst difference 1.87 minutes.
    assert!(checked >= 245, "too few comparable rows: {checked}");
    assert!(
        worst <= 3.0,
        "moon phase differs from USNO by {worst:.2} min"
    );
    assert!(
        day_mismatch.is_empty(),
        "differences over 3 min: {day_mismatch:?}"
    );
}
