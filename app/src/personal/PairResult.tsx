import { useState, useRef, useEffect, useId, type ReactNode } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { stems, branches, tr } from './common';
import { baziLabels } from './baziLabels';
import { pairPanelLabels } from './pairPanelLabels';
import { pairLabels } from './pairLabels';
import type { PairLink } from './pairRules';
import { known } from './baziStrengthRules';
import { PairAdvice } from './PairAdvice';
import { BaziReading, readingTitle } from './BaziReading';
import { PairRadar } from './PairRadar';
import { ChartJump, revealChartTarget } from './ChartJump';
import { PairHighlights } from './PairHighlights';
import { pairInsight } from './pairInsight';
import { PairReader } from './PairReader';
import { PairDial } from './PairDial';
import { PairSelectionReading } from './PairSelectionReading';
import { pairSelection } from './pairSelection';
import { ReadingGuide } from './ReadingGuide';
import { pairLesson } from './pairLesson';
import type { PrivateBazi } from './privateAdapter';
import type { Pillar } from './protocol';

export function glyph(p: Pillar) {
  return known(p) ? stems[p.stem]! + branches[p.branch]! : '—';
}

export function pairEvidence(
  a: Pillar,
  c: Pillar,
  i: number,
  j: number,
  links: PairLink[] | null,
  locale: Locale,
) {
  const b = baziLabels(locale),
    l = pairLabels(locale);
  if (!known(a) || !known(c))
    return [a, c].flatMap((pillar, index) => {
      if (known(pillar)) return [];
      const reason = b.reason('unavailable' in pillar ? pillar : { unavailable: 'context' }, index ? j : i);
      return [l.people[index] + ' · ' + reason];
    });
  if (!links) return [l.partial];
  return links.length
    ? links.map((key) => {
        const pair =
          key === 'stem' ? [stems[a.stem], stems[c.stem]] : [branches[a.branch], branches[c.branch]];
        return pair.join(' · ') + '　' + l.links[key];
      })
    : [
        tr(
          locale,
          '这两柱没有五合、六合、冲、刑或害。单凭这一处，不能说两个人不合。',
          'These pillars have no listed stem or branch pair, clash, Xing or harm. This does not mean two people are incompatible.',
          'Tiada gabungan batang atau cabang, pertembungan, Xing atau Hai di sini. Ini tidak bererti anda berdua tidak serasi.',
          'இங்கு தண்டு அல்லது கிளை இணைவு, மோதல், சிங், ஹாய் இல்லை. இதனால் இருவருக்கும் பொருத்தமில்லை என்று கூற முடியாது.',
        ),
      ];
}

