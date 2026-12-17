//! Experimental solar terms and moon phases against published samples:
//! HKO yearly calendar PDFs (solar term civil dates) and the USNO phase API (times in UT).

use calendar_core::astro::{moon_phases, solar_terms, MoonPhase};

const HKO: &str = include_str!("../../../tests/fixtures/solar-terms-hko-sample.csv");
const USNO: &str = include_str!("../../../tests/fixtures/moon-phases-usno-1900-2100.csv");
const SEASONS: &str = include_str!("../../../tests/fixtures/seasons-usno-1900-2100.csv");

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

fn parse_ut(year: i32, month: u8, day: u8, hhmm: &str) -> f64 {
    let t: Vec<&str> = hhmm.split(':').collect();
    let (hh, mm): (f64, f64) = (t[0].parse().unwrap(), t[1].parse().unwrap());
    let jdn = calendar_core::CivilDate::new(year, month, day)
        .unwrap()
        .to_jdn() as f64;
    jdn - 0.5 + (hh * 60.0 + mm) / 1440.0
}

#[test]
fn moon_phases_match_usno_for_every_year() {
    let mut worst: f64 = 0.0;
    let mut over = Vec::new();
    let mut checked = 0;
    let mut by_year: std::collections::BTreeMap<i32, Vec<calendar_core::astro::MoonEvent>> =
        Default::default();
    for year in 1900..=2100 {
        by_year.insert(year, moon_phases(year).unwrap());
    }
    for r in rows(USNO) {
        let year: i32 = r[0].parse().unwrap();
        let (m, d): (u8, u8) = (r[1].parse().unwrap(), r[2].parse().unwrap());
        let phase = match r[4] {
            "New Moon" => MoonPhase::New,
            "First Quarter" => MoonPhase::FirstQuarter,
            "Full Moon" => MoonPhase::Full,
            _ => MoonPhase::LastQuarter,
        };
        let usno_jd = parse_ut(year, m, d, r[3]);
        // Beijing-year lists can miss a UT event at a year edge, so search the neighbours too.
        let near = [year - 1, year, year + 1]
            .iter()
            .filter_map(|y| by_year.get(y))
            .flatten()
            .filter(|e| e.phase == phase)
            .map(|e| (e.ut_jd - usno_jd).abs() * 1440.0)
            .fold(f64::MAX, f64::min);
        checked += 1;
        worst = worst.max(near);
        if near > 3.0 {
            over.push((year, m, d, phase, near));
        }
    }
    println!(
        "moon phases compared {checked}, worst difference {worst:.2} min, over 3 min: {}",
        over.len()
    );
    assert!(checked > 9_900, "too few rows: {checked}");
    assert!(
        over.is_empty(),
        "differences over 3 min: {:?}",
        &over[..over.len().min(10)]
    );
}

#[test]
fn equinoxes_and_solstices_match_usno_for_every_year() {
    let mut worst: f64 = 0.0;
    let mut over = Vec::new();
    let mut checked = 0;
    // The API also lists perihelion and aphelion, which are not solar terms.
    for r in rows(SEASONS).filter(|r| r[4] == "Equinox" || r[4] == "Solstice") {
        let year: i32 = r[0].parse().unwrap();
        let (m, d): (u8, u8) = (r[1].parse().unwrap(), r[2].parse().unwrap());
        let longitude: u16 = match m {
            3 => 0,
            6 => 90,
            9 => 180,
            12 => 270,
            _ => panic!("unexpected month {m}"),
        };
        let usno_jd = parse_ut(year, m, d, r[3]);
        let term = solar_terms(year)
            .unwrap()
            .into_iter()
            .find(|t| t.longitude == longitude)
            .unwrap();
        let diff = (term.ut_jd - usno_jd).abs() * 1440.0;
        checked += 1;
        worst = worst.max(diff);
        if diff > 20.0 {
            over.push((year, longitude, diff));
        }
    }
    println!(
        "equinox/solstice compared {checked}, worst difference {worst:.2} min, over 20 min: {}",
        over.len()
    );
    assert_eq!(checked, 804);
    assert!(
        over.is_empty(),
        "differences over 20 min: {:?}",
        &over[..over.len().min(10)]
    );
}

