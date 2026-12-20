use calendar_core::tong_sheng::{
    activities::{self, Activity::*, Assessment, Rule, Unavailable, ACTIVITIES},
    markers::{Marker::*, MarkerEngine},
    marriage::{self, Activity as Linked, Decision, Error, Extra::*, Omission, Reason},
    pillars::{Error as SolarError, Method, SolarCalendar},
};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

fn monthly(calendar: &SolarCalendar, text: &str) -> Assessment {
    activities::on_date(&MarkerEngine::default(), calendar, date(text)).unwrap()
}

#[test]
fn independently_named_activities_do_not_inherit_unrelated_results() {
    let cal = SolarCalendar::build().unwrap();
    let day = monthly(&cal, "2026-02-25"); // Yin month, Geng Wu
    assert!(day.hits.has_extra(DiNang) && day.hits.has(SanHe));
    let ground = day.trace(BreakGround).unwrap();
    assert_eq!(ground, day.trace(Renovate).unwrap());
    assert!(ground.retained.has_extra(DiNang));
    assert_eq!(ground.result.decision, Decision::Avoid);
    let burial = day.trace(Inter).unwrap();
    assert!(burial.candidates.favourable.has_extra(MingFei));
    assert_eq!(burial.result.decision, Decision::Favour);
    assert_eq!(day.trace(HomeEntry), Err(Unavailable::NoIndependentEntry));
    assert_ne!(
        day.trace(Relocate).unwrap().result.decision,
        Decision::Avoid
    );
    assert_ne!(BreakGround as u8, Renovate as u8);
    assert!(!monthly(&cal, "2026-02-13").hits.has_extra(MingFei)); // Wu Wu excluded
    assert!(monthly(&cal, "2026-03-22").hits.has_extra(DiNang)); // corrected Yi Wei
    assert!(!monthly(&cal, "2026-03-10").hits.has_extra(DiNang)); // superseded Gui Wei
}

#[test]
fn an_offering_taboo_withholds_a_prayer_favour_without_inventing_a_ban() {
    let cal = SolarCalendar::build().unwrap();
    let ordinary = monthly(&cal, "2026-02-11");
    assert!(ordinary.hits.has_extra(TianWu) && !ordinary.hits.has_extra(TianGou));
    assert_eq!(
        ordinary.trace(MakeOffering).unwrap().result.decision,
        Decision::Favour
    );
    assert_eq!(
        ordinary.trace(SeekBlessing).unwrap().result.decision,
        Decision::Favour
    );
    for (text, sign) in [("2026-02-21", YinDay), ("2026-08-16", TianGou)] {
        let day = monthly(&cal, text);
        let offering = day.trace(MakeOffering).unwrap();
        assert!(offering.retained.has_extra(sign));
        assert_eq!(offering.result.decision, Decision::Avoid);
        let prayer = day.trace(SeekBlessing).unwrap();
        assert!(prayer.candidates.favourable.has(YueDe));
        assert_eq!(prayer.result.decision, Decision::NotListed);
        assert_eq!(prayer.result.reason, Reason::Omitted(Omission::OfferingBan));
    }
    let journey = monthly(&cal, "2026-02-12");
    assert!(journey.trace(Journey).unwrap().retained.has_extra(SiDay));
    assert!(journey
        .trace(SeekBlessing)
        .unwrap()
        .retained
        .has_extra(YouHuo));
    assert_eq!(
        journey.trace(Journey).unwrap().result.decision,
        Decision::Avoid
    );
}

#[test]
fn reciprocal_market_omission_and_open_day_burial_are_distinct() {
    let cal = SolarCalendar::build().unwrap();
    let day = monthly(&cal, "2026-02-19"); // Jia Zi: open day, Zai Sha and Si Ji
    assert_eq!(
        day.trace(OpenMarket).unwrap().result.reason,
        Reason::Balanced
    );
    let contracts = day.rule(Rule::Contracts).unwrap();
    assert_eq!(contracts.base.decision, Decision::Avoid);
    assert_eq!(contracts.result.decision, Decision::NotListed);
    assert_eq!(contracts.result.reason, Reason::Omitted(Omission::Market));
    let burial = day.trace(Inter).unwrap();
    assert!(burial.retained.has(SiJi));
    assert_eq!(burial.result.decision, Decision::Avoid);
    let repeat = monthly(&cal, "2026-02-06");
    assert!(repeat.trace(Inter).unwrap().lifted.has_extra(ChongRi));
    assert_eq!(
        repeat.trace(Inter).unwrap().result.decision,
        Decision::NotListed
    );
    let open = monthly(&cal, "2026-02-07");
    assert!(open.hits.has_extra(Kai) && open.hits.has_extra(SiHao));
    assert!(open.trace(OpenMarket).unwrap().lifted.has_extra(SiHao));
    assert!(open
        .trace(Inter)
        .unwrap()
        .candidates
        .favourable
        .has(TianDeHe));
    assert_eq!(
        open.trace(Inter).unwrap().result.decision,
        Decision::NotListed
    );
}

