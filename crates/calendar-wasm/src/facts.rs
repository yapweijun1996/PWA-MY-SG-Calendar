//! Fixed, pointer-free research records: ABI 4 A2–A4 (26 fields) and ABI 5 daily deity (15 fields).
//! See docs/TONG-SHENG-INTERFACES.md.
use calendar_core::tong_sheng::{
    clash::{daily_clash, Animal, Direction},
    day_facts,
    deities::{Deity, Path},
    pillars::{Error, Pillar, SolarCalendar},
};
use calendar_core::CivilDate;
use std::{cell::Cell, sync::LazyLock};

const WIDTH: usize = 26;
const DEITY_WIDTH: usize = 15;
type Record = [f64; WIDTH];
type DeityRecord = [f64; DEITY_WIDTH];
static CALENDAR: LazyLock<Result<SolarCalendar, Error>> = LazyLock::new(SolarCalendar::build);
thread_local! {
    static LAST: Cell<Option<Record>> = const { Cell::new(None) };
    static LAST_DEITY: Cell<Option<DeityRecord>> = const { Cell::new(None) };
}

fn reason(error: Error) -> f64 {
    match error {
        Error::UncertainBoundary => -3.0,
        Error::MissingContext => -4.0,
        _ => f64::NAN, // Not a valid field status: reject the record.
    }
}

fn query_jdn(mode: i32, value: f64) -> Result<i32, i32> {
    if !value.is_finite() || !matches!(mode, 0 | 1) || (mode == 0 && value.fract() != 0.0) {
        return Err(-2);
    }
    let jdn = if mode == 0 {
        value
    } else {
        (value + (0.5 + 8.0 / 24.0)).floor()
    };
    if !(2_461_042.0..=2_462_137.0).contains(&jdn) {
        return Err(-1);
    }
    Ok(jdn as i32)
}

fn pillar(out: &mut [f64], value: Result<Pillar, Error>) {
    match value {
        Err(error) => out[0] = reason(error),
        Ok(p) => {
            out[0] = p.stem.into();
            out[1] = p.branch.into();
            for (slot, edge) in out[2..]
                .as_chunks_mut::<4>()
                .0
                .iter_mut()
                .zip([p.start, p.end])
            {
                slot.copy_from_slice(&[
                    edge.term.longitude.into(),
                    edge.term.ut_jd,
                    edge.earliest,
                    edge.latest,
                ]);
            }
        }
    }
}

// Explicit wire identities; never rely on the layout of the core enums.
fn animal_id(animal: Animal) -> u8 {
    use Animal::*;
    match animal {
        Rat => 0,
        Ox => 1,
        Tiger => 2,
        Rabbit => 3,
        Dragon => 4,
        Snake => 5,
        Horse => 6,
        Goat => 7,
        Monkey => 8,
        Rooster => 9,
        Dog => 10,
        Pig => 11,
    }
}

fn deity_id(deity: Deity) -> u8 {
    use Deity::*;
    match deity {
        QingLong => 0,
        MingTang => 1,
        TianXing => 2,
        ZhuQue => 3,
        JinKui => 4,
        TianDe => 5,
        BaiHu => 6,
        YuTang => 7,
        TianLao => 8,
        XuanWu => 9,
        SiMing => 10,
        GouChen => 11,
    }
}

fn path_id(path: Path) -> u8 {
    match path {
        Path::Yellow => 0,
        Path::Black => 1,
    }
}

/// 0: +08 civil JDN; 1: UT Julian day. Returns field count, -1 outside pilot,
/// -2 invalid query. No lunar table, profile, advice or fallback between modes.
#[no_mangle]
pub extern "C" fn ts_facts(mode: i32, value: f64) -> i32 {
    LAST.set(None);
    let jdn = match query_jdn(mode, value) {
        Ok(jdn) => jdn,
        Err(status) => return status,
    };
    let date = CivilDate::from_jdn(jdn.into());
    let Ok(clash) = daily_clash(date) else {
        return -1;
    };
    let mut row = [0.0; WIDTH];
    row[0] = jdn.into();
    row[1] = clash.day.position.into();
    row[2] = clash.opposition.branch.into();
    row[3] = animal_id(clash.opposition.animal).into();
    row[4] = match clash.sha {
        Direction::North => 0.0,
        Direction::East => 1.0,
        Direction::South => 2.0,
        Direction::West => 3.0,
    };
    // A missing solar context must not hide the independent A1/A4 facts.
    let calendar = CALENDAR.as_ref().map_err(|e| *e);
    let pillars = calendar.and_then(|c| {
        if mode == 0 {
            c.on_date(date)
        } else {
            c.at_ut(value)
        }
    });
    let officer = calendar.and_then(|c| {
        if mode == 0 {
            c.officer_on_date(date)
        } else {
            c.officer_at_ut(value)
        }
    });
    row[5] = officer.map_or_else(reason, |f| f64::from(f.officer as u8));
    pillar(&mut row[6..16], pillars.and_then(|p| p.year));
    pillar(&mut row[16..], pillars.and_then(|p| p.month));
    LAST.set(Some(row));
    WIDTH as i32
}

