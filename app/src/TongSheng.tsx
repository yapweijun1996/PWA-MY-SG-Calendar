import { AdviceBoxes } from './DayAdvice';
import type { Locale } from './data/repository';
import { useDayAdvice } from './data/use-day-advice';
import type { LunarRecord } from './domain/chinese-calendar';
import { dayAdvice, specialDays } from './domain/day-advice';
import { branchNames, cycleName, cyclePosition, dayCycle, namePosition } from './domain/day-cycle';
import { dayHours, hourTime } from './domain/day-hours';
import {
  dayElements,
  dayStemBranch,
  fetusPlace,
  fortuneDirection,
  joyDirection,
  mansionIndex,
  nayinIndex,
  nayinPair,
  wealthDirection,
  type Direction,
} from './domain/day-lookups';
import {
  almanacFields,
  almanacNames,
  fetusName,
  pengzuText,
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
export type SheetValue =
  { zh: string; other: string; wide?: true; lang?: Locale | 'zh-Latn' } | 'pending' | 'missing' | 'loading';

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
            <b lang="zh-Hans">{value.zh}</b>
            {value.other && (
              <>
                {' '}
                <small lang={value.lang ?? lang}>{value.other}</small>
              </>
            )}
          </>
        )}
      </dd>
    </div>
  );
}

