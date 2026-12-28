import { useId } from 'react';
import type { Locale } from '../data/repository';
import { branches, branchNames } from '../domain/day-cycle';
import { branchAnimal } from '../messages/presentation';
import { relationLabels } from './baziRelationsLabels';
import { branchRelations } from './baziRelationsRules';
import { known } from './baziStrengthRules';
import { pairLabels } from './pairLabels';
import {
  ceremonyPillar,
  emptyWeddingContext,
  weddingHour,
  weddingParents,
  type WeddingContext,
} from './pairWeddingsContext';
import { contextLabels } from './pairWeddingsContextLabels';
import type { PairDay } from './pairYearRules';
import type { Pillar } from './protocol';

type Props = {
  locale: Locale;
  wedding: WeddingContext;
};

function evidence(locale: Locale, first: number, second: number) {
  const l = relationLabels(locale);
  const links = branchRelations(first, second).map((link) => {
    if (link !== 'punish') return l[link];
    if (first === second) return l.self;
    return first === 0 || second === 0 ? l.punish : l.link;
  });
  return links.length ? links.join(' · ') : contextLabels(locale).none;
}

export function WeddingInputs({
  locale,
  wedding,
  onWedding,
}: Props & { onWedding: (value: WeddingContext) => void }) {
  const clockNote = useId();
  const familyNote = useId();
  const l = contextLabels(locale);
  const parents = weddingParents(wedding);
  const hour = weddingHour(wedding.time);
  return (
    <details className="pw-context">
      <summary>
        {l.title}
        {hour && <span>{hour.time}</span>}
        {parents.length > 0 && (
          <span>
            {l.parents} {parents.length}/4
          </span>
        )}
      </summary>
      <div className="pw-inputs">
        <label>
          {l.time}
          <input
            type="time"
            className="pw-time"
            aria-describedby={clockNote}
            step={60}
            autoComplete="off"
            value={hour?.time ?? ''}
            onChange={(e) => onWedding({ ...wedding, time: e.target.value })}
          />
        </label>
        <p id={clockNote}>{l.guide}</p>
      </div>
      <p id={familyNote}>{l.privacy}</p>
      <div className="pw-filters" role="group" aria-label={l.parents} aria-describedby={familyNote}>
        {l.roles.map((name, slot) => (
          <label key={slot}>
            {name}
            <select
              className="pw-parent"
              data-slot={slot}
              autoComplete="off"
              value={wedding.parents[slot] ?? ''}
              onChange={(e) => {
                const next: WeddingContext['parents'] = [...wedding.parents];
                next[slot] = e.target.value === '' ? null : Number(e.target.value);
                onWedding({ ...wedding, parents: next });
              }}
            >
              <option value="">{l.blank}</option>
              {Array.from(branches, (glyph, branch) => (
                <option key={branch} value={branch}>
                  {branchAnimal(branch, locale)} · {glyph}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        className="pw-clear-context pc-text"
        type="button"
        disabled={!hour && !parents.length}
        onClick={() => onWedding(emptyWeddingContext)}
      >
        {l.clear}
      </button>
    </details>
  );
}

export function WeddingHourSummary({ locale, wedding, pillars }: Props & { pillars: [Pillar, Pillar] }) {
  const hour = weddingHour(wedding.time);
  if (!hour) return null;
  const l = contextLabels(locale);
  const p = pairLabels(locale);
  return (
    <div className="pw-hour-summary" role="status">
      <strong>
        {hour.time} · {l.hourLabel} <span lang="zh-Hans">{branches[hour.branch]}</span>
        {locale !== 'zh-Hans' && ' ' + branchNames[hour.branch]} ({hour.span})
      </strong>
      <span>{l.civil}</span>
      <div className="pw-hour-people">
        <b>{l.natal}</b>
        {pillars.map((pillar, i) => (
          <span key={i} data-side={i}>
            {p.people[i]}{' '}
            {known(pillar) ? (
              <>
                <span lang="zh-Hans">
                  {branches[pillar.branch]} ↔ {branches[hour.branch]}
                </span>{' '}
                · {evidence(locale, pillar.branch, hour.branch)}
              </>
            ) : (
              p.missing
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

export function WeddingLinks({ locale, wedding, day }: Props & { day: PairDay }) {
  const l = contextLabels(locale);
  const branch = branches.indexOf(day.name[1]!);
  const hour = weddingHour(wedding.time);
  const pillar = hour && ceremonyPillar(day.date, hour);
  const parents = weddingParents(wedding);
  return (
    <>
      {hour && pillar && (
        <div className="pw-clock">
          <strong>
            {hour.time} · {l.hour} <span lang="zh-Hans">{pillar.name}</span>
          </strong>
          <span>
            {l.daily}{' '}
            <span lang="zh-Hans">
              {branches[branch]} ↔ {branches[hour.branch]}
            </span>{' '}
            · {evidence(locale, branch, hour.branch)}
          </span>
        </div>
      )}
      {parents.length > 0 && (
        <div className="pw-parents">
          <strong>
            {l.parents} ↔ {l.daily} <span lang="zh-Hans">{branches[branch]}</span>
          </strong>
          {parents.map(({ slot, branch: sign }) => (
            <div className="pw-relative" data-slot={slot} key={slot}>
              <b>
                {l.roles[slot]} · {branchAnimal(sign, locale)} <span lang="zh-Hans">{branches[sign]}</span>
              </b>
              {' · '}
              {evidence(locale, sign, branch)}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
