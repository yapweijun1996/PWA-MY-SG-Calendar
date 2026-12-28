import { PairAdvice } from './PairAdvice';
import { PairSeal } from './PairSeal';
import type { PairSource } from './PairPanels';
import { pairPanelLabels } from './pairPanelLabels';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import cranes from './cranes.webp';
import pine from './pine.webp';
import type { Locale } from '../data/repository';
import './pairCover.css';

const artFiles = { cranes, pine };
export type CoverArt = keyof typeof artFiles;
export function CoverChoice({
  locale,
  art,
  choose,
}: {
  locale: Locale;
  art: CoverArt;
  choose: (next: CoverArt) => void;
}) {
  const l = pairPanelLabels(locale);
  return (
    <div className="pair-art" role="group" aria-label={l.style}>
      {(['cranes', 'pine'] as const).map((name) => (
        <button
          type="button"
          key={name}
          data-art={name}
          aria-pressed={name === art}
          onClick={() => choose(name)}
        >
          <img src={artFiles[name]} alt="" />
          <span>
            {name === art && <span aria-hidden="true">✓ </span>}
            {l[name]}
          </span>
        </button>
      ))}
    </div>
  );
}

export function PairCover({
  locale,
  charts,
  members,
  art,
}: Pick<PairSource, 'locale' | 'charts' | 'members'> & { art: CoverArt }) {
  const l = pairPanelLabels(locale);
  const { people } = pairLabels(locale);
  const example = labels(locale).example;
  return (
    <section className="pair-cover" data-art={art}>
      <div className="pair-cover-title">
        <PairSeal />
        <small>{l.coverLine}</small>
        <h2>{l.coverTitle}</h2>
        <div className="pair-cover-couple">
          {members.map((member, i) => (
            <span key={i}>
              {people[i]}
              {member.sample ? ' · ' + example : ''}
            </span>
          ))}
        </div>
      </div>
      <img
        alt=""
        src={artFiles[art]}
        width={art === 'pine' ? 1080 : 1536}
        height={art === 'pine' ? 720 : 1024}
      />
      <PairAdvice charts={charts} locale={locale} print inReport />
      <div className="pair-cover-end">{l.private}</div>
    </section>
  );
}
