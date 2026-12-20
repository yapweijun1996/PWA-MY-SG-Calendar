use calendar_core::tong_sheng::hours::{at_local_minute, HourError, HourInterval, ZiHalf};

fn interval(branch: u8, start_minute: u16, end_minute: u16) -> HourInterval {
    HourInterval {
        branch,
        start_minute,
        end_minute,
        zi_half: None,
    }
}

#[test]
fn covers_every_minute_with_the_expected_half_open_intervals() {
    // Independent table: [start, end, branch, Zi half].
    let expected: [(u16, u16, u8, Option<ZiHalf>); 13] = [
        (0, 60, 0, Some(ZiHalf::Early)),
        (60, 180, 1, None),
        (180, 300, 2, None),
        (300, 420, 3, None),
        (420, 540, 4, None),
        (540, 660, 5, None),
        (660, 780, 6, None),
        (780, 900, 7, None),
        (900, 1020, 8, None),
        (1020, 1140, 9, None),
        (1140, 1260, 10, None),
        (1260, 1380, 11, None),
        (1380, 1440, 0, Some(ZiHalf::Late)),
    ];
    for minute in 0..1440 {
        let actual = at_local_minute(minute).unwrap();
        let (start, end, branch, zi_half) = expected
            .iter()
            .copied()
            .find(|&(start, end, _, _)| (start..end).contains(&minute))
            .expect("every minute is covered once");
        assert_eq!(
            actual,
            HourInterval {
                branch,
                start_minute: start,
                end_minute: end,
                zi_half,
            },
            "minute {minute}"
        );
    }
    assert_eq!(at_local_minute(1440), Err(HourError::InvalidMinute));
    assert_eq!(at_local_minute(u16::MAX), Err(HourError::InvalidMinute));
}

#[test]
fn splits_zi_across_civil_midnight() {
    assert_eq!(
        at_local_minute(0),
        Ok(HourInterval {
            branch: 0,
            start_minute: 0,
            end_minute: 60,
            zi_half: Some(ZiHalf::Early),
        })
    );
    assert_eq!(
        at_local_minute(59),
        Ok(HourInterval {
            branch: 0,
            start_minute: 0,
            end_minute: 60,
            zi_half: Some(ZiHalf::Early),
        })
    );
    assert_eq!(at_local_minute(60), Ok(interval(1, 60, 180)));
    assert_eq!(at_local_minute(1379), Ok(interval(11, 1260, 1380)));
    assert_eq!(
        at_local_minute(1380),
        Ok(HourInterval {
            branch: 0,
            start_minute: 1380,
            end_minute: 1440,
            zi_half: Some(ZiHalf::Late),
        })
    );
    assert_eq!(
        at_local_minute(1439),
        Ok(HourInterval {
            branch: 0,
            start_minute: 1380,
            end_minute: 1440,
            zi_half: Some(ZiHalf::Late),
        })
    );
}

#[test]
fn every_boundary_has_one_minute_on_both_sides() {
    for (start, end, branch) in [
        (60, 180, 1),
        (180, 300, 2),
        (300, 420, 3),
        (420, 540, 4),
        (540, 660, 5),
        (660, 780, 6),
        (780, 900, 7),
        (900, 1020, 8),
        (1020, 1140, 9),
        (1140, 1260, 10),
        (1260, 1380, 11),
    ] {
        assert_eq!(at_local_minute(start), Ok(interval(branch, start, end)));
        assert_eq!(
            at_local_minute(start - 1).unwrap().branch,
            (branch + 11) % 12
        );
        let next = if branch == 11 { 0 } else { branch + 1 };
        assert_eq!(at_local_minute(end).unwrap().branch, next);
        assert_eq!(at_local_minute(end - 1).unwrap().branch, branch);
    }
    // The midnight boundary joins the two halves of Zi, both branch 0.
    assert_eq!(at_local_minute(1439).unwrap().zi_half, Some(ZiHalf::Late));
    assert_eq!(at_local_minute(0).unwrap().zi_half, Some(ZiHalf::Early));
}
