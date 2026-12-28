import { Fragment } from 'react';
import type { Locale } from '../data/repository';
import { trendLabels } from './pairTrendsLabels';
import { pairZiweiLabels } from './pairZiweiLabels';
import { trendRoles, type pairTrends, type TrendRole } from './pairTrendsRules';

type Props = {
  locale: Locale;
  rows: ReturnType<typeof pairTrends>;
  topic: TrendRole;
  setTopic: (topic: TrendRole) => void;
  year: number;
  select: (year: number) => void;
  target: string;
};

export function PairTrendsChart({ locale, rows, topic, setTopic, year, select, target }: Props) {
  const l = trendLabels(locale);
  const { people, names } = pairZiweiLabels(locale);
  const gaps = rows.some((row) => row.sides.some((side) => side.kind === 'gap'));
  const axis = (
    <div className="ptr-axis" aria-hidden="true">
      <span />
      {names.map((name, i) => (
        <span key={i}>{name}</span>
      ))}
      {gaps && <span>{l.unknown}</span>}
    </div>
  );
  return (
    <>
      <div className="ptr-topics pc-switch" role="group" aria-label={l.title}>
        {trendRoles.map((role) => (
          <button
            key={role}
            type="button"
            data-topic={role}
            aria-pressed={topic === role}
            aria-controls={target + '-plot ' + target}
            onClick={() => setTopic(role)}
          >
            {l.themes[role]}
          </button>
        ))}
      </div>
      <div className="ptr-legend">
        <b>{l[topic]}</b>
        {people.map((name, i) => (
          <span key={i}>
            <i aria-hidden="true" data-symbol={i} />
            {name}
          </span>
        ))}
      </div>
      <p id={target + '-key'}>{l.key}</p>
      <div
        className="ptr-chart"
        id={target + '-plot'}
        data-topic={topic}
        role="group"
        aria-label={l[topic]}
        aria-describedby={target + '-key'}
      >
        {axis}
        {rows.map((row, index) => {
          const points = row.sides.map((side) => (side.kind === 'positions' ? side[topic] : null));
          const together = points[0]?.id === points[1]?.id;
          const label = [
            row.year,
            l[topic],
            ...row.sides.map(
              (side, i) =>
                people[i] +
                ' · ' +
                (side.kind === 'gap' ? side.message : side[topic].name + ' · ' + side[topic].stars),
            ),
          ].join(' · ');
          return (
            <Fragment key={row.year}>
              {index === 5 && axis}
              <button
                className="ptr-column"
                type="button"
                data-year={row.year}
                aria-label={label}
                title={label}
                aria-controls={target}
                aria-current={row.year === year ? 'true' : undefined}
                onClick={() => select(row.year)}
              >
                <span className="ptr-date" aria-hidden="true">
                  <span>{Math.floor(row.year / 100)}</span>
                  {String(row.year % 100).padStart(2, '0')}
                </span>
                {points.map((point, i) => (
                  <i
                    aria-hidden="true"
                    key={i}
                    className="ptr-point"
                    data-person={i}
                    data-symbol={i}
                    data-together={together}
                    data-palace={point?.id ?? 'unknown'}
                    style={{ gridRow: (point?.id ?? names.length) + 2 }}
                  />
                ))}
              </button>
            </Fragment>
          );
        })}
      </div>
    </>
  );
}
