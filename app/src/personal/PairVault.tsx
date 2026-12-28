import { useState } from 'react';
import type { Locale } from '../data/repository';
import { cityName, clock } from './BirthForm';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { pairVaultLabels } from './pairVaultLabels';
import { sameRecord, type RecordInput } from './privateInput';
import { profileLimit, type Profile } from './vault';
import { vaultLabels } from './vaultLabels';

const positions = [0, 1] as const;
type Pair = readonly [RecordInput, RecordInput];
type Props = {
  locale: Locale;
  profiles: Profile[];
  records: Pair | null;
  busy: boolean;
  save: (profiles: Profile[]) => void;
  load: (records: [RecordInput, RecordInput]) => void;
};

export function PairVault({ locale, profiles, records, busy, save, load }: Props) {
  const l = pairVaultLabels(locale);
  const v = vaultLabels(locale);
  const people = pairLabels(locale).people;
  const unknown = labels(locale).unknown;
  const [slots, assign] = useState<[number, number]>(profiles.length === 2 ? [0, 1] : [-1, -1]);
  const first = profiles[slots[0]];
  const second = profiles[slots[1]];
  const ready = first && second && slots[0] !== slots[1];
  const profileName = (i: number) => profiles[i]?.nickname || l.profile + ' ' + (i + 1);
  function details({ city, data }: RecordInput) {
    return [
      cityName(city, locale),
      data.date,
      clock(data.minute) ?? unknown,
      data.longitude === null ? null : data.longitude + '° E',
    ]
      .filter(Boolean)
      .join(' · ');
  }
  const identical = records && sameRecord(records[0], records[1]);
  // Keep names and tags intact even when older profiles share the same birth details.
  const stored = records?.map((record) => profiles.findIndex((p) => sameRecord(record, p.record)));
  const fresh = positions.filter((i) => stored?.[i] === -1 && !(i === 1 && identical));
  const full = profiles.length + fresh.length > profileLimit;
  return (
    <>
      {records && stored && (
        <section className="pc-pair-vault-group">
          <h4>{l.current}</h4>
          {identical && <p>{l.duplicate}</p>}
          <form
            autoComplete="off"
            onSubmit={(event) => {
              event.preventDefault();
              if (busy || full || !fresh.length) return;
              const data = new FormData(event.currentTarget);
              save([
                ...profiles,
                ...fresh.map((i) => ({
                  record: records[i],
                  nickname: String(data.get('nickname' + i) ?? '').trim(),
                })),
              ]);
            }}
          >
            {positions.map((i) => {
              const index = stored[i]!;
              if (i === 1 && identical) return null;
              return (
                <div key={i} className="pc-vault-row">
                  <span>
                    <strong>{people[i]}</strong>
                    <br />
                    {details(records[i])}
                  </span>
                  {index >= 0 ? (
                    <span>
                      {l.existing} · <bdi>{profileName(index)}</bdi>
                    </span>
                  ) : (
                    !full && (
                      <label>
                        {people[i]} · {v.nickname}
                        <input
                          className="pc-pair-vault-name"
                          name={'nickname' + i}
                          autoComplete="off"
                          spellCheck={false}
                          maxLength={40}
                          disabled={busy}
                          placeholder={profileName(profiles.length + fresh.indexOf(i))}
                        />
                      </label>
                    )
                  )}
                </div>
              );
            })}
            {full ? (
              <p role="alert">{l.capacity}</p>
            ) : (
              fresh.length > 0 && (
                <>
                  <p>{l.policy}</p>
                  <div className="pc-vault-row">
                    <button type="submit" disabled={busy} className="pc-pair-vault-save">
                      {fresh.length === 1 ? v.save : l.save}
                    </button>
                  </div>
                </>
              )
            )}
          </form>
        </section>
      )}
      {!profiles.length && !records && <p>{v.empty}</p>}
      {profiles.length === 1 && !records && <p>{l.single}</p>}
      {profiles.length >= 2 && (
        <section className="pc-pair-vault-group">
          <h4>{l.title}</h4>
          <p>{profiles.length === 2 ? l.order : l.choose}</p>
          <div className="pc-vault-row">
            {positions.map((i) => {
              const selected = profiles[slots[i]];
              return (
                <div className="pc-pair-vault-slot" key={i}>
                  <label>
                    {people[i]}
                    <select
                      className="pc-pair-vault-select"
                      autoComplete="off"
                      disabled={busy}
                      value={slots[i]}
                      onChange={(event) => {
                        if (busy) return;
                        const next = Number(event.target.value);
                        assign(i === 0 ? [next, slots[1]] : [slots[0], next]);
                      }}
                    >
                      <option value={-1}>{l.placeholder}</option>
                      {profiles.map((p, k) => (
                        <option key={k} value={k} disabled={slots[1 - i] === k}>
                          {profileName(k)} · {details(p.record)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {selected && (
                    <span>
                      <bdi>{profileName(slots[i])}</bdi> · {details(selected.record)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="pc-vault-row">
            <button
              className="pc-pair-vault-swap"
              type="button"
              disabled={busy || !ready}
              onClick={() => assign([slots[1], slots[0]])}
            >
              {l.swap}
            </button>
            <button
              className="pc-pair-vault-load"
              type="button"
              disabled={busy || !ready}
              onClick={() => {
                if (first && second && ready && !busy) load([first.record, second.record]);
              }}
            >
              {l.load}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
