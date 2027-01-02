//! Western signs of one birth: Sun, Moon, rising sign, Venus and Mars, tropical zodiac. Method: docs/WESTERN-SIGNS.md.
use super::Birth;
use crate::chinese::{delta_t_seconds, sun_longitude};

/// Families round a birth time, so a sign that changes within this many minutes is named with its neighbour.
const DOUBT_MIN: f64 = 15.0;
/// Error allowance of the Sun's short series, in degrees.
const SUN_ERROR: f64 = 0.02;

/// Signs count from Aries (0) to Pisces (11).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Sign {
    pub sign: u8,
    /// A neighbouring sign allowed by the time interval or longitude error.
    pub other: Option<u8>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Signs {
    pub sun: Sign,
    pub moon: Sign,
    /// None without a birth time.
    pub rising: Option<Sign>,
    /// Planet signs are available for civil years 1925 through 2045 only.
    pub venus: Option<Sign>,
    pub mars: Option<Sign>,
}

fn sin(degrees: f64) -> f64 {
    degrees.to_radians().sin()
}
fn cos(degrees: f64) -> f64 {
    degrees.to_radians().cos()
}

// Meeus, Astronomical Algorithms, 2nd edition, table 47.A: multiples of D, M, M', F and the sine
// coefficient of the longitude in millionths of a degree. Checked against JPL DE441 in the tests.
#[rustfmt::skip]
const MOON: [[i32; 5]; 59] = [
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069],
    [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595],
    [4, -1, -1, 0, 1215],
    [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810],
    [4, -1, -2, 0, 759],
    [0, 2, -1, 0, -713],
    [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691],
    [2, -1, 0, -2, 596],
    [4, 0, 1, 0, 549],
    [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520],
    [1, 0, -2, 0, -487],
    [2, 1, 0, -2, -399],
    [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351],
    [3, 0, -2, 0, -340],
    [4, 0, -3, 0, 330],
    [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323],
    [1, 1, -1, 0, 299],
    [2, 0, 3, 0, 294],
];

/// Apparent longitude of the Moon, ecliptic of date, for an instant in terrestrial time.
fn moon_longitude(jde: f64) -> f64 {
    let t = (jde - 2_451_545.0) / 36_525.0;
    let mean = 218.316_447_7 + 481_267.881_234_21 * t - 0.001_578_6 * t * t + t.powi(3) / 538_841.0;
    let d = 297.850_192_1 + 445_267.111_403_4 * t - 0.001_881_9 * t * t + t.powi(3) / 545_868.0;
    let m = 357.529_109_2 + 35_999.050_290_9 * t - 0.000_153_6 * t * t;
    let mp = 134.963_396_4 + 477_198.867_505_5 * t + 0.008_741_4 * t * t + t.powi(3) / 69_699.0;
    let f = 93.272_095_0 + 483_202.017_523_3 * t - 0.003_653_9 * t * t;
    let e = 1.0 - 0.002_516 * t - 0.000_007_4 * t * t;
    let series: f64 = MOON
        .iter()
        .map(|&[a, b, c, g, size]| {
            let angle = f64::from(a) * d + f64::from(b) * m + f64::from(c) * mp + f64::from(g) * f;
            f64::from(size) * e.powi(b.abs()) * sin(angle)
        })
        .sum::<f64>()
        + 3958.0 * sin(119.75 + 131.849 * t)
        + 1962.0 * sin(mean - f)
        + 318.0 * sin(53.09 + 479_264.29 * t);
    let node = 125.044_52 - 1_934.136_261 * t;
    let sun = 280.4665 + 36_000.77 * t;
    let nutation =
        -17.2 * sin(node) - 1.32 * sin(2.0 * sun) - 0.23 * sin(2.0 * mean) + 0.21 * sin(2.0 * node);
    (mean + series / 1e6 + nutation / 3600.0).rem_euclid(360.0)
}

