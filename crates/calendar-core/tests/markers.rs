use calendar_core::tong_sheng::markers::{
    Exception, Marker::*, MarkerEngine, Outcome::*, Target, Unavailable, RULES,
};
use calendar_core::tong_sheng::pillars::{Error, Method, SolarCalendar};
use calendar_core::CivilDate;

fn date(text: &str) -> CivilDate {
    CivilDate::parse(text).unwrap()
}

#[test]
fn every_marriage_candidate_has_a_worked_hit_and_miss() {
    let calendar = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    // Anchor: Feb 19 is Jia Zi. Yin month starts Feb 4; Mar 22 is Yi Wei in Mao.
    // Numbers count from Feb 1 (29 = Mar 1). These are not published verdicts.
    let start = date("2026-02-01");
    let mut covered = [false; RULES.len()];
    for (id, hit, miss) in [
        (TianDe, 12, 11),
        (YueDe, 11, 12),
        (TianDeHe, 7, 12),
        (YueDeHe, 16, 11),
        (TianShe, 33, 32),
        (TianYuan, 30, 18),
        (SanHe, 13, 9),
        (TianXi, 17, 13),
        (LiuHe, 18, 17),
        (BuJiang, 22, 23),
        (YuePo, 15, 9),
        (PingRi, 12, 13),
        (ShouRi, 18, 17),
        (BiRi, 8, 9),
        (JieSha, 18, 17),
        (ZaiSha, 19, 18),
        (YueSha, 20, 19),
        (YueXing, 12, 11),
        (YueHai, 12, 13),
        (YueYan, 17, 11),
        (YanDui, 11, 17),
        (DaShi, 10, 9),
        (TianLi, 16, 17),
        (SiFei, 15, 14),
        (SiJi, 19, 7),
        (SiQiong, 30, 18),
        (WuMu, 50, 49),
        (WangWang, 9, 10),
        (BaZhuan, 9, 21),
        (HaiRi, 18, 19),
    ] {
        covered[id as usize] = true;
        for (n, expected) in [(hit, Matched), (miss, NotMatched)] {
            let civil = start.add_days(n - 1);
            let report = engine.on_date(&calendar, civil).unwrap();
            assert_eq!(
                report.trace(id).unwrap().outcome,
                expected,
                "{id:?} {civil}"
            );
        }
    }
    assert!(covered.into_iter().all(|hit| hit));
}

#[test]
fn retain_opposing_hits_and_distinguish_target_from_hit() {
    let calendar = SolarCalendar::build().unwrap();
    let get = |text| {
        MarkerEngine::default()
            .on_date(&calendar, date(text))
            .unwrap()
    };
    let hai = get("2026-03-02");
    for id in [LiuHe, TianYuan, JieSha, HaiRi, SiQiong] {
        assert_eq!(hai.trace(id).unwrap().outcome, Matched);
    }
    let ren = get("2026-02-07");
    assert_eq!(ren.trace(TianDe).unwrap().outcome, NotMatched);
    assert_eq!(ren.trace(TianDeHe).unwrap().outcome, Matched);
    let mao = get("2026-03-22");
    for id in [TianDe, TianDeHe] {
        let trace = mao.trace(id).unwrap();
        assert_eq!(trace.target, Target::NoDailyStem);
        assert_eq!(trace.outcome, NotMatched);
    }
}

#[test]
fn wei_month_exception_does_not_suppress_other_markers_or_other_months() {
    let calendar = SolarCalendar::build().unwrap();
    let get = |text| {
        MarkerEngine::default()
            .on_date(&calendar, date(text))
            .unwrap()
    };
    let wei = get("2028-08-01");
    assert_eq!((wei.day.stem, wei.day.branch), (4, 6));
    assert_eq!(wei.month.unwrap().branch, 7);
    assert_eq!(
        wei.trace(BuJiang).unwrap().outcome,
        Suppressed(Exception::WeiMonthWuWu)
    );
    assert_eq!(wei.trace(TianYuan).unwrap().outcome, Matched);
    assert_eq!(get("2028-07-22").trace(BuJiang).unwrap().outcome, Matched);
    assert_eq!(
        get("2028-06-02").trace(BuJiang).unwrap().outcome,
        NotMatched
    );
}

