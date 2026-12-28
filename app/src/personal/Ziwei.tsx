import { revealChartTarget } from './ChartJump';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { branchNames, cycleName } from '../domain/day-cycle';
import { branches, stems, useCompact } from './common';
import type { ZiweiResult } from './protocol';
import { palaceNames, starNames, ziweiLabels } from './ziweiLabels';
import {
  annualLayer,
  activeDecade,
  decadeLayer,
  layerMethod,
  natalLayers,
  yearCount,
  type Direction,
  type Layer,
} from './ziweiLayers';
import { layerLabels } from './ziweiLayerLabels';
import { depthLabels, depthMethod, ziweiDepth, type Trace, type Step, type Navigate } from './ziweiDepth';
import './ziwei.css';
import { FlightMap, flightView } from './ZiweiFlights';
import { flightLabels } from './ziweiFlightLabels';
import { compareLabels } from './ziweiCompareLabels';
import { Trail, ZiweiCompare } from './ZiweiCompare';
import { ZiweiReading } from './ZiweiReading';

type Props = {
  result: Exclude<ZiweiResult, { unavailable: string }>;
  locale: Locale;
  selected: number;
  onSelect: (id: number) => void;
  policy: number;
};

// Row and column for each branch starting with Zi. The palace names rotate,
// while the Tiger and Monkey branches always occupy opposite corners.
const ring = [
  [4, 3],
  [4, 2],
  [4, 1],
  [3, 1],
  [2, 1],
  [1, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
] as const;

const dipper = [
  [92, 76],
  [124, 70],
  [148, 84],
  [170, 103],
  [198, 100],
  [207, 76],
  [166, 79],
];
const cloud =
  'M0 19h15c4 0 6-3 4-6s-7-2-6 1c-4-5 3-10 8-7C22-3 37-2 38 7c8-3 14 4 10 9 6 0 9 7 22 7-10 4-18-3-26-1-6 2-12 1-13-3-2-6 7-9 8-4 1 4-5 4-4 1M0 24h20c6 0 5-5 9-5m-27 8h21c9 0 9 7 24 4';
function Engraving({ branch }: { branch: number }) {
  const [row, col] = ring[branch]!;
  const angle = (Math.atan2(col - 2.5, 2.5 - row) * 180) / Math.PI;
  return (
    <svg
      className="zw-engraving"
      viewBox="0 0 300 250"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
      aria-hidden="true"
    >
      <g transform="translate(150 125)">
        <circle r="118" />
        <circle r="114" strokeWidth=".5" />
        <circle r="110" strokeDasharray=".8 3.04" strokeWidth="3" />
        <circle r="99" strokeWidth=".6" />
        <circle r="79" strokeDasharray="1.2 3.9" opacity=".55" />
        {Array.from({ length: 24 }, (_, i) => (
          <g key={i} transform={`rotate(${15 * i})`}>
            <path d={i % 2 ? 'M0-114v8' : 'M0-118v20'} />
            {i % 3 === 0 && (
              <>
                <circle cy="-121" r="1.7" fill="currentColor" />
                <path d="M0-98v23" strokeDasharray="2 3" />
              </>
            )}
          </g>
        ))}
      </g>
      <g transform="translate(150 125)">
        <g className="zw-pointer" data-branch={branch} style={{ transform: 'rotate(' + angle + 'deg)' }}>
          <path d="M-19 -107 Q0 -113 19 -107" fill="none" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 -124 7 -111 0 -96 -7 -111Z" fill="currentColor" />
        </g>
      </g>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 125h49m142 0h49M150 7v58" strokeDasharray="8 3 1 3" />
        <path d="M67 151Q150 79 233 151" strokeDasharray="2 3" />
        <path d={cloud} transform="translate(0 167)" />
        <path d={cloud} transform="translate(300 164) scale(-1 1)" />
        <path d={cloud} transform="translate(0 25) scale(.83)" />
        <path d={cloud} transform="translate(300 57) scale(-.65 .65)" />
      </g>
      <g fill="currentColor">
        {[
          [91, 111],
          [101, 96],
          [139, 44],
          [131, 98],
          [171, 52],
          [224, 111],
          [182, 68],
          [66, 137],
          [82, 160],
          [232, 141],
          [107, 54],
          [147, 101],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r=".9" />
        ))}
        <polyline points={dipper.map((p) => p.join(',')).join(' ')} strokeWidth="1.3" fill="none" />
        {dipper.map(([x, y]) => (
          <path key={x} transform={`translate(${x} ${y})`} d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z" />
        ))}
      </g>
    </svg>
  );
}

