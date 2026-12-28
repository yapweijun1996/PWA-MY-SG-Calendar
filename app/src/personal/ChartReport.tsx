import { useId, useState } from 'react';
import { ReadingSize } from './ReadingSize';
import { ZiweiReading } from './ZiweiReading';
import { BaziReading } from './BaziReading';
import { ChartSynthesis } from './ChartSynthesis';
import { PersonalPath } from './PersonalPath';
import { pathLabels } from './personalPathLabels';
import { PrintAction } from './PrintAction';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { addDays } from '../domain/civil-date';
import { cycleName } from '../domain/day-cycle';
import { baziDepthReport } from './baziDepthRules';
import { baziLabels } from './baziLabels';
import { branches, stems } from './common';
import {
  CYCLE_METHOD,
  READING_METHOD,
  cycleBasis,
  decades,
  visibleRelations,
  type Direction,
} from './dayunCycles';
import { dayunLabels } from './dayunLabels';
import { labels } from './labels';
import type { PrivateBazi } from './privateAdapter';
import type { BaziResult, ZiweiResult } from './protocol';
import { reportLabels, reportClockRule } from './reportLabels';
import { ziweiDepthReport } from './ziweiDepth';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import { annualLayer, decadeLayer, natalLayers, yearCount } from './ziweiLayers';
import './report.css';

type Result = BaziResult | PrivateBazi | ZiweiResult | undefined;
type Props = {
  initialSynthesis?: boolean;
  offsetSeconds?: number;
  offset?: string;
  locale: Locale;
  date: string;
  clock: string | null;
  place: string | undefined;
  zone: string | undefined;
  bazi: Result;
  ziwei: Result;
  palace: number;
  baziPolicy: number;
  ziweiPolicy: number;
  History?: typeof import('./History').History | undefined;
  synthetic: boolean;
};

function hasSolarTime(result: BaziResult): result is PrivateBazi & { solarMinute: number } {
  return 'solarMinute' in result && typeof result.solarMinute === 'number';
}

function pair(locale: Locale, stem: number, branch: number) {
  const { name, pinyin } = cycleName(stem, branch);
  return locale === 'zh-Hans' ? name : name + ' ' + pinyin;
}

function Notes({ lines }: { lines: string[] }) {
  return lines.length > 0 ? (
    <ul className="pc-report-notes">
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  ) : null;
}

export function ChartReport(props: Props) {
  const id = useId();
  const [source, show] = useState<Pick<Props, 'bazi' | 'ziwei' | 'initialSynthesis'> | null>(
    props.initialSynthesis ? { bazi: props.bazi, ziwei: props.ziwei, initialSynthesis: true } : null,
  );
  const open = source !== null && source.bazi === props.bazi && source.ziwei === props.ziwei;
  if (source && !open) show(null);
  const { locale } = props;
  const l = reportLabels(locale);
  if (!props.bazi && !props.ziwei) return null;
  return (
    <section className="pc-report pc-panel" lang={locale}>
      <button
        type="button"
        className="pc-report-toggle pc-disclosure"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => show(open ? null : { bazi: props.bazi, ziwei: props.ziwei })}
      >
        <Icon name="document" />
        {l.title}
        <Icon name="down" />
      </button>
      <div id={id} hidden={!open}>
        {open && <Preview {...props} initialSynthesis={!!source.initialSynthesis} />}
      </div>
    </section>
  );
}