#[test]
fn withdrawing_an_anchor_blocks_only_its_dependants() {
    let calendar = SolarCalendar::build().unwrap();
    let mut engine = MarkerEngine::default();
    let civil = date("2026-02-22");
    let before = engine.on_date(&calendar, civil).unwrap();
    engine.withdraw(YueYan);
    let after = engine.on_date(&calendar, civil).unwrap();
    for rule in RULES {
        match rule.id {
            YueYan | YanDui | BuJiang => {
                assert_eq!(after.trace(rule.id), Err(Unavailable::Withdrawn(YueYan)))
            }
            id => assert_eq!(after.trace(id), before.trace(id)),
        }
    }
    assert_eq!(before.trace(BuJiang).unwrap().outcome, Matched);
}

#[test]
fn uncertain_jie_blocks_monthly_rules_but_not_day_facts() {
    let calendar = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let civil = date("2026-02-04");
    let by_date = engine.on_date(&calendar, civil).unwrap();
    let crossing = by_date.month.unwrap().start.term.ut_jd;
    let at = |ut| engine.at_ut(&calendar, ut).unwrap();
    let during = at(crossing);
    assert_eq!(during.method, Method::JieInstantV1);
    assert_eq!(during.day, by_date.day);
    for rule in RULES {
        match rule.id {
            BaZhuan | HaiRi => assert_eq!(during.trace(rule.id), by_date.trace(rule.id)),
            id => assert_eq!(
                during.trace(id),
                Err(Unavailable::Solar(Error::UncertainBoundary))
            ),
        }
    }
    assert_eq!(
        at(crossing - 0.05).trace(TianLi).unwrap().outcome,
        NotMatched
    );
    assert_eq!(at(crossing + 0.05).trace(TianLi), by_date.trace(TianLi));
    assert_eq!(by_date.trace(TianLi).unwrap().outcome, Matched);
    let midnight = civil.to_jdn() as f64 - 5.0 / 6.0;
    for minutes in [1379, 1380, 1439] {
        assert_eq!(at(midnight + f64::from(minutes) / 1440.0).day, by_date.day);
    }
    assert_eq!(at(midnight + 1.0).date, civil.add_days(1));
}

#[test]
fn complete_window_including_leap_month_and_invalid_inputs() {
    let calendar = SolarCalendar::build().unwrap();
    let engine = MarkerEngine::default();
    let first = date("2026-01-01");
    let before_leap = date("2028-06-22")..=date("2028-07-05");
    let after_jie = date("2028-07-06")..=date("2028-07-22");
    for offset in 0..1096 {
        let civil = first.add_days(offset);
        let report = engine.on_date(&calendar, civil).unwrap();
        assert_eq!(report.method, Method::JieDateV1);
        let month = report.month.unwrap().branch;
        let day = report.day.branch;
        let matched = |id| report.trace(id).unwrap().outcome == Matched;
        for rule in RULES {
            report.trace(rule.id).unwrap();
        }
        assert_eq!(matched(SanHe), day != month && day % 4 == month % 4);
        assert_eq!(matched(YuePo), day.abs_diff(month) == 6);
        assert_eq!(matched(LiuHe), (day + month) % 12 == 1);
        assert_eq!(matched(YanDui), (day + month) % 12 == 6);
        assert_eq!(matched(HaiRi), day == 11);
        if before_leap.contains(&civil) {
            assert_eq!(report.trace(YueYan).unwrap().target, Target::Branch(6));
        } else if after_jie.contains(&civil) {
            assert_eq!(report.trace(YueYan).unwrap().target, Target::Branch(5));
        }
    }
    let mut bad = first;
    bad.day = 0;
    assert_eq!(engine.on_date(&calendar, bad), Err(Error::InvalidDate));
    assert_eq!(
        engine.at_ut(&calendar, f64::NAN),
        Err(Error::InvalidInstant)
    );
    for text in ["2025-12-31", "2029-01-01"] {
        assert_eq!(
            engine.on_date(&calendar, date(text)),
            Err(Error::OutsideRange)
        );
        assert_eq!(
            engine.at_ut(&calendar, date(text).to_jdn() as f64),
            Err(Error::OutsideRange)
        );
    }
}