export function Ziwei(props: Props) {
  const preview =
    import.meta.env.MODE === 'mobile-charts' ||
    import.meta.env.MODE === 'charts' ||
    import.meta.env.MODE === 'private-charts';
  return preview ? <LayeredChart {...props} /> : <Chart {...props} />;
}

type Overlay = {
  showHua: boolean;
  controls: ReactNode;
  depth: ReactNode;
  launch: ReactNode;
  route: ReactNode;
  compare: ReactNode;
  axis: ReactNode;
  badges: (id: number, full: boolean) => ReactNode;
};

function Chart({ result, locale, selected, onSelect, policy, overlay }: Props & { overlay?: Overlay }) {
  const zh = locale === 'zh-Hans';
  const labels = ziweiLabels(locale);
  const compact = useCompact(zh ? '(max-width: 22rem)' : '(max-width: 36rem)');
  const [userList, setList] = useState<boolean>();
  const list = userList ?? compact;
  const detailId = useId();
  const detail = useRef<HTMLHeadingElement>(null);
  const current = useRef<HTMLButtonElement>(null);
  const { palaces, stars, lunar, body } = result;
  const palace = palaces[selected]!;
  const pair = (id: number) => stems[palaces[id]!.stem]! + branches[palaces[id]!.branch]!;
  const branchName = (branch: number) => (
    <>
      <span lang="zh-Hans">{branches[branch]}</span>
      {!zh && <span lang="zh-Latn"> · {branchNames[branch]}</span>}
    </>
  );
  const starIds = (branch: number) => stars.flatMap((at, id) => (at === branch ? [id] : []));
  const major = starIds(palace.branch);
  const bureau = labels.bureau[result.bureau - 2];
  const date = zh
    ? `${lunar.year}年${lunar.leap ? labels.leap : ''}${lunar.month}月${lunar.day}日`
    : `${lunar.year} / ${lunar.leap ? labels.leap : ''}${lunar.month} / ${lunar.day}`;
  const select = (id: number) => {
    onSelect(id);
    if (window.matchMedia?.('(max-width: 960px)').matches) revealChartTarget(detail.current);
  };
  return (
    <div className="pc-layout pc-zw" lang={locale}>
      <section className="zw-chart" aria-label={labels.title}>
        <button
          type="button"
          className="zw-current"
          aria-controls={detailId}
          onClick={() => revealChartTarget(detail.current)}
        >
          <strong>
            {labels.palaces[selected]} · <span lang="zh-Hans">{pair(selected)}</span>
          </strong>
          <span>{major.map((i) => labels.stars[i]).join(' · ') || labels.empty}</span>
          <Icon name="down" />
        </button>
        {overlay?.controls}
        <div className="zw-tools">
          {overlay?.launch ?? <span>{labels.hint}</span>}
          <div className="zw-modes" role="group" aria-label={labels.title}>
            <button type="button" aria-pressed={!list} onClick={() => setList(false)}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
                aria-hidden="true"
              >
                <path d="M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z" />
              </svg>
              {labels.grid}
            </button>
            <button type="button" aria-pressed={list} onClick={() => setList(true)}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2 4h1m4 0h9M2 9h1m4 0h9M2 14h1m4 0h9" />
              </svg>
              {labels.list}
            </button>
          </div>
        </div>
        {overlay?.route}
        <div className={`pc-panel zw-map ${list ? 'zw-list' : 'zw-grid'}`}>
          <ol role="list" aria-label={labels.title}>
            {palaces.map(({ branch }, id) => {
              const [gridRow, gridColumn] = ring[branch]!;
              const names =
                starIds(branch)
                  .map((i) => labels.stars[i])
                  .join(zh ? ' ' : ' · ') || labels.empty;
              return (
                <li key={id} style={list ? undefined : { gridRow, gridColumn }}>
                  <button
                    type="button"
                    aria-pressed={id === selected}
                    aria-controls={detailId}
                    ref={id === selected ? current : undefined}
                    onClick={() => select(id)}
                  >
                    {id === selected && <Icon name="check" />}
                    <strong>{labels.palaces[id]}</strong>
                    <span className="zw-names">{names}</span>
                    <span className="zw-branch">
                      <span lang="zh-Hans">{pair(id)}</span>
                      {branch === body && <b>{labels.body}</b>}
                    </span>
                    {overlay?.badges(id, false)}
                  </button>
                </li>
              );
            })}
          </ol>
          {!list && (
            <div className="zw-axis">
              {overlay?.axis ?? (
                <>
                  <Engraving branch={palace.branch} />
                  <div>
                    <strong>{bureau}</strong>
                    <span>{labels.natal}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        {overlay?.compare}
      </section>
      <section id={detailId} className="pc-panel pc-inspector zw-detail" aria-labelledby={detailId + '-name'}>
        <div className="zw-navigation">
          <button type="button" aria-label={labels.previous} onClick={() => onSelect((selected + 11) % 12)}>
            <Icon name="left" />
          </button>
          <h3 id={detailId + '-name'} tabIndex={-1} ref={detail} aria-live="polite" aria-atomic="true">
            {labels.palaces[selected]}
            {!zh && <span lang="zh-Hans">{palaceNames['zh-Hans'][selected]}</span>}
          </h3>
          <button type="button" aria-label={labels.next} onClick={() => onSelect((selected + 1) % 12)}>
            <Icon name="right" />
          </button>
        </div>
        <div className="zw-markers">
          <span lang="zh-Hans">{pair(selected)}</span>
          {!zh && <span lang="zh-Latn">{cycleName(palace.stem, palace.branch).pinyin}</span>}
          {palace.branch === body && <b>{labels.body}</b>}
        </div>
        {overlay?.badges(selected, true)}
        <div className="zw-reading-stars" role="group" aria-label={labels.major}>
          {major.length ? (
            major.map((id) => (
              <div key={id} className="zw-star">
                <svg viewBox="0 0 48 48" stroke="currentColor" fill="none" aria-hidden="true">
                  <path
                    d={
                      id < 6
                        ? 'M24 1l3 20 20 3-20 3-3 20-3-20-20-3 20-3ZM9 9l10 10m10 10 10 10M9 39l10-10m10-10 10-10'
                        : 'M24 2Q33 7 33 15Q41 15 46 24Q41 33 33 33Q33 41 24 46Q15 41 15 33Q7 33 2 24Q7 15 15 15Q15 7 24 2Z'
                    }
                  />
                  <path fill="currentColor" d="M24 10l2 12 12 2-12 2-2 12-2-12-12-2 12-2Z" />
                </svg>
                <strong lang="zh-Hans">{starNames[id]}</strong>
                {!zh && <span>{labels.stars[id]}</span>}
              </div>
            ))
          ) : (
            <p className="zw-empty">{labels.empty}</p>
          )}
        </div>
        <ZiweiReading
          interactive
          locale={locale}
          chart={result}
          selected={selected}
          showHua={!!overlay?.showHua}
        />
        <details>
          <summary>
            {labels.placement}
            <Icon name="down" />
          </summary>
          <dl>
            <dt>{labels.palaces[0]}</dt>
            <dd lang="zh-Hans">{pair(0)}</dd>
            <dt>{labels.bureauLabel}</dt>
            <dd>{bureau}</dd>
            <dt>{labels.stars[0]}</dt>
            <dd>{branchName(stars[0]!)}</dd>
            <dt>{labels.stars[6]}</dt>
            <dd>{branchName(stars[6]!)}</dd>
          </dl>
          <p>{labels.rule}</p>
        </details>
        <details>
          <summary>
            {labels.method}
            <Icon name="down" />
          </summary>
          <dl>
            <dt>{labels.lunar}</dt>
            <dd>{date}</dd>
            <dt>{labels.effective}</dt>
            <dd>{result.effectiveMonth}</dd>
            <dt>{labels.hour}</dt>
            <dd>{branchName(result.hourBranch)}</dd>
            <dt>{labels.body}</dt>
            <dd>{branchName(body)}</dd>
          </dl>
          <p>{labels.convention}</p>
          {lunar.leap && <p>{labels.policies[policy]}</p>}
          <p>{labels.source}</p>
        </details>
        {overlay?.depth}
        <button type="button" className="zw-return" onClick={() => revealChartTarget(current.current)}>
          {labels.back}
        </button>
      </section>
    </div>
  );
}

// Derive every mark from the existing resolved
// chart, never from a second entry of the birth data or a browser clock.
function LayeredChart(props: Props) {
  const { result, locale } = props;
  const { palaces, lunar } = result;
  const l = layerLabels(locale);
  const base = ziweiLabels(locale);
  const [enabled, setEnabled] = useState({ aux: false, hua: false, decade: false, annual: false });
  const [direction, setDirection] = useState<Direction | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [inspect, setInspect] = useState(false);
  const [trace, choose] = useState<Trace>({ mode: 'out' });
  const [history, setHistory] = useState<Step[]>([]);
  // Selections from the parent timeline start a fresh trail.
  const steps = history.at(-1)?.to === props.selected ? history : [];
  if (history.length && !steps.length) setHistory([]);
  const navigate: Navigate = (id, via = 'visit', key) => {
    if (id === props.selected) return;
    if (inspect) {
      const previous = key === undefined ? trace : { mode: trace.mode, key };
      setHistory([...steps.slice(-11), { from: props.selected, to: id, via, trace: previous }]);
      if (via !== 'flight' && via !== 'target-opposite') choose({ mode: trace.mode });
    }
    props.onSelect(id);
  };
  function rewind(index: number) {
    const step = steps[index]!;
    if (index === 0) details.current?.querySelector('summary')?.focus();
    setHistory(steps.slice(0, index));
    choose(step.trace);
    props.onSelect(step.from);
  }
  const details = useRef<HTMLDetailsElement>(null);
  const detailsId = useId();
  const depth = inspect ? ziweiDepth(result, locale, props.selected) : null;
  const view = depth ? flightView({ depth, result, locale, trace, choose, select: navigate }) : null;
  const launch = (
    <button
      type="button"
      className="pc-text zw-launch"
      title={base.hint}
      aria-expanded={inspect}
      aria-controls={detailsId}
      onClick={() => {
        if (details.current) details.current.open = !details.current.open;
      }}
    >
      <Icon name="layers" />
      {flightLabels(locale).toggle}
      <Icon name={inspect ? 'down' : 'right'} />
    </button>
  );
  const axis = depth && (
    <FlightMap
      ring={ring}
      relatives={depth.relatives.map((r) => palaces[r.id]!.branch)}
      path={
        view?.active
          ? { source: palaces[view.active.source]!.branch, target: palaces[view.active.id]!.branch }
          : null
      }
    />
  );
  const natal = enabled.aux || enabled.hua ? natalLayers(result) : null;
  const decades = enabled.decade ? decadeLayer(result, direction) : null;
  const reference = enabled.annual || enabled.decade ? annualLayer(result, year) : null;
  const annual = enabled.annual ? reference : null;
  const decadeRoles = activeDecade(result, decades, reference?.age);
  const active = decadeRoles?.id ?? -1;
  const compare = reference && (annual || decadeRoles) && (
    <ZiweiCompare
      chart={result}
      locale={locale}
      year={reference.year}
      selected={props.selected}
      select={navigate}
      depth={depth}
      edge={view?.active}
      mark={view?.mark}
      annual={annual}
      decade={decadeRoles}
    />
  );
  const yearPalace = annual?.roles.indexOf(0);
  const layers: Layer[] = ['aux', 'hua', 'decade', 'annual'];
  const count = layers.filter((id) => enabled[id]).length;
  const hasGap =
    natal && ((enabled.aux && lunar.leap) || (enabled.hua && natal.changes.some((c) => c.branch === null)));
  const controls = (
    <details className="zw-layers pc-panel" data-method={layerMethod}>
      <summary>
        <Icon name="layers" />
        <span>{l.title}</span>
        {count > 0 && <b>{count}</b>}
        {reference && <span>{reference.year}</span>}
        <Icon name="down" />
      </summary>
      <div className="zw-switches">
        {layers.map((id) => (
          <button
            type="button"
            data-layer={id}
            key={id}
            aria-pressed={enabled[id]}
            onClick={() => setEnabled((old) => ({ ...old, [id]: !old[id] }))}
          >
            {enabled[id] && <Icon name="check" />}
            {l.names[id]}
          </button>
        ))}
      </div>
      {natal && (
        <div className="zw-explain">
          <strong>
            {l.natal} ·{' '}
            <span lang="zh-Hans">
              {lunar.year} {stems[natal.stem]}
              {branches[natal.branch]}
            </span>
          </strong>
          {enabled.aux && <p>{l.auxRule}</p>}
          {enabled.hua && <p>{l.huaRule}</p>}
          {hasGap && <p className="zw-gap">{l.monthGap}</p>}
        </div>
      )}
      {(enabled.decade || enabled.annual) && (
        <div className="zw-explain">
          <div className="zw-choices">
            {enabled.decade && (
              <label className="zw-direction">
                {l.direction}
                <select
                  value={direction ?? ''}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDirection(value === 'forward' || value === 'reverse' ? value : null);
                  }}
                >
                  <option value="">{l.choose}</option>
                  <option value="forward">{l.next}</option>
                  <option value="reverse">{l.reverse}</option>
                </select>
              </label>
            )}
            <label className="zw-year">
              {l.lunarYear}
              <select
                value={year ?? ''}
                onChange={(event) => setYear(event.target.value ? Number(event.target.value) : null)}
              >
                <option value="">{l.choose}</option>
                {Array.from({ length: yearCount(result) }, (_, i) => (
                  <option key={i} value={lunar.year + i}>
                    {lunar.year + i}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {reference && (
            <div className="zw-cycle">
              <strong>
                {reference.year}{' '}
                <span lang="zh-Hans">
                  {stems[reference.stem]}
                  {branches[reference.branch]}
                </span>{' '}
                · {l.sui} {reference.age}
              </strong>
              {yearPalace !== undefined && (
                <span>
                  {l.year} · {base.palaces[0]} → {base.palaces[yearPalace]}
                </span>
              )}
              {decades && (
                <span>
                  {l.decade} · {active < 0 ? l.noDecade : base.palaces[active]}
                </span>
              )}
            </div>
          )}
          {enabled.decade && <p>{l.directionRule}</p>}
          <p>{l.ageRule}</p>
        </div>
      )}
    </details>
  );
  function badges(id: number, full: boolean) {
    const endpoint = !full && view?.mark(id);
    const role = !full && depth?.relatives.find((row) => row.id === id)?.role;
    const branch = palaces[id]!.branch;
    const decade = decades?.[id];
    const aux = enabled.aux ? natal?.auxiliary.flatMap((at, i) => (at === branch ? [l.stars[i]] : [])) : null;
    const changes = enabled.hua
      ? natal?.changes.flatMap(({ star, branch: at }, i) => {
          if (at !== branch) return [];
          const target = star < 14 ? base.stars[star] : l.stars[star - 14];
          return [
            <span key={i} data-kind="hua">
              {target} · {l.changes[i]}
            </span>,
          ];
        })
      : null;
    if (!endpoint && !role && !aux?.length && !changes?.length && !annual && !decade) return null;
    return (
      <span className="zw-extra">
        {endpoint && <span data-kind="flight">{endpoint}</span>}
        {role && <span data-kind="relation">{role}</span>}
        {!!aux?.length && (
          <span data-kind="aux">
            {full && l.names.aux + ' · '}
            {aux.join(' · ')}
          </span>
        )}
        {changes}
        {decadeRoles && (
          <span data-kind="decade-role">
            {l.decade} · {base.palaces[decadeRoles.roles[id]!]}
          </span>
        )}
        {decade && (
          <span data-kind="decade" data-current={id === active}>
            {id === active && '● '}
            {full && !decadeRoles && l.decade + ' · '}
            {l.sui}{' '}
            <span>
              {decade.first}–{decade.last}
            </span>
            {full && (
              <span>
                {' '}
                · {decade.year}–{decade.end}
              </span>
            )}
          </span>
        )}
        {annual && (
          <span data-kind="annual" data-current={id === yearPalace}>
            {l.year} · {base.palaces[annual.roles[id]!]}
          </span>
        )}
      </span>
    );
  }

  function link(row: { id: number; heading: string; value: string }, index: number) {
    const roles = [
      decadeRoles && l.decade + ' · ' + base.palaces[decadeRoles.roles[row.id]!],
      annual && l.year + ' · ' + base.palaces[annual.roles[row.id]!],
    ]
      .filter(Boolean)
      .join(' / ');
    const content = (
      <span>
        <b>{row.heading}</b>
        <span>{row.value}</span>
        {roles && <small className="zw-role-names">{roles}</small>}
      </span>
    );
    return row.id < 0 || row.id === props.selected ? (
      <div key={index} className="zw-depth-row">
        {content}
      </div>
    ) : (
      <button
        key={index}
        type="button"
        className="zw-depth-row"
        onClick={() => navigate(row.id, index === 3 ? 'opposite' : 'trine')}
      >
        {content}
        <Icon name="right" />
      </button>
    );
  }
  const inspector = (
    <details
      ref={details}
      id={detailsId}
      className="zw-depth"
      data-method={depthMethod}
      onToggle={(e) => {
        setInspect(e.currentTarget.open);
        if (!e.currentTarget.open) {
          choose({ mode: 'out' });
          setHistory([]);
        }
      }}
    >
      <summary>
        {depthLabels(locale).title}
        <Icon name="down" />
      </summary>
      {depth && (
        <>
          {steps.length > 0 && (
            <Trail
              locale={locale}
              steps={steps}
              rewind={rewind}
              reset={() => {
                details.current?.querySelector('summary')?.focus();
                setHistory([]);
              }}
            />
          )}
          <div className="zw-related">
            <h5>{depth.relations}</h5>
            {depth.relatives.map(link)}
            {view?.active && <p>{compareLabels(locale).legend}</p>}
          </div>
          {view?.panel}
          <p>{depth.note}</p>
        </>
      )}
    </details>
  );
  return (
    <Chart
      {...props}
      onSelect={navigate}
      overlay={{
        showHua: enabled.hua,
        controls,
        badges,
        depth: inspector,
        launch,
        route: view?.strip,
        axis,
        compare,
      }}
    />
  );
}