#[test]
fn withdrawals_block_only_the_affected_dependency_groups() {
    let cal = SolarCalendar::build().unwrap();
    let civil = date("2026-02-25");
    let mut engine = MarkerEngine::default();
    let before = activities::on_date(&engine, &cal, civil).unwrap();
    engine.withdraw(BuJiang);
    let without_wedding = activities::on_date(&engine, &cal, civil).unwrap();
    assert_eq!(
        without_wedding.trace(Relocate),
        Err(Unavailable::Dependency(Error::Withdrawn(BuJiang)))
    );
    assert_eq!(without_wedding.trace(OpenMarket), before.trace(OpenMarket));
    engine.withdraw(SanHe);
    let day = activities::on_date(&engine, &cal, civil).unwrap();
    for id in [BreakGround, Renovate, OpenMarket] {
        assert_eq!(
            day.trace(id),
            Err(Unavailable::Dependency(Error::Withdrawn(SanHe)))
        );
    }
    assert_eq!(day.trace(Inter), before.trace(Inter));
    assert_eq!(day.trace(MakeOffering), before.trace(MakeOffering));
    assert!(before.trace(Relocate).is_ok());
    engine.withdraw(YueYan);
    assert_eq!(
        activities::on_date(&engine, &cal, civil),
        Err(Error::Withdrawn(YueYan))
    );
}

#[test]
fn scope_uncertainty_and_civil_midnight_are_not_silent_fallbacks() {
    let cal = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let at = |ut| activities::at_ut(&engine, &cal, ut);
    let civil = date("2026-02-04");
    let jie = cal.on_date(civil).unwrap().month.unwrap().start.term.ut_jd;
    assert_eq!(at(jie), Err(Error::Solar(SolarError::UncertainBoundary)));
    let old = at(jie - 0.05).unwrap();
    let new = at(jie + 0.05).unwrap();
    assert_eq!(old.facts.day, new.facts.day);
    assert!(old
        .trace(OpenMarket)
        .unwrap()
        .candidates
        .favourable
        .has(TianXi));
    assert!(!new
        .trace(OpenMarket)
        .unwrap()
        .candidates
        .favourable
        .has(TianXi));
    assert_eq!(new.facts.method, Method::JieInstantV1);
    let midnight = civil.to_jdn() as f64 - 5.0 / 6.0;
    for minutes in [61, 60, 1] {
        assert_eq!(
            at(midnight - f64::from(minutes) / 1440.0)
                .unwrap()
                .facts
                .date,
            civil.add_days(-1)
        );
    }
    assert_eq!(at(midnight).unwrap().facts.date, civil);
    assert_eq!(at(f64::NAN), Err(Error::Solar(SolarError::InvalidInstant)));
    let mut invalid = civil;
    invalid.day = 29;
    assert_eq!(
        activities::on_date(&engine, &cal, invalid),
        Err(Error::Solar(SolarError::InvalidDate))
    );
    for d in ["2025-12-31", "2029-01-01"] {
        assert_eq!(
            activities::on_date(&engine, &cal, date(d)),
            Err(Error::Solar(SolarError::OutsideRange))
        );
    }
}

#[test]
fn every_pilot_date_preserves_b2_and_explicit_subset_coverage() {
    let cal = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let first = date("2026-01-01");
    let mut counts = [0; 10];
    let signs = [
        WuFu,
        MuCang,
        XiaoHao,
        SiHao,
        EarthOffice,
        EarthTalisman,
        DiNang,
        WangRi,
        JiQi,
        TianZei,
        SiDay,
        TianWu,
        TianGou,
        YinDay,
        PuHu,
        FuSheng,
        ShengXin,
        YiHou,
        XuShi,
        YouHuo,
        FuRi,
        ChongRi,
        MingFei,
        MingFeiDui,
    ];
    let mut hits = [0; 24];
    for n in 0..1096 {
        let civil = first.add_days(n);
        let previous = engine.marriage_on_date(&cal, civil).unwrap();
        let extended = activities::on_date(&engine, &cal, civil).unwrap();
        assert_eq!(extended.facts, previous.facts);
        assert_eq!(extended.comparison, previous.comparison);
        for linked in marriage::ACTIVITIES {
            assert_eq!(
                extended.linked(linked).unwrap(),
                previous.trace(linked),
                "{civil} {linked:?}"
            );
        }
        assert_eq!(
            extended.trace(Relocate).unwrap(),
            previous.trace(Linked::Moving)
        );
        assert_eq!(
            extended.trace(InstallBed).unwrap(),
            previous.trace(Linked::Bed)
        );
        for (i, id) in signs.iter().enumerate() {
            hits[i] += usize::from(extended.hits.has_extra(*id));
        }
        for id in ACTIVITIES {
            if id == HomeEntry {
                assert_eq!(extended.trace(id), Err(Unavailable::NoIndependentEntry));
                continue;
            }
            let t = extended
                .trace(id)
                .unwrap_or_else(|e| panic!("{civil} {id:?}: {e:?}"));
            counts[id as usize - 1] += 1;
            match t.result.decision {
                Decision::Favour => assert!(!t.candidates.favourable.is_empty()),
                Decision::Avoid => assert!(!t.candidates.adverse.is_empty()),
                Decision::Blanket => assert!(extended.exceptions.blanket.is_some()),
                Decision::NotListed => assert_ne!(t.result.reason, Reason::Conflict),
                Decision::Conflict => panic!("{civil} {id:?}: conflict leaked"),
            }
        }
    }
    assert_eq!(
        counts,
        [1096, 0, 1096, 1096, 1096, 1096, 1096, 1096, 1096, 1096]
    );
    for (sign, count) in signs.into_iter().zip(hits) {
        assert!((1..1096).contains(&count), "{sign:?}: {count}");
    }
}
