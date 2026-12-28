import { addDays } from '../domain/civil-date';
import type { PrivateBazi } from './privateAdapter';
import { useState } from 'react';
import type { Locale } from '../data/repository';
import { capitals } from '../domain/capitals';
import { Icon } from '../Icons';
import { validLunarDraft, type CalendarKind } from './birthCalendar';
import { BirthDate } from './BirthDate';
import type { BirthDraft } from './readingSession';
import { labels } from './labels';
import { birthRegion, isPrivateBirth, type PrivateBirth, type RecordInput } from './privateInput';
import { privateLabels } from './privateLabels';

export function cityName(city: string, locale: Locale) {
  return capitals[city]!.name[locale === 'zh-Hans' ? 1 : locale === 'ta' ? 2 : 0];
}
export function clock(minute: number | null) {
  return minute === null
    ? null
    : [Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

export function Form({
  locale,
  initial,
  draft,
  setDraft,
  review,
  busy,
  issue,
  clearIssue,
  privacy,
  submit,
  baziOnly,
}: {
  locale: Locale;
  initial: RecordInput | null;
  draft: BirthDraft | null;
  setDraft: (next: BirthDraft) => void;
  review: (next: RecordInput, kind: CalendarKind) => void;
  busy: boolean;
  issue: string;
  clearIssue: () => void;
  privacy?: string;
  submit?: string;
  /** Leaves out the note about methods this screen does not offer. */
  baziOnly?: boolean;
}) {
  const l = labels(locale),
    p = privateLabels(locale);
  const fields: BirthDraft = draft ?? {
    city: initial?.city ?? '',
    date: initial?.data.date ?? '',
    kind: 'civil',
    time: clock(initial?.data.minute ?? null) ?? '',
    known: initial ? initial.data.minute !== null : null,
    solar: initial?.data.longitude != null,
  };
  const { city, date, kind, time, known, solar } = fields;
  const update = (patch: Partial<BirthDraft>) => setDraft({ ...fields, ...patch });
  const [invalid, validate] = useState(false);
  const minute =
    known && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
      ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
      : null;
  const site = capitals[city];
  const data: PrivateBirth = {
    date,
    minute,
    region: birthRegion(city),
    longitude: known && solar && site ? site.longitude : null,
  };
  const error = !site
    ? p.choose
    : !(kind === 'civil' ? isPrivateBirth({ ...data, minute: null, longitude: null }) : validLunarDraft(date))
      ? kind === 'civil'
        ? p.invalid
        : p.reviewIssue('invalid-birth')
      : known === null
        ? p.selectTime
        : known && minute === null
          ? p.invalidTime
          : null;
  return (
    <form
      className="pc-private pc-fields"
      autoComplete="off"
      inert={busy}
      aria-busy={busy}
      onChange={clearIssue}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (error || (kind === 'civil' && !isPrivateBirth(data))) {
          validate(true);
          const form = event.currentTarget;
          requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
          return;
        }
        review({ city, data }, kind);
      }}
    >
      <h2>{p.enter}</h2>
      <p className="pc-privacy">{privacy ?? p.privacy}</p>
      <label>
        {p.city}
        <select
          id="birth-city"
          required
          value={city}
          aria-invalid={invalid && error === p.choose}
          onChange={(e) => update({ city: e.target.value })}
        >
          <option value="">{p.choose}</option>
          {(['SG', 'MY', 'EAST'] as const).map((region) => (
            <optgroup key={region} label={l.areas[region]}>
              {Object.keys(capitals)
                .filter((id) => birthRegion(id) === region)
                .map((id) => (
                  <option key={id} value={id}>
                    {cityName(id, locale)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <BirthDate
        locale={locale}
        date={date}
        change={(value) => update({ date: value })}
        kind={kind}
        chooseKind={(k) => {
          clearIssue();
          validate(false);
          update({ kind: k, date: (kind === 'civil') !== (k === 'civil') ? '' : date });
        }}
        invalid={invalid && (error === p.invalid || error === p.reviewIssue('invalid-birth'))}
      />
      <fieldset>
        <legend>{l.time}</legend>
        <div>
          {[true, false].map((value) => (
            <label key={String(value)}>
              <input
                type="radio"
                name="precision"
                checked={known === value}
                aria-invalid={invalid && known === null}
                onChange={() => {
                  update(value ? { known: true } : { known: false, time: '', solar: false });
                }}
              />
              {value ? p.known : l.unknown}
            </label>
          ))}
        </div>
      </fieldset>
      {known && (
        <>
          <label>
            {p.clock}
            <input
              id="birth-time"
              autoComplete="off"
              required
              type="time"
              value={time}
              aria-invalid={invalid && error === p.invalidTime}
              onChange={(e) => update({ time: e.target.value })}
            />
          </label>
          <label className="pc-clock">
            <input type="checkbox" checked={solar} onChange={(e) => update({ solar: e.target.checked })} />
            {p.solar}
          </label>
          {solar && (
            <p className="pc-note">
              {site && (
                <strong>
                  {p.longitude} · {site.longitude}° E<br />
                </strong>
              )}
              {p.adjustment} {!baziOnly && p.civil}
            </p>
          )}
        </>
      )}
      {invalid && error && (
        <p className="pc-note" role="alert">
          {error}
        </p>
      )}
      {issue && (
        <p className="pc-note" role="alert">
          {p.reviewIssue(issue)}
        </p>
      )}
      <button type="submit" disabled={busy} className="pc-go">
        {submit ?? p.next} <Icon name="right" />
      </button>
    </form>
  );
}

export function Correction({
  result,
  locale,
  date,
  baziOnly,
}: {
  result: PrivateBazi;
  locale: Locale;
  date: string;
  baziOnly?: boolean;
}) {
  if (result.solarMinute === null || result.correction === null) return null;
  const l = privateLabels(locale);
  return (
    <div className="pc-note pc-solar">
      <strong>
        {l.corrected} · {addDays(date, result.solarDayShift)} {clock(result.solarMinute)} (
        {result.correction > 0 ? '+' : ''}
        {result.correction.toFixed(1)} min)
      </strong>
      <p>
        {l.adjustment} {!baziOnly && l.civil}
      </p>
    </div>
  );
}
