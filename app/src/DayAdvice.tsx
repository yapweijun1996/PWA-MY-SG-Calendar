import type { CSSProperties } from 'react';
import type { Locale } from './data/repository';
import type { DayAdvice, Named, SpecialDay } from './domain/day-advice';
import { almanacFields, second, secondLocale, sheetLabels, specialNames } from './messages/almanac';

/** The two framed boxes 宜 and 忌, or the reason there is no list. */
export function AdviceBoxes({
  advice,
  special,
  locale,
}: {
  advice: DayAdvice | 'pending' | 'missing' | 'loading';
  special: SpecialDay[];
  locale: Locale;
}) {
  const lang = secondLocale(locale);
  const pair = (label: readonly [string, string, string, string]) => (
    <>
      <b lang="zh-Hans">{label[0]}</b> <small lang={lang}>{second(label, locale)}</small>
    </>
  );
  const box = (id: 'favour' | 'avoid', names: Named[] | null) => (
    <section
      className="tear-box"
      data-field={id}
      data-state={typeof advice === 'string' ? advice : 'ready'}
      aria-labelledby={`tear-${id}`}
    >
      <h3 id={`tear-${id}`}>{pair(almanacFields[id])}</h3>
      {names?.length ? (
        <ul>
          {names.map((name) => (
            <li key={name[0]}>{pair(name)}</li>
          ))}
        </ul>
      ) : (
        <p>{advice === 'loading' ? '…' : pair(sheetLabels[names ? 'noneListed' : (advice as 'pending')])}</p>
      )}
    </section>
  );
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
