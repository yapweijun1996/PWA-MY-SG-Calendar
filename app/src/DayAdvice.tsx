import { useState, type CSSProperties } from 'react';
import type { Locale } from './data/repository';
import { firstNames, type DayAdvice, type Named, type SpecialDay } from './domain/day-advice';
import { almanacFields, second, secondLocale, sheetLabels, specialNames } from './messages/almanac';

/** The two framed boxes 宜 and 忌, or the reason there is no list. Phones fold a long list. */
export function AdviceBoxes({
  advice,
  special,
  locale,
}: {
  advice: DayAdvice | 'missing' | 'loading';
  special: SpecialDay[];
  locale: Locale;
}) {
  const lang = secondLocale(locale);
  const [open, setOpen] = useState({ favour: false, avoid: false });
  const pair = (label: readonly [string, string, string, string]) => (
    <>
      <b lang="zh-Hans">{label[0]}</b> <small lang={lang}>{second(label, locale)}</small>
    </>
  );
  const box = (id: 'favour' | 'avoid', names: Named[] | null) => {
    const first = names && firstNames(names);
    return (
      <section
        className="tear-box"
        data-field={id}
        data-folded={(first && !open[id]) || undefined}
        data-state={typeof advice === 'string' ? advice : 'ready'}
        aria-labelledby={`tear-${id}`}
      >
        <h3 id={`tear-${id}`}>{pair(almanacFields[id])}</h3>
        {names?.length ? (
          <ul id={`tear-${id}-list`}>
            {names.map((name) => (
              <li key={name[0]} data-rest={(first && !first.has(name)) || undefined}>
                {pair(name)}
              </li>
            ))}
          </ul>
        ) : (
          <p>{advice === 'loading' ? '…' : pair(sheetLabels[names ? 'noneListed' : 'missing'])}</p>
        )}
        {first && (
          <div className="tear-more">
            {!open[id] && <p>{pair(sheetLabels.everydayFirst)}</p>}
            <button
              type="button"
              aria-expanded={open[id]}
              aria-controls={`tear-${id}-list`}
              onClick={() => setOpen({ ...open, [id]: !open[id] })}
            >
              <span aria-hidden="true">{open[id] ? '▲' : '▼'}</span>
              {pair(open[id] ? sheetLabels.showFewer : sheetLabels.showAll)}
              {!open[id] && <span>({names.length})</span>}
            </button>
          </div>
        )}
      </section>
    );
  };
  const ready = typeof advice === 'string' ? null : advice;
  // The longer list gets the wider box; very uneven lists stack, so neither leaves a tall blank column.
  const [few, many] = ready ? [ready.suitable.length, ready.avoid.length].sort((a, b) => a - b) : [1, 1];
  const share = ready && many ? (100 * ready.suitable.length) / (few! + many) : 50;
  const wide = Math.min(65, Math.max(35, Math.round(share)));
  return (
    <>
      {special.length > 0 && (
        <p className="tear-special" data-field="special">
          {special.map((id) => (
            <span key={id}>{pair(specialNames[id])}</span>
          ))}{' '}
          <span lang="zh-Hans">{sheetLabels.specialRule[0]}</span>{' '}
          <small lang={lang}>{second(sheetLabels.specialRule, locale)}</small>
        </p>
      )}
      <div
        className="tear-boxes"
        data-stacked={(many! > 12 && few! * 4 < many!) || undefined}
        style={{ '--share': `${wide}fr ${100 - wide}fr` } as CSSProperties}
      >
        {box('favour', ready && ready.suitable)}
        {box('avoid', ready && ready.avoid)}
      </div>
    </>
  );
}