#[test]
fn moon_phases_are_ordered_and_cycle_without_gaps() {
    let order = [
        MoonPhase::New,
        MoonPhase::FirstQuarter,
        MoonPhase::Full,
        MoonPhase::LastQuarter,
    ];
    let mut previous: Option<(i32, MoonPhase, i64)> = None;
    for year in 1900..=2100 {
        let events = moon_phases(year).unwrap();
        assert!(
            (48..=51).contains(&events.len()),
            "{year}: {} phases",
            events.len()
        );
        for e in events {
            assert_eq!(e.date.year, year);
            if let Some((_, last, jdn)) = previous {
                let expected = order[(order.iter().position(|p| *p == last).unwrap() + 1) % 4];
                assert_eq!(
                    e.phase, expected,
                    "{year}: phase sequence broke at {:?}",
                    e.date
                );
                assert!(e.date.to_jdn() >= jdn, "{year}: not in date order");
            }
            previous = Some((year, e.phase, e.date.to_jdn()));
        }
    }
    assert!(solar_terms(1899).is_none() && solar_terms(2101).is_none());
    assert!(moon_phases(1899).is_none() && moon_phases(2101).is_none());
}

const JPL: &str = include_str!("../../../tests/fixtures/solar-terms-jpl-1900-2100.csv");

#[test]
fn all_solar_terms_match_jpl_ephemeris_for_every_year() {
    let mut by_year: std::collections::BTreeMap<i32, Vec<calendar_core::astro::SolarTerm>> =
        Default::default();
    for year in 1900..=2100 {
        by_year.insert(year, solar_terms(year).unwrap());
    }
    let (mut worst, mut worst_at, mut checked, mut over) = (0.0_f64, (0, 0), 0, Vec::new());
    for r in rows(JPL) {
        let year: i32 = r[0].parse().unwrap();
        let longitude: u16 = r[1].parse().unwrap();
        let reference: f64 = r[2].parse().unwrap();
        let term = by_year[&year]
            .iter()
            .find(|t| t.longitude == longitude)
            .unwrap();
        let diff = (term.ut_jd - reference).abs() * 1440.0;
        checked += 1;
        if diff > worst {
            worst = diff;
            worst_at = (year, longitude);
        }
        if diff > 20.0 {
            over.push((year, longitude, diff));
        }
    }
    println!("solar terms vs JPL: {checked} compared, worst {worst:.2} min at {worst_at:?}, over 20 min: {}", over.len());
    assert_eq!(checked, 4824);
    assert!(
        over.is_empty(),
        "differences over 20 min: {:?}",
        &over[..over.len().min(10)]
    );
}

#[test]
fn every_solar_term_date_that_differs_from_jpl_is_flagged_uncertain() {
    let (mut differing, mut flagged_total, mut checked) = (0, 0, 0);
    for r in rows(JPL) {
        let year: i32 = r[0].parse().unwrap();
        let longitude: u16 = r[1].parse().unwrap();
        let reference: f64 = r[2].parse().unwrap();
        let term = solar_terms(year)
            .unwrap()
            .into_iter()
            .find(|t| t.longitude == longitude)
            .unwrap();
        // Beijing civil day of the reference instant (UT1 is within a second of UTC for this purpose).
        let reference_day = (reference + 0.5 + 8.0 / 24.0).floor() as i64;
        checked += 1;
        if term.uncertain {
            flagged_total += 1;
        }
        if term.date.to_jdn() != reference_day {
            differing += 1;
            assert!(
                term.uncertain,
                "{year} longitude {longitude}: date differs from JPL but is not flagged"
            );
        }
    }
    println!("checked {checked}; dates differing from JPL {differing}; flagged uncertain {flagged_total}");
}