// JPL, Approximate Positions of the Planets, Table 1 (1800–2050).
// J2000 elements and rates per Julian century: a (AU), e, I, L, perihelion and node (degrees).
type Orbit = [[f64; 6]; 2];
#[rustfmt::skip]
const EARTH_MOON: Orbit = [
    [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0],
];
#[rustfmt::skip]
const VENUS: Orbit = [
    [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255],
    [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
];
#[rustfmt::skip]
const MARS: Orbit = [
    [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
];

// Largest sampled Horizons errors, rounded up in degrees.
const VENUS_ERROR: f64 = 0.014_335;
const MARS_ERROR: f64 = 0.041_209;

fn heliocentric(orbit: &Orbit, t: f64) -> [f64; 3] {
    let [a, e, i, l, peri, node] = std::array::from_fn(|k| orbit[0][k] + orbit[1][k] * t);
    let m = (l - peri).to_radians();
    let mut anomaly = m;
    for _ in 0..4 {
        anomaly -= (anomaly - e * anomaly.sin() - m) / (1.0 - e * anomaly.cos());
    }
    let x = a * (anomaly.cos() - e);
    let y = a * (1.0 - e * e).sqrt() * anomaly.sin();
    let w = peri - node;
    let u = x * cos(w) - y * sin(w);
    let v = x * sin(w) + y * cos(w);
    [
        u * cos(node) - v * cos(i) * sin(node),
        u * sin(node) + v * cos(i) * cos(node),
        v * sin(i),
    ]
}

fn nutation(t: f64) -> f64 {
    (-17.2 * sin(125.04 - 1934.136 * t)
        - 1.32 * sin(2.0 * (280.4665 + 36_000.769_8 * t))
        - 0.23 * sin(2.0 * (218.316_447_7 + 481_267.881_234_21 * t)))
        / 3600.0
}

/// Apparent geocentric longitude of date. Approximate Earth by the Earth-Moon barycentre.
fn planet_longitude(orbit: &Orbit, jde: f64) -> f64 {
    let t = (jde - 2_451_545.0) / 36_525.0;
    let [ex, ey, ez] = heliocentric(&EARTH_MOON, t);
    let relative = |time| {
        let [x, y, z] = heliocentric(orbit, time);
        [x - ex, y - ey, z - ez]
    };
    // Retard the planet by one light travel time, keeping Earth at reception.
    let [x, y, z] = relative(t);
    let distance = (x * x + y * y + z * z).sqrt();
    let [x, y, _] = relative(t - distance * 0.005_775_518 / 36_525.0);
    let longitude = y.atan2(x).to_degrees();
    let sun = (-ey).atan2(-ex).to_degrees();
    let aberration = -0.00569 * cos(longitude - sun);
    (longitude + precession(t) + nutation(t) + aberration).rem_euclid(360.0)
}

/// IAU 2006 general precession in longitude, as in sky-times.ts.
fn precession(t: f64) -> f64 {
    (5_028.796_195 * t + 1.105_434_8 * t * t) / 3600.0
}

/// The degree of the ecliptic that rises in the east, for an instant in universal time.
fn ascendant(ut: f64, latitude: f64, longitude: f64) -> f64 {
    let days = ut - 2_451_545.0;
    let t = days / 36_525.0;
    let meridian = 280.460_618_37 + 360.985_647_366_29 * days + 0.000_387_933 * t * t + longitude;
    let tilt = 23.439_291 - 0.013_004_2 * t;
    cos(meridian)
        .atan2(-(sin(meridian) * cos(tilt) + latitude.to_radians().tan() * sin(tilt)))
        .to_degrees()
        .rem_euclid(360.0)
}

fn sign_of(longitude: f64) -> u8 {
    (longitude.rem_euclid(360.0) / 30.0) as u8 % 12
}

/// Latitude and longitude of the birth place in degrees. The clock is always the civil one.
pub fn signs(birth: Birth, latitude: f64, longitude: f64) -> Option<Signs> {
    if !(0.0..=8.0).contains(&latitude) || !(99.0..=120.0).contains(&longitude) {
        return None;
    }
    let (start, end) = birth.ut_interval();
    let later = delta_t_seconds(birth.date().year) / 86_400.0;
    let known = birth.minute().is_some();
    let doubt = if known { DOUBT_MIN / 1440.0 } else { 0.0 };
    let read = |margin: f64, at: &dyn Fn(f64) -> f64| {
        let begin = at(start - doubt);
        let finish = at(end + doubt);
        let first = sign_of(begin - margin);
        let last = sign_of(finish + margin);
        // A whole unknown day starts with its first sign. A known minute has a sign of its own.
        let sign = if known { sign_of(at(start)) } else { first };
        // Either endpoint can be the lower longitude during retrograde motion.
        let other = [
            last,
            first,
            sign_of(begin + margin),
            sign_of(finish - margin),
        ]
        .into_iter()
        .find(|&s| s != sign);
        Sign { sign, other }
    };
    let planet = |orbit: &Orbit, margin| {
        (1925..=2045)
            .contains(&birth.date().year)
            .then(|| read(margin, &|ut| planet_longitude(orbit, ut + later)))
    };
    Some(Signs {
        sun: read(SUN_ERROR, &|ut| sun_longitude(ut + later)),
        moon: read(0.0, &|ut| moon_longitude(ut + later)),
        venus: planet(&VENUS, VENUS_ERROR),
        mars: planet(&MARS, MARS_ERROR),
        rising: known.then(|| read(0.0, &|ut| ascendant(ut, latitude, longitude))),
    })
}

#[cfg(test)]
mod tests {
    use super::super::Region;
    use super::*;
    use crate::chinese::phase_jde;
    use crate::CivilDate;

    fn apart(a: f64, b: f64) -> f64 {
        ((a - b + 540.0).rem_euclid(360.0) - 180.0).abs()
    }
    fn birth(day: &str, minute: Option<u16>) -> Birth {
        Birth::new(
            CivilDate::parse(day).unwrap(),
            minute,
            Region::PeninsularMalaysia,
        )
        .unwrap()
    }

    #[test]
    fn planets_agree_with_horizons() {
        let table = include_str!("../../../../tests/fixtures/planets-jpl-1925-2045.csv");
        let (mut rows, mut venus, mut mars) = (0, 0.0_f64, 0.0_f64);
        for line in table.lines().filter(|l| !l.starts_with('#')).skip(1) {
            let mut cells = line.split(',');
            let date = CivilDate::parse(cells.next().unwrap()).unwrap();
            assert_eq!(
                date,
                CivilDate::new(1925, 1, 1).unwrap().add_days(73 * rows)
            );
            let jde = date.to_jdn() as f64 - 0.5 + delta_t_seconds(date.year) / 86_400.0;
            let mut error = |orbit| {
                apart(
                    planet_longitude(orbit, jde),
                    cells.next().unwrap().parse().unwrap(),
                )
            };
            venus = venus.max(error(&VENUS));
            mars = mars.max(error(&MARS));
            rows += 1;
        }
        println!("{rows} moments, degrees: Venus {venus:.10}, Mars {mars:.10}");
        assert_eq!(rows, 601);
        for (worst, margin) in [(venus, VENUS_ERROR), (mars, MARS_ERROR)] {
            assert!(worst <= margin && margin - worst < 1e-6 && margin <= 0.1);
        }
    }

    #[test]
    fn planet_range_and_retrograde_borders() {
        let at = |date, minute| signs(birth(date, minute), 1.49, 103.74).unwrap();
        for day in ["1924-12-31", "2046-01-01"] {
            let s = at(day, Some(720));
            assert_eq!((s.venus, s.mars), (None, None));
            assert!(s.rising.is_some());
        }
        for day in ["1925-01-01", "2045-12-31"] {
            let s = at(day, None);
            assert!(s.venus.is_some() && s.mars.is_some());
        }
        // Both pass into the preceding sign during the local day.
        assert_eq!(
            at("2025-03-27", None).venus,
            Some(Sign {
                sign: 0,
                other: Some(11)
            })
        );
        assert_eq!(
            at("2025-01-06", None).mars,
            Some(Sign {
                sign: 4,
                other: Some(3)
            })
        );
    }

    #[test]
    fn moon_and_sun_agree_with_jpl() {
        let table = include_str!("../../../../tests/fixtures/moon-sun-jpl-1900-2100.csv");
        let (mut rows, mut moon, mut sun) = (0, [0.0_f64; 2], 0.0_f64);
        for line in table
            .lines()
            .filter(|l| l.starts_with("tt") || l.starts_with("ut"))
        {
            let cells: Vec<&str> = line.split(',').collect();
            let [jd, want_moon, want_sun] = [1, 2, 3].map(|i| cells[i].parse::<f64>().unwrap());
            let universal = cells[0] == "ut";
            let year = CivilDate::from_jdn(jd.round() as i64).year;
            let jde = jd
                + if universal {
                    delta_t_seconds(year) / 86_400.0
                } else {
                    0.0
                };
            let worst = &mut moon[usize::from(universal)];
            *worst = worst.max(apart(moon_longitude(jde), want_moon) * 60.0);
            sun = sun.max(apart(sun_longitude(jde), want_sun) * 60.0);
            rows += 1;
        }
        println!(
            "{rows} moments, arcminutes: Moon TT {:.3}, UT {:.3}, Sun {sun:.3}",
            moon[0], moon[1]
        );
        assert_eq!(rows, 922);
        assert!(moon[0] < 0.4 && moon[1] < 0.4 && sun < SUN_ERROR * 60.0);
    }

    #[test]
    fn moon_phases_fall_where_the_two_lights_say() {
        for i in -4_900..4_900 {
            let k = f64::from(i) / 4.0;
            let jde = phase_jde(k);
            let gap = moon_longitude(jde) - sun_longitude(jde);
            assert!(apart(gap, 360.0 * k.rem_euclid(1.0)) < 0.03, "phase {k}");
        }
    }

    #[test]
    fn the_rising_degree_is_on_the_eastern_horizon() {
        for i in 0..4_000 {
            let ut = 2_415_021.0 + f64::from(i) * 18.351_7;
            let (lat, lon) = (
                1.3 + f64::from(i % 50) / 10.0,
                100.0 + f64::from(i % 160) / 10.0,
            );
            let point = ascendant(ut, lat, lon);
            let days = ut - 2_451_545.0;
            let tilt = 23.439_291 - 0.013_004_2 * days / 36_525.0;
            let declination = (sin(tilt) * sin(point)).asin().to_degrees();
            let right = (sin(point) * cos(tilt)).atan2(cos(point)).to_degrees();
            let hour = 280.460_618_37 + 360.985_647_366_29 * days + lon - right;
            let height =
                (sin(lat) * sin(declination) + cos(lat) * cos(declination) * cos(hour)).asin();
            assert!(
                height.to_degrees().abs() < 0.001 && sin(hour) < 0.0,
                "{ut} {height}"
            );
        }
    }

    /// Outside evidence for the clock, the sidereal time and the place together. The Sun's upper edge shows when its
    /// centre is still 0.83 degrees below the horizon, so the rising degree is about one degree behind the Sun.
    #[test]
    fn the_sun_rises_with_the_rising_degree() {
        let check = |ut: f64, year: i32, latitude: f64, longitude: f64, about: &str| {
            let sun = sun_longitude(ut + delta_t_seconds(year) / 86_400.0);
            let behind =
                (sun - ascendant(ut, latitude, longitude) + 540.0).rem_euclid(360.0) - 180.0;
            assert!((0.6..1.2).contains(&behind), "{about}: {behind}");
        };
        let minutes = |clock: &str| {
            clock[..2].parse::<u16>().unwrap() * 60 + clock[3..].parse::<u16>().unwrap()
        };
        // The sample is in UTC+8 for every year.
        let table = include_str!("../../../../tests/fixtures/rise-set-usno-sample.csv");
        let mut rows = 0;
        for line in table
            .lines()
            .filter(|l| l.starts_with("MY") || l.starts_with("SG"))
        {
            let c: Vec<&str> = line.split(',').collect();
            let [latitude, longitude] = [1, 2].map(|i| c[i].parse::<f64>().unwrap());
            let date = CivilDate::parse(c[3]).unwrap();
            let ut = date.to_jdn() as f64 - 0.5 + (f64::from(minutes(c[4])) - 480.0) / 1440.0;
            check(ut, date.year, latitude, longitude, line);
            rows += 1;
        }
        assert!(rows > 90);
        // The same service gave these in universal time (2026-12-29). They are written here in the civil time of
        // the place: +7:20 in 1938, +7:30 until the end of 1981, and +8 in Sabah.
        for (region, latitude, longitude, day, clock) in [
            (
                Region::PeninsularMalaysia,
                3.14,
                101.69,
                "1938-02-12",
                "06:47",
            ),
            (
                Region::PeninsularMalaysia,
                3.14,
                101.69,
                "1960-07-09",
                "06:40",
            ),
            (Region::Singapore, 1.29, 103.85, "1975-04-18", "06:30"),
            (Region::EastMalaysia, 5.98, 116.07, "1975-06-16", "06:02"),
            (
                Region::PeninsularMalaysia,
                3.14,
                101.69,
                "1975-10-03",
                "06:30",
            ),
            (Region::Singapore, 1.29, 103.85, "1981-12-31", "06:36"),
            (
                Region::PeninsularMalaysia,
                3.14,
                101.69,
                "1982-01-03",
                "07:19",
            ),
        ] {
            let date = CivilDate::parse(day).unwrap();
            let birth = Birth::new(date, Some(minutes(clock)), region).unwrap();
            check(birth.ut_interval().0, date.year, latitude, longitude, day);
        }
    }

    #[test]
    fn names_one_sign_and_its_neighbour_only_near_a_border() {
        let plain = |sign| Sign { sign, other: None };
        let one = signs(birth("1992-04-17", Some(870)), 3.14, 101.69).unwrap();
        assert_eq!(one.sun, plain(0));
        assert!(one.rising.is_some());
        let whole = signs(birth("1992-04-17", None), 3.14, 101.69).unwrap();
        assert_eq!((whole.sun, whole.rising), (plain(0), None));
        // Over a year of whole days the Sun changes sign on 12 of them, the Moon on about 160.
        let (mut sun, mut moon) = (0, 0);
        for i in 0..365 {
            let date = CivilDate::new(1993, 1, 1).unwrap().add_days(i);
            let day = signs(
                Birth::new(date, None, Region::Singapore).unwrap(),
                1.29,
                103.85,
            )
            .unwrap();
            for (s, n) in [(day.sun, &mut sun), (day.moon, &mut moon)] {
                *n += s.other.map_or(0, |o| {
                    assert_eq!(o, (s.sign + 1) % 12);
                    1
                });
            }
        }
        assert_eq!(sun, 12);
        assert!((155..165).contains(&moon), "{moon}");
        assert!(signs(birth("1992-04-17", None), 51.5, 101.69).is_none());
        assert!(signs(birth("1992-04-17", None), 3.14, f64::NAN).is_none());
    }
}
