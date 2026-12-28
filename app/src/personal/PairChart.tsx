import { tr } from './common';
import { pairPanelLabels } from './pairPanelLabels';
import { PairSeal } from './PairSeal';
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { blankPair, confirmDraftLoad, type Member, type PairInputs, type Slot } from './readingSession';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { labels } from './labels';
import { privateLabels } from './privateLabels';
import { pairLabels } from './pairLabels';
import { Form, Correction, cityName, clock } from './BirthForm';
import { sameRecord, type RecordInput } from './privateInput';
import { ProfileVault } from './ProfileVault';
import { resolveBirth, offsetLabel, type ReviewedBirth, type CalendarKind } from './birthCalendar';
import { calculatePrivate, type PrivateBazi } from './privateAdapter';
import { PairPanels } from './PairPanels';
import { PairPrivacy } from './PairPrivacy';
import { PairResult } from './PairResult';
import './pair.css';

export type { Member } from './readingSession';
type Members = PairInputs['members'];
const samples: [RecordInput, RecordInput] = [
  { city: 'SG', data: { date: '1990-05-15', minute: 570, region: 'SG', longitude: null } },
  { city: 'MY-14', data: { date: '1993-05-04', minute: 960, region: 'MY', longitude: null } },
];
const positions = [0, 1] as const;

export function ReusePair({
  locale,
  members,
  load,
  disabled,
}: {
  locale: Locale;
  members: Members;
  load: (record: RecordInput) => void;
  disabled: boolean;
}) {
  const l = pairLabels(locale);
  if (!members.some((member) => member && !member.sample)) return null;
  const loadLabel = tr(locale, '载入核对', 'Load for review', 'Muat untuk semakan', 'சரிபார்க்க ஏற்று');
  return (
    <div className="pc-reuse">
      <strong>
        {tr(
          locale,
          '沿用本次合盘资料',
          'Use a birth record from this comparison',
          'Guna butiran daripada perbandingan ini',
          'இந்த ஒப்பீட்டிலிருந்து பிறப்பு விவரங்களைப் பயன்படுத்து',
        )}
      </strong>
      <div className="pair-actions">
        {members.map(
          (member, index) =>
            member &&
            !member.sample && (
              <button
                type="button"
                className="pc-text"
                key={index}
                data-load-member={index}
                disabled={disabled}
                onClick={() => load(toRecord(member))}
              >
                {l.people[index]} · {member.birth.data.date} · {loadLabel}
                <Icon name="right" />
              </button>
            ),
        )}
      </div>
    </div>
  );
}

function toRecord({ birth }: Member): RecordInput {
  return { city: birth.city, data: birth.data };
}

async function chart(person: Member, policy: number, signal: AbortSignal) {
  const result = await calculatePrivate('bazi', person.birth.data, policy, signal);
  if (!('pillars' in result)) throw new Error('invalid-reply');
  return result;
}

