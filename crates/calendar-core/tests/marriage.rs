use calendar_core::tong_sheng::markers::{Marker::*, MarkerEngine, Outcome};
use calendar_core::tong_sheng::marriage::{
    Activity::*, Blanket, Decision, Deletion, Error, Grade, Policy, Reason, Relief, Restriction,
    ACTIVITIES,
};
use calendar_core::tong_sheng::pillars::{Error as SolarError, Method, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn twelve_grade_and_virtue_intersections() {
    use Grade::*;
    use Policy::*;
    for (grade, plain, virtue) in [
        (Upper, PreferFavour, PreferFavour),
        (UpperMiddle, Balance, PreferFavour),
        (Middle, PreferAvoid, PreferFavour),
        (LowerMiddle, PreferAvoid, Balance),
        (Lower, Blanket, PreferAvoid),
        (Bottom, Blanket, Blanket),
    ] {
        assert_eq!(grade.policy(false), plain);
        assert_eq!(grade.policy(true), virtue);
    }
}

#[test]
fn february_reversals_retain_the_causes_not_a_library_vote() {
    let calendar = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let get = |text| engine.marriage_on_date(&calendar, date(text)).unwrap();
    let li_chun = get("2026-02-04");
    assert_eq!(li_chun.comparison.grade, Some(Grade::Middle));
    assert!(li_chun.comparison.controlling.has(TianLi));
    assert_eq!(li_chun.trace(Wedding).result.decision, Decision::Avoid);
    for text in ["2026-02-05", "2026-02-17"] {
        let a = get(text);
        assert!(a.hits.has(SanHe) && a.hits.has(TianXi) && a.hits.has(YueYan));
        let wedding = a.trace(Wedding);
        assert!(wedding.retained.has(YueYan));
        assert_eq!(wedding.result.decision, Decision::Avoid);
        assert_eq!(wedding.result.reason, Reason::Persistent);
    }
    assert_eq!(get("2026-02-05").comparison.policy, Policy::PreferAvoid);
    let new_year = get("2026-02-17");
    assert!(new_year.comparison.virtues.has(TianDeHe));
    assert_eq!(new_year.comparison.policy, Policy::PreferFavour);
    assert!(!new_year.trace(Bed).retained.has(YueYan));
}

#[test]
fn linked_omission_preserves_the_original_and_never_supplies_a_favour() {
    let calendar = SolarCalendar::build().unwrap();
    let a = MarkerEngine::default()
        .marriage_on_date(&calendar, date("2026-02-12"))
        .unwrap();
    assert!(a.comparison.controlling.has(PingRi));
    assert!(a.comparison.controlling.has(YueXing));
    assert_eq!(a.comparison.policy, Policy::Balance);
    assert_eq!(a.trace(Alliance).base.reason, Reason::Balanced);
    assert_eq!(a.trace(Wedding).result.reason, Reason::Balanced);
    let cap = a.trace(Capping);
    assert_eq!(cap.base.decision, Decision::Avoid);
    assert_eq!(cap.result.decision, Decision::NotListed);
    assert_eq!(cap.result.reason, Reason::Linked(Alliance));
    assert!(cap.candidates.adverse.has(PingRi));
}

#[test]
fn named_exceptions_and_blankets_are_not_per_activity_votes() {
    let calendar = SolarCalendar::build().unwrap();
    let get = |text| {
        MarkerEngine::default()
            .marriage_on_date(&calendar, date(text))
            .unwrap()
    };
    let waste = get("2026-02-15");
    assert_eq!(
        waste.exceptions.blanket,
        Some(Blanket::AllAvoid(Restriction::WasteOnBreak))
    );
    assert_eq!(waste.trace(Wedding).result.decision, Decision::Blanket);
    let lower = get("2026-02-08");
    assert_eq!(
        lower.exceptions.blanket,
        Some(Blanket::AllAvoid(Restriction::Grade))
    );
    let meeting = get("2026-03-01");
    assert_eq!(
        meeting.exceptions.blanket,
        Some(Blanket::AllAvoid(Restriction::MajorMeeting))
    );
    let relief = get("2026-04-30"); // Jia Xu, check against solar month, not the lunar label.
    assert_ne!(
        relief.exceptions.blanket,
        Some(Blanket::NoTaboos(Relief::NamedDay))
    );
    let wish = get("2026-03-02");
    assert!(wish.trace(Wedding).lifted.has(SiQiong));
    assert!(wish.trace(Wedding).retained.has(HaiRi));
    assert_eq!(wish.trace(Wedding).result.decision, Decision::Avoid);
    let excluded = get("2028-08-01");
    assert!(matches!(
        excluded.facts.trace(BuJiang).unwrap().outcome,
        Outcome::Suppressed(_)
    ));
    assert_eq!(excluded.exceptions.deletion, Some(Deletion::ZhuZhen));
    assert!(excluded.trace(Wedding).candidates.favourable.has(TianYuan));
    assert_ne!(excluded.trace(Wedding).result.decision, Decision::Favour);
}

#[test]
fn withdrawal_invalid_dates_and_jie_uncertainty_do_not_become_empty_results() {
    let calendar = SolarCalendar::build().unwrap();
    let mut engine = MarkerEngine::default();
    let day = date("2026-02-04");
    let crossing = calendar
        .on_date(day)
        .unwrap()
        .month
        .unwrap()
        .start
        .term
        .ut_jd;
    assert_eq!(
        engine.marriage_at_ut(&calendar, crossing),
        Err(Error::Solar(SolarError::UncertainBoundary))
    );
    let before = engine.marriage_at_ut(&calendar, crossing - 0.05).unwrap();
    let after = engine.marriage_at_ut(&calendar, crossing + 0.05).unwrap();
    assert_eq!(before.facts.day, after.facts.day);
    assert_eq!(before.facts.method, Method::JieInstantV1);
    assert_eq!(before.trace(Wedding).result.decision, Decision::Favour);
    assert_eq!(after.trace(Wedding).result.decision, Decision::Avoid);
    let mut invalid = day;
    invalid.day = 29;
    assert_eq!(
        engine.marriage_on_date(&calendar, invalid),
        Err(Error::Solar(SolarError::InvalidDate))
    );
    assert_eq!(
        engine.marriage_at_ut(&calendar, f64::NAN),
        Err(Error::Solar(SolarError::InvalidInstant))
    );
    for text in ["2025-12-31", "2029-01-01"] {
        assert_eq!(
            engine.marriage_on_date(&calendar, date(text)),
            Err(Error::Solar(SolarError::OutsideRange))
        );
    }
    engine.withdraw(YueYan);
    assert_eq!(
        engine.marriage_on_date(&calendar, day),
        Err(Error::Withdrawn(YueYan))
    );
    assert_eq!(
        engine.marriage_at_ut(&calendar, crossing + 0.05),
        Err(Error::Withdrawn(YueYan))
    );
    assert_eq!(after.trace(Wedding).result.decision, Decision::Avoid);
}

#[test]
fn monthly_scope_is_complete_for_each_pilot_date_without_annual_inference() {
    let calendar = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let start = date("2026-01-01");
    let mut grades = [false; 6];
    let mut named = false;
    let sample = ["2027-02-06", "2028-06-22", "2028-06-23", "2028-07-01"].map(date);
    for n in 0..1096 {
        let civil = start.add_days(n);
        let assessment = engine
            .marriage_on_date(&calendar, civil)
            .unwrap_or_else(|e| panic!("{civil}: {e:?}"));
        assert_eq!(assessment.facts.date, civil);
        assert_ne!(
            assessment.trace(Wedding).result.decision,
            Decision::Conflict,
            "{civil}"
        );
        if let Some(g) = assessment.comparison.grade {
            grades[g as usize] = true;
        }
        for activity in ACTIVITIES {
            let t = assessment.trace(activity);
            match t.result.decision {
                Decision::Favour => assert!(!t.candidates.favourable.is_empty()),
                Decision::Avoid => assert!(!t.candidates.adverse.is_empty()),
                Decision::Blanket => assert!(matches!(
                    assessment.exceptions.blanket,
                    Some(Blanket::AllAvoid(_))
                )),
                Decision::NotListed => assert!(
                    t.retained.is_empty()
                        || matches!(assessment.exceptions.blanket, Some(Blanket::NoTaboos(_)))
                ),
                Decision::Conflict => assert_eq!(t.result.reason, Reason::Conflict),
            }
            if let Some(Blanket::NoTaboos(Relief::NamedDay)) = assessment.exceptions.blanket {
                named = true;
                assert!(!matches!(
                    t.result.decision,
                    Decision::Avoid | Decision::Blanket
                ));
            }
        }
        if sample.contains(&civil) {
            let noon = engine
                .marriage_at_ut(&calendar, civil.to_jdn() as f64 - 1.0 / 3.0)
                .unwrap();
            assert_eq!(assessment.trace(Wedding), noon.trace(Wedding));
        }
    }
    assert_eq!(grades, [true; 6]);
    assert!(named);
}
