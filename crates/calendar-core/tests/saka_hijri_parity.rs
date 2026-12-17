use calendar_core::{hijri_date, saka_date, CivilDate};

const FIXTURE: &str = include_str!("../../../tests/fixtures/saka-hijri-parity.csv");

#[test]
fn matches_typescript_reference_fixture() {
    let mut checked = 0;
    for line in FIXTURE
        .lines()
        .filter(|l| !l.starts_with('#') && !l.is_empty())
    {
        let p: Vec<&str> = line.split(',').collect();
        let date = CivilDate::parse(p[0]).unwrap();
        let saka = saka_date(date).expect("supported");
        assert_eq!(
            (saka.year, saka.month, saka.day),
            (
                p[1].parse().unwrap(),
                p[2].parse().unwrap(),
                p[3].parse().unwrap()
            ),
            "saka {}",
            p[0]
        );
        let hijri = hijri_date(date).expect("supported");
        assert_eq!(
            (hijri.year, hijri.month, hijri.day),
            (
                p[4].parse().unwrap(),
                p[5].parse().unwrap(),
                p[6].parse().unwrap()
            ),
            "hijri {}",
            p[0]
        );
        checked += 1;
    }
    assert!(checked > 3000, "fixture unexpectedly small: {checked}");
}