export function PairChart({
  locale,
  current,
  input,
  setInput,
}: {
  locale: Locale;
  current: ReviewedBirth | null;
  input: PairInputs;
  setInput: Dispatch<SetStateAction<PairInputs>>;
}) {
  const l = pairLabels(locale),
    base = labels(locale),
    privateText = privateLabels(locale);
  const { members, slot, policy, draft } = input;
  const update = (patch: Partial<PairInputs>) => setInput((old) => ({ ...old, ...patch }));
  const [result, show] = useState<[PrivateBazi, PrivateBazi] | null>(null);
  const [issue, fail] = useState('');
  const [busy, working] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(
    () => () => {
      pending.current?.abort();
    },
    [],
  );
  function focus() {
    requestAnimationFrame(() => {
      const h = heading.current;
      h?.focus({ preventScroll: true });
      h?.scrollIntoView({ block: 'start' });
    });
  }
  function reset() {
    pending.current?.abort();
    pending.current = null;
    working(false);
    fail('');
    show(null);
  }
  function open(index: Slot | null) {
    reset();
    update({ slot: index, draft: null });
    focus();
  }
  async function process(run: (signal: AbortSignal) => Promise<void>) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    fail('');
    working(true);
    try {
      await run(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) fail(error instanceof Error ? error.message : 'engine-failed');
      controller.abort();
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        working(false);
      }
    }
  }
  function review(record: RecordInput, kind: CalendarKind) {
    if (slot === null) return;
    void process(async (signal) => {
      const birth = await resolveBirth(record, kind, signal);
      if (signal.aborted) return;
      const next: Members = [...members];
      const prior = members[slot];
      next[slot] = { birth, sample: !!prior?.sample && sameRecord(prior.birth, birth) };
      update({ members: next, slot: null, draft: null });
      focus();
    });
  }
  function loadPair(records: [RecordInput, RecordInput]) {
    void process(async (signal) => {
      const [left, right] = await Promise.all(records.map((r) => resolveBirth(r, 'civil', signal)));
      if (signal.aborted) return;
      show(null);
      update({
        members: [
          { birth: left!, sample: false },
          { birth: right!, sample: false },
        ],
        slot: null,
        draft: null,
      });
      focus();
    });
  }
  function sample() {
    void process(async (signal) => {
      const [a, b] = await Promise.all(samples.map((item) => resolveBirth(item, 'civil', signal)));
      if (signal.aborted) return;
      update({
        members: [
          { birth: a!, sample: true },
          { birth: b!, sample: true },
        ],
      });
      focus();
    });
  }
  function compare() {
    const [a, b] = members;
    if (!a || !b) return;
    void process(async (signal) => {
      const pair = await Promise.all([chart(a, policy, signal), chart(b, policy, signal)]);
      if (!signal.aborted) {
        show(pair);
      }
    });
  }
  const empty = !members[0] && !members[1];
  const complete = !!members[0] && !!members[1];
  const identical =
    complete &&
    members[0]!.birth.city === members[1]!.birth.city &&
    members[0]!.birth.data.date === members[1]!.birth.data.date &&
    members[0]!.birth.data.minute === members[1]!.birth.data.minute;
  return (
    <div className="pair" data-result={!!result}>
      {slot === null && !result ? (
        <div className="pair-welcome">
          <div>
            <small>{pairPanelLabels(locale).coverLine}</small>
            <h2 ref={heading} tabIndex={-1}>
              {l.title}
            </h2>
            <p>{l.together}</p>
          </div>
        </div>
      ) : (
        <div className="pair-head">
          <PairSeal />
          <h2 ref={heading} tabIndex={-1}>
            {l.title}
            {slot !== null ? ' · ' + l.people[slot] : ''}
          </h2>
          {slot !== null && (
            <button className="pc-text" onClick={() => open(null)}>
              {base.cancel}
            </button>
          )}
        </div>
      )}
      {slot !== null ? (
        <div key={slot} className="pc-panel pair-edit">
          <div className="pair-actions">
            <ProfileVault
              locale={locale}
              record={null}
              loadOnly
              canLoad={!busy}
              onLoad={(record) => {
                if (confirmDraftLoad(locale, draft, members[slot]?.birth ?? null, record))
                  review(record, 'civil');
              }}
            />
            {current && (
              <button
                disabled={busy}
                className="pc-text"
                data-load-current=""
                onClick={() => {
                  if (confirmDraftLoad(locale, draft, members[slot]?.birth ?? null, current))
                    review(current, 'civil');
                }}
              >
                {l.use}
              </button>
            )}
          </div>
          <Form
            locale={locale}
            initial={members[slot]?.birth ?? null}
            draft={draft}
            setDraft={(next) => update({ draft: next })}
            review={review}
            busy={busy}
            issue={issue}
            clearIssue={() => fail('')}
          />
          {busy && <p role="status">{base.busy}</p>}
        </div>
      ) : (
        <>
          {!result && (
            <div className="pair-progress">
              <h3>{l.inputs}</h3>
              <span role="status">{members.filter(Boolean).length} / 2</span>
            </div>
          )}
          {!members.some((m) => m?.sample) && (
            <ProfileVault
              key={result ? 'result' : 'entry'}
              locale={locale}
              record={null}
              pairRecords={members[0] && members[1] ? [toRecord(members[0]), toRecord(members[1])] : null}
              onLoadPair={loadPair}
              canLoad={!busy}
            />
          )}
          <div className="pair-members">
            {positions.map((i) => {
              const member = members[i];
              const birth = member?.birth;
              return (
                <button key={i} className="pair-member pc-panel" disabled={busy} onClick={() => open(i)}>
                  {!result && <Icon name={birth ? 'document' : 'calendar'} />}
                  <strong>
                    {l.people[i]} {member?.sample && <small>{base.example}</small>}
                  </strong>
                  {birth && result && (
                    <span>
                      {members[0]?.birth.city !== members[1]?.birth.city
                        ? cityName(birth.city, locale)
                        : members[0]?.birth.data.date !== members[1]?.birth.data.date
                          ? birth.data.date.slice(5) !== members[1 - i]?.birth.data.date.slice(5)
                            ? birth.data.date.slice(5)
                            : birth.data.date.slice(0, 4)
                          : (clock(birth.data.minute) ?? base.unknown)}
                    </span>
                  )}
                  {birth && !result && (
                    <>
                      <span>
                        {cityName(birth.city, locale)} · {offsetLabel(birth.offsetSeconds)}
                      </span>
                      <span>
                        {birth.data.date} · {clock(birth.data.minute) ?? base.unknown}
                      </span>
                      {birth.lunar && (
                        <span>
                          {privateText.lunarDate} · {birth.lunar.year} /{' '}
                          {birth.lunar.leap ? privateText.leapMonth + ' ' : ''}
                          {birth.lunar.month} / {birth.lunar.day}
                        </span>
                      )}
                      {birth.data.longitude !== null && (
                        <span>
                          {privateText.solar} · {birth.data.longitude}° E
                        </span>
                      )}
                    </>
                  )}
                  <b>
                    {birth ? l.edit : l.add}
                    <Icon name="right" />
                  </b>
                </button>
              );
            })}
          </div>
          {empty && (
            <button disabled={busy} className="pair-sample pc-text" onClick={sample}>
              <Icon name="method" />
              {l.example}
            </button>
          )}
          {!result && <PairPrivacy locale={locale} />}
          {identical && <p className="pc-note">{l.duplicate}</p>}
          {complete && (
            <details className="pair-rule">
              <summary>
                <Icon name="settings" />
                {tr(locale, '排盘设置', 'Calculation settings', 'Tetapan pengiraan', 'கணிப்பு அமைப்புகள்')}
                <span>{base.policies.bazi[policy]}</span>
                <Icon name="down" />
              </summary>
              <p>
                {tr(
                  locale,
                  '晚子时指排盘用时的 23:00 至 23:59。选用真太阳时时，以校正后的时间为准。默认按当天计算。不确定出生时辰时，改用次日的规则可能让日柱也无法确定。',
                  'Late Zi covers 23:00–23:59 on the clock used for the chart, after solar correction if selected. The default keeps the same day. With an unknown birth time, advancing the day may also leave the day pillar unresolved.',
                  'Lewat Zi ialah 23:00–23:59 mengikut waktu yang digunakan selepas pembetulan suria jika dipilih. Tetapan asal mengekalkan hari semasa. Jika waktu lahir tidak diketahui, pilihan hari esok boleh menjadikan tiang hari tidak pasti.',
                  'கணக்கிடும் நேரத்தில் 23:00–23:59 பிந்தைய Zi நேரம். சூரிய நேரம் தேர்ந்தால் திருத்திய நேரமே பொருந்தும். இயல்பாக அதே நாள் பயன்படுத்தப்படும். பிறந்த நேரம் தெரியாமல் மறுநாளைத் தேர்ந்தால் நாள் தூணும் உறுதியற்றதாகலாம்.',
                )}
              </p>
              <label className="pc-rule">
                {base.rule}
                <select
                  disabled={busy}
                  value={policy}
                  onChange={(event) => {
                    reset();
                    update({ policy: Number(event.target.value) });
                  }}
                >
                  {base.policies.bazi.map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </details>
          )}
          {issue && (
            <p role="alert" className="pc-note">
              {issue === 'fetch-failed' ? base.fetch : issue === 'abi-mismatch' ? base.mismatch : base.failed}
            </p>
          )}
          {busy ? (
            <div className="pc-progress">
              <span role="status">{base.busy}</span>
              <button onClick={reset}>{base.cancel}</button>
            </div>
          ) : (
            complete &&
            !result && (
              <button className="pc-go pair-go" onClick={compare}>
                {l.run}
                <Icon name="right" />
              </button>
            )
          )}
          {result && (
            <>
              {result.map(
                (data, i) =>
                  data.solarMinute !== null && (
                    <div key={i}>
                      <strong>{l.people[i]}</strong>
                      <Correction result={data} locale={locale} date={members[i]!.birth.data.date} />
                    </div>
                  ),
              )}
              <PairResult charts={result} locale={locale}>
                <PairPanels
                  charts={result}
                  locale={locale}
                  members={[members[0]!, members[1]!]}
                  policy={policy}
                />
              </PairResult>
            </>
          )}
          {!empty && (
            <div className="pair-actions">
              <button
                className="pc-text pair-swap"
                onClick={() => {
                  reset();
                  update({ members: [members[1], members[0]] });
                }}
              >
                {l.swap}
              </button>
              <button
                className="pc-text pair-clear"
                onClick={() => {
                  reset();
                  setInput(blankPair());
                  focus();
                }}
              >
                {l.reset}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