/// Synchronously copy all fields before the next evaluation. Never expose a pointer.
#[no_mangle]
pub extern "C" fn ts_fact(index: i32) -> f64 {
    LAST.get()
        .and_then(|row| row.get(index as usize).copied())
        .unwrap_or(f64::NAN)
}

/// ABI 5 daily deity record, fixed at 15 fields:
/// 0 local JDN; 1 D60 position; 2–11 A2 month pillar; 12 anchor branch;
/// 13 deity ID (0–11); 14 path (0 yellow, 1 black).
/// Month-dependent fields use the A2 error code when unavailable.
#[no_mangle]
pub extern "C" fn ts_deity_facts(mode: i32, value: f64) -> i32 {
    LAST_DEITY.set(None);
    let jdn = match query_jdn(mode, value) {
        Ok(jdn) => jdn,
        Err(status) => return status,
    };
    let date = CivilDate::from_jdn(jdn.into());
    let Ok(day) = day_facts(date) else {
        return -1;
    };
    let mut row = [0.0; DEITY_WIDTH];
    row[0] = jdn.into();
    row[1] = day.position.into();
    let calendar = CALENDAR.as_ref().map_err(|e| *e);
    let deity = calendar.and_then(|c| {
        if mode == 0 {
            c.deity_on_date(date)
        } else {
            c.deity_at_ut(value)
        }
    });
    match deity {
        Ok(facts) => {
            pillar(&mut row[2..12], Ok(facts.month));
            row[12] = facts.anchor_branch.into();
            row[13] = deity_id(facts.deity).into();
            row[14] = path_id(facts.deity.path()).into();
        }
        Err(error @ (Error::MissingContext | Error::UncertainBoundary)) => {
            let status = reason(error);
            pillar(&mut row[2..12], Err(error));
            row[12..].fill(status);
        }
        Err(_) => return -2,
    }
    LAST_DEITY.set(Some(row));
    DEITY_WIDTH as i32
}

/// Synchronously copy one ABI 5 daily deity field. Never expose a pointer.
#[no_mangle]
pub extern "C" fn ts_deity_fact(index: i32) -> f64 {
    LAST_DEITY
        .get()
        .and_then(|row| row.get(index as usize).copied())
        .unwrap_or(f64::NAN)
}

#[test]
fn facts_are_bounded_and_invalidated_even_on_failure() {
    assert_eq!(ts_facts(0, 2461076.0), 26);
    assert_eq!(ts_fact(5), 7.0);
    assert!(ts_fact(-1).is_nan() && ts_fact(26).is_nan());
    for (mode, input, status) in [
        (0, 2461041.0, -1),
        (0, 2462138.0, -1),
        (0, 2461076.5, -2),
        (1, f64::NAN, -2),
        (2, 2461076.0, -2),
    ] {
        assert_eq!(ts_facts(1, 2461075.334815), 26);
        assert_eq!(ts_fact(2), 3.0);
        for i in [5, 6, 16] {
            assert_eq!(ts_fact(i), -3.0);
        }
        assert_eq!(ts_facts(mode, input), status);
        assert!(ts_fact(0).is_nan());
    }
}

#[test]
fn deity_facts_preserve_day_and_month_uncertainty() {
    assert_eq!(ts_facts(0, 2461076.0), 26);
    assert_eq!(ts_deity_facts(0, 2461076.0), 15);
    assert_eq!(ts_fact(0), 2461076.0);
    assert_eq!(ts_deity_fact(0), 2461076.0);
    assert_eq!(ts_deity_fact(1), 46.0);
    assert_eq!(ts_deity_fact(2), 6.0);
    assert_eq!(ts_deity_fact(3), 2.0);
    assert_eq!(ts_deity_fact(12), 0.0);
    assert_eq!(ts_deity_fact(13), 9.0);
    assert_eq!(ts_deity_fact(14), 1.0);
    assert!(ts_deity_fact(-1).is_nan() && ts_deity_fact(15).is_nan());

    assert_eq!(ts_deity_facts(1, 2461075.334815), 15);
    assert_eq!(ts_deity_fact(0), 2461076.0);
    assert_eq!(ts_deity_fact(1), 46.0);
    assert_eq!(ts_deity_fact(2), -3.0);
    for i in 3..12 {
        assert_eq!(ts_deity_fact(i), 0.0);
    }
    for i in [12, 13, 14] {
        assert_eq!(ts_deity_fact(i), -3.0);
    }

    for (mode, input, status) in [
        (0, 2461041.0, -1),
        (0, 2462138.0, -1),
        (0, 2461076.5, -2),
        (1, f64::NAN, -2),
        (2, 2461076.0, -2),
    ] {
        assert_eq!(ts_deity_facts(0, 2461076.0), 15);
        assert!(ts_deity_fact(0).is_finite());
        assert_eq!(ts_deity_facts(mode, input), status);
        assert!(ts_deity_fact(0).is_nan());
    }
}
