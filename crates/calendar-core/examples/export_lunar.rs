//! Export the computed Meeus lunar table as per-year CSV reference rows.
//! Usage: cargo run -p calendar-core --example export_lunar -- 2029 2036 data/raw/computed

use calendar_core::chinese::LunarTable;
use calendar_core::CivilDate;
use std::{env, fs, path::Path};

const STEMS: [&str; 10] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES: [&str; 12] = [
    "子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥",
];
const ZODIAC: [&str; 12] = [
    "鼠", "牛", "虎", "兔", "龍", "蛇", "馬", "羊", "猴", "雞", "狗", "豬",
];

fn lunar_new_year(table: &LunarTable, year: i32) -> CivilDate {
    let start = CivilDate::new(year, 1, 1).expect("valid year");
    for offset in 0..59 {
        let date = start.add_days(offset);
        if let Some(day) = table.lookup(date) {
            if day.month == 1 && day.day == 1 && !day.leap {
                return date;
            }
        }
    }
    panic!("no lunar new year found for {year}");
}

fn year_labels(lunar_year: i32) -> (String, &'static str) {
    let cycle = (lunar_year - 4).rem_euclid(60) as usize;
    let year_cycle = format!("{}{}年", STEMS[cycle % 10], BRANCHES[cycle % 12]);
    (year_cycle, ZODIAC[cycle % 12])
}

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.len() != 3 {
        panic!("usage: export_lunar <first_year> <last_year> <output_dir>");
    }
    let first = args[0].parse::<i32>().expect("first year");
    let last = args[1].parse::<i32>().expect("last year");
    if first > last {
        panic!("first year must not exceed last year");
    }
    let output = Path::new(&args[2]);
    fs::create_dir_all(output).expect("create output directory");
    let table = LunarTable::build(first - 1, last + 1).expect("supported range");
    for year in first..=last {
        let cny = lunar_new_year(&table, year);
        let start = CivilDate::new(year, 1, 1).expect("valid year start");
        let next = CivilDate::new(year + 1, 1, 1).expect("valid next year");
        let mut csv = String::from("Date,Month,Day,LeapMonth,Uncertain,YearCycle,Zodiac\n");
        for offset in 0..(next.to_jdn() - start.to_jdn()) {
            let date = start.add_days(offset);
            let day = table.lookup(date).expect("covered date");
            let lunar_year = if date < cny { year - 1 } else { year };
            let (year_cycle, zodiac) = year_labels(lunar_year);
            csv.push_str(&format!(
                "{date},{},{},{},{},{year_cycle},{zodiac}\n",
                day.month, day.day, day.leap, day.uncertain
            ));
        }
        fs::write(output.join(format!("meeus-{year}.csv")), csv).expect("write computed CSV");
    }
    println!(
        "Exported computed lunar rows for {first}-{last} to {}",
        output.display()
    );
}