/** 纳音 of each named pillar, in one row. */
const nayinValue = (pairs: (readonly [pillar: string, index: number])[]): SheetValue => ({
  wide: true,
  lang: 'zh-Latn',
  zh: pairs.map(([pillar, index]) => pillar + almanacNames.nayin[index]![0]).join(' '),
  other: pairs.map(([, index]) => almanacNames.nayin[index]![1]).join(', '),
});
type Values = Partial<Record<AlmanacField, SheetValue>>;
const dayFields = [
  'elements',
  'nayin',
  'mansion',
  'wealth',
  'joy',
  'fortune',
  'fetus',
  'pengzu',
] as const satisfies AlmanacField[];
// These follow from the day alone, so they do not wait for the engine.
function dayValues(date: string, locale: Locale): Values {
  const fortune = fortuneDirection(date),
    joy = joyDirection(date),
    nayin = nayinIndex(date),
    mansion = mansionIndex(date),
    wealth = wealthDirection(date),
    element = dayElements(date),
    fetus = fetusPlace(date),
    key = dayStemBranch(date);
  if (!fortune || !joy || nayin === null || !wealth || !element || !fetus || !key)
    return Object.fromEntries(dayFields.map((id) => [id, 'missing']));
  // Printed directions write 正 before the four cardinal points.
  const compass = (id: Direction) => almanacNames.directions[id][0].replace(/^.$/, '正$&');
  const direction = (id: Direction): SheetValue => ({
    zh: compass(id),
    other: second(almanacNames.directions[id], locale),
  });
  const pinyin = ([zh, other]: readonly [string, string]): SheetValue => ({ zh, other });
  const { elements, fetusAreas, directions } = almanacNames;
  const nayinName = almanacNames.nayin[nayin]!;
  const parts = [
    [sheetLabels.stem, elements[element.stem]!],
    [sheetLabels.branch, elements[element.branch]!],
    [almanacFields.nayin, elements.find(([zh]) => nayinName[0].endsWith(zh))!],
  ] as const;
  const [place, placeOther] = fetusName(fetus.stem, fetus.branch, locale);
  const area = fetusAreas[fetus.inside ? 'inside' : 'outside'];
  const side = fetus.direction === 'centre' ? fetusAreas.centre : directions[fetus.direction];
  const [taboo, tabooOther] = pengzuText(key.stem, key.branch, locale);
  return {
    elements: {
      wide: true,
      zh: parts.map(([label, element]) => label[0] + element[0]).join(' '),
      other: parts.map((part) => part.map((label) => second(label, locale)).join(' ')).join(', '),
    },
    wealth: direction(wealth),
    fetus: {
      wide: true,
      // Inside the room the tables print 北 or 中, outside 正北.
      zh: `${place} ${area[0]}${fetus.inside || fetus.direction === 'centre' ? side[0] : compass(fetus.direction)}`,
      other: `${placeOther}; ${second(area, locale)}, ${second(side, locale)}`,
    },
    pengzu: { wide: true, zh: taboo, other: tabooOther, lang: locale },
    fortune: direction(fortune),
    joy: direction(joy),
    nayin: nayinValue([['日', nayin]]),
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
  // Both year names, in the order of the 年柱 row, while they differ.
  const index = (position: number | null) => (position ? nayinPair(position) : null);
  const pair = (field: typeof facts.year) =>
    field.status === 'available' ? index(cyclePosition(field.value.stem, field.value.branch)) : null;
  const years = new Set([pair(facts.year), index(namePosition(lunarYear ?? ''))]);
  const nayin = [
    ...[...years].map((value) => ['年', value] as const),
    ['月', pair(facts.month)] as const,
    ['日', nayinIndex(date)] as const,
  ].filter((entry): entry is readonly ['年' | '月' | '日', number] => entry[1] !== null);
  return {
    ...dayValues(date, locale),
    nayin: nayinValue(nayin),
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

/** Rows of the sheet: how many cells on a wide sheet, and which fields. */
const rows = {
  pillars: [3, ['year', 'month', 'day']],
  elements: [2, ['nayin', 'elements']],
  day: [4, ['clash', 'officer', 'mansion', 'deity']],
  spirits: [2, ['good', 'bad']],
  directions: [4, ['wealth', 'joy', 'fortune', 'fetus']],
  taboos: [1, ['pengzu']],
} as const satisfies Record<string, readonly [number, readonly AlmanacField[]]>;

export function TongSheng({
  date,
  locale,
  almanac,
  lunar,
  lunarDays,
}: {
  date: string;
  locale: Locale;
  almanac: Almanac;
  lunar: LunarRecord | null;
  lunarDays: 29 | 30 | null;
}) {
  const pack = useDayAdvice(almanac.status !== 'unreviewed');
  const known = values(date, locale, almanac, lunar);
  const lang = secondLocale(locale);
  const position = dayCycle(date)?.position;
  const facts = almanac.status === 'ready' ? almanac.facts : null;
  const state =
    almanac.status === 'unreviewed'
      ? 'pending'
      : almanac.status === 'loading' || (facts && !pack)
        ? 'loading'
        : 'missing';
  const advice =
    (pack &&
      position &&
      facts?.month.status === 'available' &&
      dayAdvice(pack, facts.month.value.branch, position)) ||
    state;
  const special =
    typeof advice === 'object' && position && facts
      ? specialDays(date, {
          yearStem: facts.year.status === 'available' ? facts.year.value.stem : null,
          position,
          lastLunarDay: lunar !== null && lunar.day === lunarDays,
        })
      : [];
  for (const id of ['good', 'bad'] as const)
    known[id] =
      typeof advice === 'string'
        ? advice
        : advice[id].length
          ? {
              zh: advice[id].map(([zh]) => zh).join(' '),
              other: advice[id].map(([, pinyin]) => pinyin).join(', '),
              lang: 'zh-Latn',
            }
          : { zh: sheetLabels.noneListed[0], other: second(sheetLabels.noneListed, locale) };
  const cells = (row: keyof typeof rows) => (
    <dl className="tear-cells" data-cells={rows[row][0]}>
      {rows[row][1].map((id) => (
        <SheetRow key={id} id={id} label={almanacFields[id]} value={known[id] ?? 'pending'} locale={locale} />
      ))}
    </dl>
  );
  const note = (id: 'unreviewed' | 'notMedical' | 'adviceSource') => (
    <>
      <span lang="zh-Hans">{sheetLabels[id][0]}</span> /{' '}
      <span lang={lang}>{second(sheetLabels[id], locale)}</span>
    </>
  );
  return (
    <section className="tear-block tong-sheng" aria-labelledby="tong-title">
      <h2 id="tong-title">
        <span lang="zh-Hans">{sheetLabels.almanac[0]}</span>{' '}
        <small lang={lang}>{second(sheetLabels.almanac, locale)}</small>
      </h2>
      {cells('pillars')}
      {cells('elements')}
      <AdviceBoxes {...{ advice, special, locale }} />
      {cells('day')}
      {cells('spirits')}
      {cells('directions')}
      {cells('taboos')}
      <HourStrip date={date} locale={locale} pending={almanac.status === 'unreviewed'} />
      <p className="tear-key">
        {note('unreviewed')}
        {typeof known.pengzu === 'object' && <> · {note('notMedical')}</>}
        {typeof advice === 'object' && (
          <>
            <br />
            {note('adviceSource')}
          </>
        )}
      </p>
    </section>
  );
}

/** The twelve hours at a glance: 吉 for a yellow-path hour, 凶 for a black one, 破 for the clash. */
function HourStrip({ date, locale, pending }: { date: string; locale: Locale; pending: boolean }) {
  const hours = dayHours(date);
  const lang = secondLocale(locale);
  if (pending || !hours)
    return (
      <dl className="tear-cells" data-cells={1}>
        <SheetRow
          id="hours"
          label={almanacFields.hours}
          value={pending ? 'pending' : 'missing'}
          locale={locale}
        />
      </dl>
    );
  const pair = (label: readonly [string, string, string, string]) => (
    <>
      <b lang="zh-Hans">{label[0]}</b> <small lang={lang}>{second(label, locale)}</small>
    </>
  );
  return (
    <div className="tear-hours" data-field="hours" data-state="ready">
      <h3>
        {pair(almanacFields.hours)}{' '}
        <span className="tear-legend">
          {pair(sheetLabels.lucky)} · {pair(sheetLabels.unlucky)} · <b lang="zh-Hans">破</b>{' '}
          <small lang={lang}>{second(almanacFields.clash, locale)}</small>
        </span>
      </h3>
      <ol>
        {hours.map((hour) => {
          const luck = sheetLabels[hour.yellow ? 'lucky' : 'unlucky'];
          return (
            <li key={hour.branch} data-path={hour.yellow ? 'yellow' : 'black'}>
              <b lang="zh-Hans">{cycleName(hour.stem, hour.branch).name}</b>{' '}
              <small>{hourTime(hour.branch)}</small>{' '}
              <span lang="zh-Hans">
                <strong>{luck[0]}</strong>
                {hour.marks.includes('day-break') && ' 破'}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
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