function Preview({
  initialSynthesis,
  offsetSeconds,
  offset = 'UTC+08:00',
  locale,
  date,
  clock,
  place,
  zone,
  bazi,
  ziwei,
  palace,
  baziPolicy,
  ziweiPolicy,
  synthetic,
  History,
}: Props) {
  const [notes, include] = useState(false);
  const [layers, overlay] = useState(false);
  const [synthesis, setSynthesis] = useState(!!initialSynthesis);
  const [path, setPath] = useState(false);
  const [dy, setDy] = useState<Direction | null>(null);
  const [dx, setDx] = useState<Direction | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const l = reportLabels(locale),
    p = labels(locale),
    b = baziLabels(locale),
    z = ziweiLabels(locale),
    d = dayunLabels(locale),
    a = layerLabels(locale);
  const bz = bazi && 'pillars' in bazi ? bazi : null;
  const zw = ziwei && 'palaces' in ziwei ? ziwei : null;
  const ziweiGap =
    ziwei && 'unavailable' in ziwei
      ? ziwei.unavailable === 'time'
        ? l.needed
        : ziwei.unavailable === 'lunar'
          ? l.lunar
          : l.unavailable
      : clock === null
        ? l.needed
        : l.missing;
  const minute = clock === null ? null : Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  const basis = bz && cycleBasis(bz, date, minute, offsetSeconds);
  const relations = notes && bz && visibleRelations(bz);
  const period = zw && decadeLayer(zw, dx);
  const annual = zw && annualLayer(zw, year);
  const extra = zw && layers && natalLayers(zw);
  const ranges = typeof basis === 'object' && basis && dy ? decades(basis, dy) : null;
  const day = bz?.pillars[2];
  const corrected = bz && hasSolarTime(bz) ? bz : null;
  const direction = (name: string, value: Direction | null, set: (value: Direction | null) => void) => (
    <label>
      {name}
      <select
        value={value ?? ''}
        onChange={(e) =>
          set(e.target.value === 'forward' ? 'forward' : e.target.value === 'reverse' ? 'reverse' : null)
        }
      >
        <option value="">{l.off}</option>
        <option value="forward">{d.forward}</option>
        <option value="reverse">{d.reverse}</option>
      </select>
    </label>
  );
  const selection = JSON.stringify([locale, notes, layers, path, synthesis, dy, dx, year, palace]);
  const sheet = (
    <article className="pc-report-sheet" lang={locale}>
      <header>
        <h2>
          {l.title}
          {synthetic && <span className="pc-stamp">{p.example}</span>}
        </h2>
        <p>{[place, date, clock ?? p.unknown, zone, offset].filter(Boolean).join(' · ')}</p>
        <p className="pc-report-warning">{l.warning}</p>
      </header>
      {bz ? (
        <section>
          <BaziReading
            result={bz}
            locale={locale}
            evidence={
              <>
                {' '}
                <h4>{b.caption}</h4>
                {locale === 'zh-Hans' && (
                  <p className="pc-report-guide">
                    出生的年、月、日、时各用两个字表示，合起来就是八字。
                    {day && 'stem' in day
                      ? '你出生那天是「' +
                        pair(locale, day.stem, day.branch) +
                        '」，第一个字「' +
                        stems[day.stem] +
                        '」叫日主，五行属' +
                        b.elements[day.element] +
                        '。表里的十神用来说明其他字跟它的关系。'
                      : '目前还不能确定出生那天是哪两个字，所以跟这一天有关的内容先留空。'}
                  </p>
                )}
                <p>{reportClockRule(locale, baziPolicy)}</p>
                {corrected && (
                  <p>
                    {l.solar} · {addDays(date, corrected.solarDayShift)}{' '}
                    {String(Math.floor(corrected.solarMinute / 60)).padStart(2, '0')}:
                    {String(corrected.solarMinute % 60).padStart(2, '0')} ({corrected.correction?.toFixed(1)}{' '}
                    min)
                  </p>
                )}
                <dl>
                  {bz.pillars.map((pillar, i) => (
                    <div key={i}>
                      <dt>{b.names[i]}</dt>
                      <dd>
                        {'unavailable' in pillar ? (
                          b.reason(pillar, i)
                        ) : (
                          <>
                            <strong>{pair(locale, pillar.stem, pillar.branch)}</strong> ·{' '}
                            {b.elements[pillar.element]} ·{' '}
                            {i === 2 ? b.master : pillar.tenGod === null ? b.noMaster : b.gods[pillar.tenGod]}
                          </>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                {bz.hourBasis !== null && (
                  <p>
                    {b.basis} · {stems[bz.hourBasis]}
                  </p>
                )}
              </>
            }
          />
          {notes && (
            <Notes
              lines={[
                ...(relations
                  ? [
                      d.limit + ' · ' + READING_METHOD,
                      ...relations.rows.map(({ index, god }) =>
                        [
                          b.names[index],
                          b.gods[god],
                          d.polarity[god % 2],
                          d.meanings[Math.floor(god / 2)],
                        ].join(' · '),
                      ),
                    ]
                  : [d.noReading]),
                ...baziDepthReport(bz, locale),
              ]}
            />
          )}
          {typeof basis === 'string' && <p>{d.missing[basis]}</p>}
          {dy && ranges && (
            <div className="pc-report-cycles">
              <h4>
                {d.title} · {d[dy]}
              </h4>
              <p>
                {d.ages} · {CYCLE_METHOD}
              </p>
              {locale === 'zh-Hans' && (
                <p>每一格代表大约十年。下面的年龄是估算的开始时间，不能用来断定哪一年会发生什么事。</p>
              )}
              <p>{d.timing}</p>
              <ol className="pc-report-decades">
                {ranges.map((r) => (
                  <li key={r.name}>
                    <strong>
                      {r.name}
                      {locale !== 'zh-Hans' && ' ' + r.pinyin}
                    </strong>{' '}
                    · {d.age(r.earliest)}
                    {r.latest !== r.earliest && ' – ' + d.age(r.latest)}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      ) : (
        <p>
          {p.bazi} · {l.missing}
        </p>
      )}
      {zw ? (
        <section>
          <h3>
            {p.ziwei} · {z.bureau[zw.bureau - 2]}
          </h3>
          <ZiweiReading locale={locale} chart={zw} selected={palace} showHua={!!extra} />
          <p>
            {locale === 'zh-Hans' && (
              <>
                下表把生活分成十二个话题。想了解自己，先看命宫。想聊伴侣关系，可以看夫妻宫。星名是传统的记号，空宫只表示这里没有列出的主星。
                <br />
              </>
            )}
            {z.lunar} · {zw.lunar.year} / {zw.lunar.leap && z.leap}
            {zw.lunar.month} / {zw.lunar.day} · {z.hour} {branches[zw.hourBranch]} ({l.civil})
          </p>
          <p>
            {p.leap} · {p.policies.ziwei[ziweiPolicy]} · {z.effective} {zw.effectiveMonth}
          </p>
          {extra && (
            <p>
              {a.names.aux} · {a.names.hua} · {a.huaRule}
            </p>
          )}
          {(dx || annual) && <p>{a.ageRule}</p>}
          {dx && (
            <p>
              {a.names.decade} · {d[dx]} · {a.sui}
            </p>
          )}
          {annual && (
            <p>
              {a.names.annual} {annual.year} · {pair(locale, annual.stem, annual.branch)} · {a.sui}{' '}
              {annual.age}
            </p>
          )}
          <dl className="pc-report-palaces">
            {zw.palaces.map(({ branch, stem }, i) => {
              const stars = zw.stars.flatMap((v, id) => (v === branch ? [z.stars[id]] : []));
              const aux = extra
                ? extra.auxiliary.flatMap((v, id) => (v === branch ? [a.stars[id]] : []))
                : [];
              const changes = extra
                ? extra.changes.flatMap(({ branch: v, star }, id) =>
                    v === branch ? [(z.stars[star] ?? a.stars[star - 14]) + ' ' + a.changes[id]] : [],
                  )
                : [];
              const span = period?.[i];
              return (
                <div key={i}>
                  <dt>
                    {z.palaces[i]} {branch === zw.body && '· ' + z.body}
                  </dt>
                  <dd>
                    <strong>{pair(locale, stem, branch)}</strong> ·{' '}
                    {stars.length ? stars.join(' · ') : z.empty}
                    {(aux.length > 0 || changes.length > 0) && (
                      <small>{[...aux, ...changes].join(' · ')}</small>
                    )}
                    {span && (
                      <small>
                        {a.decade} · {span.first}–{span.last} ({span.year}–{span.end})
                      </small>
                    )}
                    {annual && (
                      <small>
                        {a.year} · {z.palaces[annual.roles[i]!]}
                      </small>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
          {extra && zw.lunar.leap && <p>{a.monthGap}</p>}
          {notes && (
            <>
              <h4>{z.palaces[palace]}</h4>
              <Notes lines={ziweiDepthReport(zw, locale, palace)} />
            </>
          )}
        </section>
      ) : (
        <p>
          {p.ziwei} · {ziweiGap}
        </p>
      )}
      {synthesis && (
        <ChartSynthesis locale={locale} bazi={bz} ziwei={zw} ziweiGap={ziweiGap} synthetic={synthetic} />
      )}
      {path && (
        <PersonalPath
          locale={locale}
          bazi={bz}
          ziwei={zw}
          ziweiGap={ziweiGap}
          dy={dy}
          dx={dx}
          issue={typeof basis === 'string' ? basis : null}
          ranges={ranges}
          periods={period}
          synthetic={synthetic}
        />
      )}
    </article>
  );
  return (
    <div className="pc-report-content">
      <p>{l.scope}</p>
      {(bz || zw) && (
        <fieldset>
          <legend>{l.options}</legend>
          <label>
            <input type="checkbox" checked={notes} onChange={(e) => include(e.target.checked)} />
            {l.notes}
          </label>
          {zw && (
            <label>
              <input type="checkbox" checked={layers} onChange={(e) => overlay(e.target.checked)} />
              {a.names.aux} · {a.names.hua}
            </label>
          )}
          {typeof basis === 'string' ? <p>{d.missing[basis]}</p> : basis && direction(d.title, dy, setDy)}
          {zw && (
            <>
              {direction(a.names.decade, dx, setDx)}
              <label>
                {a.lunarYear}
                <select
                  value={year ?? ''}
                  onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{l.off}</option>
                  {Array.from({ length: yearCount(zw) }, (_, i) => zw.lunar.year + i).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <label>
            <input data-path="" type="checkbox" checked={path} onChange={(e) => setPath(e.target.checked)} />
            {pathLabels(locale).title}
          </label>
          <label>
            <input
              data-synthesis=""
              type="checkbox"
              checked={synthesis}
              onChange={(e) => setSynthesis(e.target.checked)}
            />
            {l.synthesis}
          </label>
        </fieldset>
      )}
      {History && <History key={selection} locale={locale} kind="personal" />}
      <ReadingSize locale={locale} />
      {sheet}
      <PrintAction key={'print' + selection} locale={locale} sheet={sheet} />
    </div>
  );
}
