import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { almanacFields } from '../messages/almanac';
import { baziLabels } from './baziLabels';
import { depthLabels } from './baziDepthLabels';
import { strengthLabels } from './baziStrengthLabels';
import { hidden, natalEvidence } from './baziStrengthRules';
import { branches, stems, tr } from './common';
import type { BaziResult } from './protocol';

function Track({ positions }: { positions: number[] }) {
  return (
    <span className="bs-track" aria-hidden="true">
      <span className="bs-marks">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-hit={positions.includes(i)} />
        ))}
      </span>
      <b>{positions.length}</b>
    </span>
  );
}

export function FiveElements({ result, locale }: { result: BaziResult; locale: Locale }) {
  const [choice, select] = useState<{ source: BaziResult; element: number } | null>(null);
  const id = useId();
  const chart = natalEvidence(result);
  if (!chart) return null;
  const bz = baziLabels(locale);
  const l = strengthLabels(locale);
  const d = depthLabels(locale);
  const selected = choice?.source === result ? choice.element : chart.master;
  // Track positions follow the actual pillars. A hidden element counts at most once per branch.
  const rows = chart.rows.map(({ element, roots }) => ({
    element,
    roots,
    visible: chart.pillars.flatMap((p, i) => (p.element === element ? [i] : [])),
  }));
  const { visible, roots } = rows[selected]!;
  const hint = tr(
    locale,
    '四格依次为年、月、日、时。数字表示出现的柱数，不计强弱。点选五行核对出处。',
    'The four marks follow year, month, day and hour. Counts show how many pillars contain the element. Select an element to check its sources.',
    'Empat tanda mengikut tahun, bulan, hari dan jam. Angka menunjukkan bilangan tiang yang mengandungi unsur itu. Pilih unsur untuk melihat sumbernya.',
    'நான்கு குறிகள் ஆண்டு, மாதம், நாள், மணி வரிசையில் உள்ளன. எண் அந்தத் தனிமம் உள்ள தூண்களின் எண்ணிக்கையைக் காட்டுகிறது. மூலத்தைக் காண ஒரு தனிமத்தைத் தேர்ந்தெடுக்கவும்.',
  );
  return (
    <figure className="bs-elements" lang={locale}>
      <figcaption>{hint}</figcaption>
      <div className="bs-plot" role="group" aria-label={tr(locale, ...almanacFields.elements)}>
        <div className="bs-key" aria-hidden="true">
          <span>{tr(locale, ...almanacFields.elements)}</span>
          <span>{l.exposed}</span>
          <span>{l.roots}</span>
        </div>
        {rows.map(({ element, visible, roots }) => (
          <button
            key={element}
            type="button"
            className="bs-element"
            aria-label={[
              bz.elements[element],
              l.exposed + ' ' + visible.length,
              l.roots + ' ' + roots.length,
            ].join(' · ')}
            aria-pressed={selected === element}
            aria-controls={id}
            onClick={() => select({ source: result, element })}
          >
            <strong>{bz.elements[element]}</strong>
            <Track positions={visible} />
            <Track positions={roots} />
          </button>
        ))}
      </div>
      <div id={id} className="bs-evidence" role="status" aria-atomic="true">
        <strong>
          {bz.elements[selected]} · {l.states[chart.rows[selected]!.state]}
        </strong>
        <dl>
          <div>
            <dt>
              {l.exposed} · {visible.length}
            </dt>
            <dd>
              {visible.length === 0
                ? d.none
                : visible.map((i) => (
                    <span key={i}>
                      {bz.names[i]} <b lang="zh-Hans">{stems[chart.pillars[i]!.stem]}</b>
                    </span>
                  ))}
            </dd>
          </div>
          <div>
            <dt>
              {d.hidden} · {roots.length}
            </dt>
            <dd>
              {roots.length === 0
                ? d.none
                : roots.map((i) => {
                    const { branch } = chart.pillars[i]!;
                    const members = hidden[branch]!.filter((stem) => Math.floor(stem / 2) === selected).map(
                      (stem) => stems[stem],
                    );
                    return (
                      <span key={i}>
                        {bz.names[i]}{' '}
                        <b lang="zh-Hans">
                          {branches[branch]} → {members.join(' ')}
                        </b>
                      </span>
                    );
                  })}
            </dd>
          </div>
        </dl>
      </div>
    </figure>
  );
}