export function PairResult({
  charts,
  locale,
  children,
}: {
  children: ReactNode;
  charts: [PrivateBazi, PrivateBazi];
  locale: Locale;
}) {
  const l = pairLabels(locale),
    b = baziLabels(locale);
  const insight = pairInsight(charts, locale);
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { grid, joined, partial } = insight.facts.comparison;
  const matrix = useRef<HTMLElement>(null);
  const [{ row, col, source }, select] = useState<{
    row: number;
    col: number;
    source: 'dial' | 'table' | 'board';
  }>({ row: 2, col: 2, source: 'dial' });
  const comparisonId = useId();
  const panel = pairPanelLabels(locale);
  function explore(
    view: 'overview' | 'reading' | 'letters' | 'family' | 'months' | 'portrait' | 'survey' | 'stars',
  ) {
    const target = tools.current?.querySelector<HTMLButtonElement>('[data-open=' + view + ']');
    if (target?.getAttribute('aria-expanded') === 'false') target.click();
    requestAnimationFrame(() => {
      const layer = tools.current?.querySelector<HTMLElement>('.pair-layer-' + view);
      const timeline = layer?.querySelector<HTMLButtonElement>('.ptr-open');
      if (timeline) return timeline.click();
      revealChartTarget(layer?.querySelector<HTMLElement>('.pair-section-title') ?? layer ?? null);
    });
  }
  const tools = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    revealChartTarget(start.current);
  }, []);
  const [left, right] = [charts[0].pillars, charts[1].pillars] as const;
  const selection = [left[row]!, right[col]!, row, col, grid[row]![col]!, locale] as const;
  const pillars: [string[], string[]] = [left.map(glyph), right.map(glyph)];
  const lesson = pairLesson(...selection);
  const reading = pairSelection(...selection);
  function evidence(i: number, j: number) {
    return pairEvidence(left[i]!, right[j]!, i, j, grid[i]![j]!, locale);
  }
  function describe(i: number, j: number) {
    return [l.people[0], b.names[i], glyph(left[i]!), '×', l.people[1], b.names[j], glyph(right[j]!)].join(
      ' ',
    );
  }
  function choose(row: number, col: number, dial: boolean) {
    select({ row, col, source: dial ? 'dial' : 'table' });
    // Keep focus on the pressed pillar. Only reveal the short answer when it
    // falls outside the dialog's padded viewport, leaving the rest for reading.
    requestAnimationFrame(() => {
      const id = comparisonId + (dial ? '-dial' : '-table');
      const answer = document.getElementById(id)?.querySelector('.pdl-answer');
      answer?.scrollIntoView?.({
        block: 'nearest',
        behavior: window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
      });
    });
  }
  function inspect(i: number, j: number) {
    select({ row: i, col: j, source: 'table' });
    const target = matrix.current?.querySelector<HTMLButtonElement>('[data-position="' + i + '-' + j + '"]');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }
  function mark(links: PairLink[] | null) {
    if (!links) return '—';
    if (!links.length) return '·';
    if (locale !== 'zh-Hans') return links.length;
    return links
      .map((key) => ({ stem: '干合', combine: '六合', clash: '冲', punish: '刑', harm: '害' })[key])
      .join(' ');
  }
  function header(p: Pillar, i: number) {
    return (
      <th key={i} data-day={i === 2}>
        {b.names[i]}
        <strong>{glyph(p)}</strong>
      </th>
    );
  }
  return (
    <div className="pair-result">
      <div className="pair-overview">
        <PairReader
          locale={locale}
          start={start}
          insight={insight}
          pillars={pillars}
          reading={reading}
          row={row}
          col={col}
          describe={describe}
          evidence={evidence}
          onSelect={(row, col) => select({ row, col, source: 'board' })}
          onInspect={inspect}
          onExplore={explore}
          onTools={() => {
            tools.current?.focus({ preventScroll: true });
            tools.current?.scrollIntoView({ block: 'start' });
          }}
        />
        <PairDial
          locale={locale}
          pillars={pillars}
          row={row}
          col={col}
          controls={comparisonId + '-dial'}
          onSelect={(i, j) => choose(i, j, true)}
          inspect={() => inspect(row, col)}
        >
          <PairSelectionReading
            id={comparisonId + '-dial'}
            locale={locale}
            reading={reading}
            description={describe(row, col)}
            announce={source === 'dial'}
          />
          <ReadingGuide locale={locale} lesson={lesson} />
        </PairDial>
        <details className="pair-path-list">
          <summary>
            {tr(
              locale,
              '书信、家庭与时间轴',
              'Letters, family and timeline',
              'Surat, keluarga dan garis masa',
              'கடிதங்கள், குடும்பம், காலவரிசை',
            )}
            <Icon name="down" />
          </summary>
          <div role="group" className="pair-paths" aria-label={l.tools}>
            {(
              [
                ['letters', 'document', panel.letters],
                ['family', 'home', panel.family],
                ['months', 'calendar', panel.months],
                ['portrait', 'method', panel.portrait],
                ['survey', 'heart', panel.survey],
                ['stars', 'sky', panel.stars],
              ] as const
            ).map(([view, icon, title]) => (
              <button type="button" key={view} data-explore={view} onClick={() => explore(view)}>
                <Icon name={icon} />
                <span>{title}</span>
              </button>
            ))}
          </div>
        </details>
        <PairHighlights charts={charts} locale={locale} grid={grid} inspect={inspect} />
        <PairRadar charts={charts} locale={locale} />
      </div>
      <div className="pair-bazi-reading">
        {charts.map((result, i) => (
          <details key={i}>
            <summary>
              <strong>
                {l.people[i]} · {glyph(result.pillars[2]!)}
              </strong>{' '}
              {readingTitle(locale)}
            </summary>
            <button
              className="pc-text pair-switch-person"
              type="button"
              onClick={(e) => {
                const here = e.currentTarget.closest('details')!;
                const other = here.parentElement?.querySelectorAll('details')[1 - i];
                if (!other) return;
                here.open = false;
                other.open = true;
                revealChartTarget(other.querySelector('summary'));
              }}
            >
              {tr(locale, '切换至', 'Switch to', 'Tukar ke', 'மாற்று')} {l.people[1 - i]} ·{' '}
              {glyph(charts[1 - i]!.pillars[2]!)}
              <Icon name="right" />
            </button>
            <BaziReading result={result} locale={locale} interactive />
          </details>
        ))}
      </div>
      <PairAdvice charts={charts} locale={locale} />
      <div className="pair-tools" tabIndex={-1} role="group" aria-label={l.tools} ref={tools}>
        {children}
      </div>
      <section className="pair-cross" ref={matrix}>
        <div className="pair-matrix-heading">
          <h2>{l.cross}</h2>
          <button
            className="pc-text pair-to-start"
            type="button"
            onClick={() => revealChartTarget(start.current)}
          >
            {t('返回合盘重点', 'Back to takeaway', 'Kembali ke inti bacaan', 'சுருக்கத்திற்குத் திரும்பு')}
            <Icon name="down" />
          </button>
        </div>
        <p>{l.guide}</p>
        {partial && <p className="pc-note">{l.partial}</p>}
        <table aria-label={l.cross}>
          <thead>
            <tr>
              <td aria-hidden="true" className="pair-axes">
                <span>{l.people[1]} →</span>
                <span>{l.people[0]} ↓</span>
              </td>
              {right.map(header)}
            </tr>
          </thead>
          <tbody>
            {grid.map((cells, i) => (
              <tr key={i}>
                {header(left[i]!, i)}
                {cells.map((links, j) => (
                  <td key={j}>
                    <button
                      aria-label={[describe(i, j), ...evidence(i, j)].join(' · ')}
                      aria-pressed={i === row && j === col}
                      data-position={i + '-' + j}
                      data-links={links?.length ?? 0}
                      data-missing={links === null}
                      aria-controls={comparisonId + '-table'}
                      onClick={() => choose(i, j, false)}
                    >
                      {mark(links)}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pair-detail">
          <PairSelectionReading
            id={comparisonId + '-table'}
            locale={locale}
            reading={reading}
            description={describe(row, col)}
            announce={source === 'table'}
          />
        </div>
        <ReadingGuide locale={locale} lesson={lesson} />
        {joined.length > 0 && (
          <div className="pair-trio">
            <h3>{l.trio}</h3>
            {joined.map((t) => (
              <p key={t.element}>
                {t.branches.map((n) => branches[n]).join(' · ')} · {b.elements[t.element]}
              </p>
            ))}
          </div>
        )}
        <p>{l.scope}</p>
      </section>
      <ChartJump locale={locale} pair />
    </div>
  );
}
