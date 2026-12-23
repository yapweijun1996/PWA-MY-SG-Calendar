import type { Locale } from './data/repository';
import type { LunarRecord } from './domain/chinese-calendar';
import { branches, branchNames, cycleName, dayCycle } from './domain/day-cycle';
import { dayHours, hourTime, hourTimes } from './domain/day-hours';
import {
  fortuneDirection,
  joyDirection,
  mansionIndex,
  nayinIndex,
  type Direction,
} from './domain/day-lookups';
import {
  almanacFields,
  almanacNames,
  second,
  secondLocale,
  sheetLabels,
  type AlmanacField,
} from './messages/almanac';
import { branchAnimal, yearParts } from './messages/presentation';
import type { Almanac } from './wasm/use-almanac';

export const tongSheng = {
  en: {
    toggle: 'Show Tong Sheng on the red tear-off',
    title: 'Tong Sheng',
    method:
      'One step per civil day at midnight, not 23:00. Cycle starts at 甲子 on 2000-01-07. Advice varies by tradition; no verified rule set and cleared tables selected.',
  },
  'zh-Hans': {
    toggle: '在红色撕页日历显示通胜',
    title: '通胜',
    method:
      '按公历日期，每天零时换日，不在子初（23时）换日。以2000年1月7日甲子日为起点。各家说法不一，尚未选定经核实且获准使用的择日规则和资料。',
  },
  ms: {
    toggle: 'Papar Tong Sheng pada kalendar koyak merah',
    title: 'Tong Sheng',
    method:
      'Hari bertukar pada tengah malam, bukan 23:00. Kitaran bermula dengan 甲子 pada 2000-01-07. Tradisi berbeza; belum ada kaedah yang disahkan dan jadual yang dibenarkan untuk digunakan.',
  },
  ta: {
    toggle: 'சிவப்பு கிழிக்கும் நாள்காட்டியில் தொங் ஷெங் காட்டு',
    title: 'தொங் ஷெங்',
    method:
      'நாள் நள்ளிரவில் மாறும், 23:00 மணிக்கு அல்ல. சுழற்சியின் தொடக்கம் 2000-01-07 அன்று 甲子. மரபுகள் வேறுபடுகின்றன. சரிபார்த்த விதிகளும் பயன்பாட்டு அனுமதி பெற்ற அட்டவணைகளும் இன்னும் தேர்வு செய்யப்படவில்லை.',
  },
};

/** Chinese text with its reading or translation, or the reason there is none. */
export type SheetValue = { zh: string; other: string; wide?: true } | 'pending' | 'missing' | 'loading';

export function SheetRow({
  id,
  label,
  value,
  locale,
}: {
  id: string;
  label: readonly [string, string, string, string];
  value: SheetValue;
  locale: Locale;
}) {
  const lang = secondLocale(locale);
  return (
    <div
      data-field={id}
      data-state={typeof value === 'string' ? value : 'ready'}
      data-wide={(typeof value === 'object' && value.wide) || undefined}
    >
      <dt>
        <b lang="zh-Hans">{label[0]}</b> <small lang={lang}>{second(label, locale)}</small>
      </dt>
      <dd>
        {value === 'loading' ? (
          '…'
        ) : typeof value === 'string' ? (
          <>
            <span lang="zh-Hans">{sheetLabels[value][0]}</span>
            <span className="sr-only" lang={lang}>
              {second(sheetLabels[value], locale)}
            </span>
          </>
        ) : (
          <>
            <b lang="zh-Hans">{value.zh}</b> <small lang={lang}>{value.other}</small>
          </>
        )}
      </dd>
    </div>
  );
}

type Values = Partial<Record<AlmanacField, SheetValue>>;
// These follow from the day alone, so they do not wait for the engine.
function dayValues(date: string, locale: Locale): Values {
  const hours = dayHours(date)?.filter((hour) => hour.yellow),
    fortune = fortuneDirection(date),
    joy = joyDirection(date),
    nayin = nayinIndex(date),
    mansion = mansionIndex(date);
  if (!hours || !fortune || !joy || nayin === null)
    return { hours: 'missing', fortune: 'missing', joy: 'missing', nayin: 'missing', mansion: 'missing' };
  const broken = hours.find((hour) => hour.marks.includes('day-break'));
  const direction = (id: Direction): SheetValue => ({
    zh: almanacNames.directions[id][0],
    other: second(almanacNames.directions[id], locale),
  });
  const pinyin = ([zh, other]: readonly [string, string]): SheetValue => ({ zh, other });
  return {
    hours: {
      wide: true,
      zh:
        hours.map((hour) => branches[hour.branch]).join('') +
        (broken ? `（${branches[broken.branch]}日破）` : ''),
      other:
        hourTimes(hours.map((hour) => hour.branch)) +
        (broken ? ` (${hourTime(broken.branch)}: ${second(almanacFields.clash, locale)})` : ''),
    },
    fortune: direction(fortune),
    joy: direction(joy),
    nayin: pinyin(almanacNames.nayin[nayin]!),
    mansion: mansion === null ? 'missing' : pinyin(almanacNames.mansions[mansion]!),
  };
}

