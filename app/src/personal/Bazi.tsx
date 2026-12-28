import { Icon } from '../Icons';
import { useId, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { cycleName } from '../domain/day-cycle';
import { baziLabels } from './baziLabels';
import { branches, stems, useCompact } from './common';
import type { BaziResult, Pillar } from './protocol';
import './bazi.css';

type Props = {
  result: BaziResult;
  locale: Locale;
  selected: number;
  onSelect: (id: number) => void;
  policy: number;
};

// Display terms on a fixed reference clock. Local offsets can change within a year.
function referenceMinute(ut: number) {
  return new Date(Math.round((ut - 2440587.5) * 1440 + 480) * 60000)
    .toISOString()
    .slice(0, 16)
    .replace('T', ' ');
}

function pair(p: Pillar, locale: Locale) {
  if ('unavailable' in p) return null;
  const { name, pinyin } = cycleName(p.stem, p.branch);
  return (
    <>
      <span lang="zh-Hans">{name}</span>
      {locale !== 'zh-Hans' && (
        <span className="bz-pinyin" lang="zh-Latn">
          {pinyin}
        </span>
      )}
    </>
  );
}

export function Bazi({ result, locale, selected, onSelect, policy }: Props) {
  const l = baziLabels(locale);
  const compact = useCompact(locale === 'ta' ? '(max-width: 37rem)' : '(max-width: 22rem)');
  const [userList, setList] = useState<boolean>();
  const list = userList ?? compact;
  const detailId = useId();
  const detail = useRef<HTMLHeadingElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  const { pillars, hourBasis } = result;
  const current = pillars[selected]!;
  const selectedName = l.names[selected]!;
  const solar = selected < 2 ? selected : 1;
  const evidence = pillars[solar]!;
  const gap = (reason: keyof typeof l.gaps, id: number) =>
    id >= 2 && reason === 'boundary' ? l.solarGap : l.gaps[reason];
  const relation = (id: number, tenGod: number | null) =>
    id === 2 ? l.master : tenGod === null ? l.noMaster : l.gods[tenGod];
  const choose = (id: number) => ({
    type: 'button' as const,
    'aria-pressed': id === selected,
    'aria-controls': detailId,
    onClick: () => {
      onSelect(id);
      if (list && window.matchMedia?.('(max-width: 960px)').matches) detail.current?.focus();
    },
  });
  return (
    <div className="pc-layout" lang={locale}>
      <div className="bz-chart">
        <div className="bz-toolbar">
          <span>{l.hint}</span>
          <div className="bz-modes" role="group" aria-label={l.caption}>
            <button type="button" aria-pressed={!list} onClick={() => setList(false)}>
              <Icon name="table" />
              {l.table}
            </button>
            <button type="button" aria-pressed={list} onClick={() => setList(true)}>
              <Icon name="list" />
              {l.list}
            </button>
          </div>
        </div>
        {list ? (
          <ol className="bz-list pc-panel" role="list" aria-label={l.caption}>
            {pillars.map((pillar, id) => (
              <li key={id}>
                <button {...choose(id)} ref={selected === id ? active : undefined}>
                  <span>{l.names[id]}</span>
                  {'unavailable' in pillar ? (
                    <span className="bz-reason">{l.reason(pillar, id)}</span>
                  ) : (
                    <span className="bz-pair">{pair(pillar, locale)}</span>
                  )}
                  <span aria-hidden="true">{id === selected ? '✓' : <Icon name="right" />}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <table className="bz-table">
              <caption className="sr-only">{l.caption}</caption>
              <thead>
                <tr>
                  <td />
                  {l.names.map((name, id) => (
                    <th key={id} scope="col" data-active={id === selected}>
                      <button {...choose(id)} ref={selected === id ? active : undefined}>
                        {name}
                        {id === selected && (
                          <span className="bz-marker" aria-hidden="true">
                            ✓
                          </span>
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(['stem', 'branch'] as const).map((row) => (
                  <tr key={row}>
                    <th scope="row">{l[row]}</th>
                    {pillars.map((pillar, id) => {
                      if ('unavailable' in pillar) {
                        return row === 'branch' ? null : (
                          <td key={id} rowSpan={2} data-active={id === selected}>
                            <span aria-hidden="true" className="bz-gap">
                              {gap(pillar.unavailable, id)}
                            </span>
                            <span className="sr-only">{l.reason(pillar, id)}</span>
                          </td>
                        );
                      }
                      return (
                        <td key={id} data-active={id === selected}>
                          <span lang="zh-Hans">
                            {row === 'stem' ? stems[pillar.stem] : branches[pillar.branch]}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {(['element', 'relation'] as const).map((row) => (
                  <tr key={row}>
                    <th scope="row">{l[row]}</th>
                    {pillars.map((p, id) => (
                      <td key={id} data-active={id === selected}>
                        {'unavailable' in p
                          ? gap(p.unavailable, id)
                          : row === 'element'
                            ? l.elements[p.element]
                            : relation(id, p.tenGod)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tfoot>
            </table>
          </>
        )}
      </div>
      <section id={detailId} className="pc-panel pc-inspector bz-inspector" aria-label={selectedName}>
        <div className="bz-title">
          <h3 tabIndex={-1} ref={detail}>
            {selectedName}
            {!('unavailable' in current) && <> · {pair(current, locale)}</>}
          </h3>
          <div className="bz-arrows">
            <button type="button" aria-label={l.previous} onClick={() => onSelect((selected + 3) % 4)}>
              <Icon name="left" />
            </button>
            <button type="button" aria-label={l.next} onClick={() => onSelect((selected + 1) % 4)}>
              <Icon name="right" />
            </button>
          </div>
        </div>
        <span role="status" className="sr-only">
          {l.selected} · {selectedName}
        </span>
        {'unavailable' in current ? (
          <p className="bz-reason">{l.reason(current, selected)}</p>
        ) : (
          <dl className="bz-facts">
            <dt>{l.stem}</dt>
            <dd>
              <b lang="zh-Hans">{stems[current.stem]}</b> · {l.elements[current.element]}
            </dd>
            <dt>{l.branch}</dt>
            <dd>
              <b lang="zh-Hans">{branches[current.branch]}</b>
            </dd>
            <dt>{l.relation}</dt>
            <dd>{relation(selected, current.tenGod)}</dd>
            {selected === 3 && hourBasis !== null && (
              <>
                <dt>{l.basis}</dt>
                <dd lang="zh-Hans">{stems[hourBasis]}</dd>
              </>
            )}
          </dl>
        )}
        <p className="bz-rule">{l.rules[selected]}</p>
        <details>
          <summary>
            <Icon name="method" />
            {l.method}
            <Icon name="right" />
          </summary>
          <p>{l.late[policy]}</p>
          <p>{l.comparison}</p>
          <p>{l.source}</p>
        </details>
        <details>
          <summary>
            <Icon name="sun" />
            {l.evidence}
            <Icon name="right" />
          </summary>
          {'unavailable' in evidence ? (
            <p>{l.reason(evidence, solar)}</p>
          ) : (
            evidence.period && (
              <p>
                {l.names[solar]}
                <br />
                <strong>{referenceMinute(evidence.period[0])}</strong> –{' '}
                <strong>{referenceMinute(evidence.period[1])}</strong>
              </p>
            )
          )}
          <p>{l.bounds}</p>
        </details>
        <button type="button" className="bz-return" onClick={() => active.current?.focus()}>
          <Icon name="left" /> {l.back}
        </button>
      </section>
    </div>
  );
}