function values(date: string, locale: Locale, almanac: Almanac, lunar: LunarRecord | null): Values {
  const cycle = dayCycle(date);
  const day: SheetValue = cycle ? { zh: cycle.name, other: cycle.pinyin } : 'missing';
  if (almanac.status !== 'ready') {
    const state =
      almanac.status === 'unreviewed' ? 'pending' : almanac.status === 'loading' ? 'loading' : 'missing';
    return {
      ...(state === 'pending' ? {} : dayValues(date, locale)),
      day,
      year: state,
      month: state,
      clash: state,
      officer: state,
      deity: state,
    };
  }
  const { facts, deity } = almanac;
  const { officers, deities, directions } = almanacNames;
  const lang = secondLocale(locale);
  const pillar = (field: typeof facts.year): SheetValue => {
    if (field.status !== 'available') return 'missing';
    const { name, pinyin } = cycleName(field.value.stem, field.value.branch);
    return { zh: name, other: pinyin };
  };
  const named = (name: readonly [string, string]): SheetValue => ({ zh: name[0], other: name[1] });
  const clash = facts.opposition.branch,
    sha = directions[facts.sha];
  // Owner decision 2026-12-23: between 立春 and 正月初一 print both year names.
  let year = pillar(facts.year);
  const lunarYear = lunar?.yearCycle.replace('年', '');
  if (typeof year === 'object' && lunar && lunarYear !== year.zh)
    year = {
      wide: true,
      zh: `立春${year.zh} · 初一${lunarYear}`,
      other: `${year.other} · ${second(sheetLabels.lunar, locale)}: ${yearParts(lunar, lang).cycle}`,
    };
  return {
    ...dayValues(date, locale),
    day,
    year,
    month: pillar(facts.month),
    clash: {
      zh: `冲${branchAnimal(clash, 'zh-Hans')} 煞${sha[0]}`,
      other: `${branchAnimal(clash, lang)}, ${second(sha, locale)}`,
    },
    officer: facts.officer.status === 'available' ? named(officers[facts.officer.value]) : 'missing',
    deity: deity.deity.status === 'available' ? named(deities[deity.deity.value.deity]) : 'missing',
  };
}

const columns: AlmanacField[][] = [
  ['year', 'month', 'day', 'favour', 'avoid', 'clash', 'hours', 'elements', 'nayin'],
  ['officer', 'mansion', 'deity', 'wealth', 'joy', 'fortune', 'fetus', 'pengzu'],
];

export function TongSheng({
  date,
  locale,
  almanac,
  lunar,
}: {
  date: string;
  locale: Locale;
  almanac: Almanac;
  lunar: LunarRecord | null;
}) {
  const known = values(date, locale, almanac, lunar);
  const lang = secondLocale(locale);
  return (
    <section className="tear-block tong-sheng" aria-labelledby="tong-title">
      <h2 id="tong-title">
        <span lang="zh-Hans">{sheetLabels.almanac[0]}</span>{' '}
        <small lang={lang}>{second(sheetLabels.almanac, locale)}</small>
      </h2>
      <div className="tear-columns">
        {columns.map((fields, index) => (
          <div key={index}>
            <dl>
              {fields.map((id) => (
                <SheetRow
                  key={id}
                  id={id}
                  label={almanacFields[id]}
                  value={known[id] ?? 'pending'}
                  locale={locale}
                />
              ))}
            </dl>
            {index === 1 && (
              <p className="tear-key">
                <span lang="zh-Hans">{sheetLabels.unreviewed[0]}</span> /{' '}
                <span lang={lang}>{second(sheetLabels.unreviewed, locale)}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/** All twelve hours with the traditional marks. No score: the sources give no way to combine them. */
export function HourNotes({ date, locale }: { date: string; locale: Locale }) {
  const hours = dayHours(date);
  if (!hours) return null;
  const lang = secondLocale(locale);
  const pair = (zh: string, other: string, otherLang: string = lang) => (
    <>
      <b lang="zh-Hans">{zh}</b> <small lang={otherLang}>{other}</small>
    </>
  );
  const label = (id: 'hourNotes' | 'hour' | 'path' | 'marks' | 'yellow' | 'black' | 'unreviewed') =>
    pair(sheetLabels[id][0], second(sheetLabels[id], locale));
  const names = Object.values(almanacNames.deities);
  return (
    <details className="hour-notes">
      <summary>{label('hourNotes')}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">{label('hour')}</th>
            <th scope="col">{label('path')}</th>
            <th scope="col">{label('marks')}</th>
          </tr>
        </thead>
        <tbody>
          {hours.map((hour) => {
            const deity = names[hour.deity]!;
            return (
              <tr key={hour.branch} data-hour={hour.branch} data-path={hour.yellow ? 'yellow' : 'black'}>
                <th scope="row">
                  <b lang="zh-Hans">{cycleName(hour.stem, hour.branch).name}</b>{' '}
                  <small lang="zh-Latn">{branchNames[hour.branch]}</small>{' '}
                  <small>{hourTime(hour.branch)}</small>
                </th>
                <td>
                  <span>{label(hour.yellow ? 'yellow' : 'black')}</span>{' '}
                  <span>{pair(deity[0], deity[1], 'zh-Latn')}</span>
                </td>
                <td>
                  {hour.marks.map((mark) => (
                    <span key={mark}>
                      {pair(almanacNames.marks[mark][0], almanacNames.marks[mark][1], 'zh-Latn')}
                    </span>
                  ))}
                  {!hour.marks.length && '–'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>
        {label('unreviewed')} · <span lang="zh-Hans">欽定協紀辨方書 卷7, 32</span>
      </p>
    </details>
  );
}

export function TongShengMethod({ locale }: { locale: Locale }) {
  const t = tongSheng[locale];
  return (
    <section>
      <h3>{t.title}</h3>
      <p>D60 v1 · 1900–2100 · {t.method}</p>
      <cite lang="en">Reingold &amp; Dershowitz, Calendrical Calculations · chinese-day-name</cite>
    </section>
  );
}
