import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import type { RecordInput } from './privateInput';
import { labels } from './labels';
import { PairVault } from './PairVault';
import { pairVaultLabels } from './pairVaultLabels';
import {
  minPhrase,
  profileLimit,
  readVault,
  saveVault,
  unlockVault,
  VaultConflict,
  type Vault,
  type Profile,
  type Snapshot,
} from './vault';
import { vaultLabels } from './vaultLabels';
import { VaultBackup } from './VaultBackup';
import { backupLabels } from './backupLabels';
import { HistoryEntries } from './HistoryEntries';
import { historyLabels } from './historyLabels';
import './vault.css';

type Props = {
  locale: Locale;
  record: RecordInput | null;
  onLoad?: (record: RecordInput) => void;
  pairRecords?: readonly [RecordInput, RecordInput] | null;
  onLoadPair?: (records: [RecordInput, RecordInput]) => void;
  canLoad?: boolean;
  loadOnly?: boolean;
  history?: Snapshot['kind'];
};

export function ProfileVault(props: Props) {
  const [expanded, show] = useState(false);
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const l = vaultLabels(props.locale);
  const pair = props.onLoadPair && pairVaultLabels(props.locale);
  useEffect(() => {
    if (!expanded) return;
    const close = () => show(false);
    const hidden = () => {
      if (document.hidden) close();
    };
    const timer = window.setTimeout(close, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', close);
    document.addEventListener('chart-home', close);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', close);
      document.removeEventListener('chart-home', close);
    };
  }, [expanded]);
  return (
    <section
      lang={props.locale}
      className={props.history ? 'pc-history' : pair ? 'pc-vault pc-pair-vault' : 'pc-vault'}
    >
      <button
        ref={toggle}
        className={
          props.history
            ? 'pc-history-toggle pc-disclosure'
            : pair
              ? 'pc-pair-vault-toggle pc-disclosure'
              : 'pc-vault-toggle'
        }
        type="button"
        disabled={!!pair && !expanded && props.canLoad === false}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => show(!expanded)}
      >
        <Icon name="lock" />
        {props.history
          ? historyLabels(props.locale).title
          : pair
            ? props.pairRecords
              ? pair.both
              : pair.title
            : l.title}
        {!pair && !props.loadOnly && !props.history && ' · ' + historyLabels(props.locale).list}
        <Icon name="down" />
      </button>
      <div id={id} hidden={!expanded}>
        {expanded && (
          <Panel
            {...props}
            close={() => {
              show(false);
              toggle.current?.focus();
            }}
          />
        )}
      </div>
    </section>
  );
}

type Message =
  | 'pairSaved'
  | 'pairFailed'
  | 'restored'
  | 'historySaved'
  | 'historyDeleted'
  | 'mismatch'
  | 'saved'
  | 'deleted'
  | 'failed'
  | 'conflict'
  | 'unavailable';

function Panel({
  locale,
  record,
  canLoad = true,
  loadOnly = false,
  history,
  onLoad,
  onLoadPair,
  pairRecords = null,
  close,
}: Props & { close: () => void }) {
  const h = historyLabels(locale);
  const pair = pairVaultLabels(locale);
  const l = {
    ...vaultLabels(locale),
    pairSaved: pair.saved,
    pairFailed: pair.failed,
    restored: backupLabels(locale).restored,
    historySaved: h.saved,
    historyDeleted: h.deleted,
  };
  const kind = history ? 'history' : onLoadPair ? 'pair-vault' : 'vault';
  const [filter, setFilter] = useState<'favorite' | 'partner' | 'all'>('all');
  const unknown = labels(locale).unknown;
  function summary({ city, data }: RecordInput) {
    const time =
      data.minute === null
        ? unknown
        : [Math.floor(data.minute / 60), data.minute % 60].map((n) => String(n).padStart(2, '0')).join(':');
    return [data.date, time, city, data.longitude !== null ? data.longitude + '° E' : null]
      .filter(Boolean)
      .join(' · ');
  }
  const [revision, setRevision] = useState<string | null>();
  const [vault, setVault] = useState<Vault | null>(null);
  const [pending, setBusy] = useState(false);
  const busy = pending || (!!onLoadPair && !canLoad);
  const [message, notify] = useState<Message | null>(null);
  const [deleting, ask] = useState<number | null>(null);
  const scope = useRef<AbortController | null>(null);
  const phrase = useRef<HTMLInputElement>(null);
  const repeat = useRef<HTMLInputElement>(null);
  const nickname = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    scope.current = controller;
    const { signal } = controller;
    readVault(signal).then(
      (raw) => {
        if (!signal.aborted) setRevision(raw);
      },
      () => {
        if (!signal.aborted) notify('unavailable');
      },
    );
    return () => controller.abort();
  }, []);
  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const signal = scope.current!.signal;
    if (busy || revision === undefined || signal.aborted) return;
    const input = phrase.current!.value;
    if (
      revision === null &&
      (input !== repeat.current?.value || Array.from(input.trim()).length < minPhrase)
    ) {
      notify('mismatch');
      return;
    }
    event.currentTarget.reset();
    notify(null);
    setBusy(true);
    try {
      const next = await unlockVault(revision, input);
      if (!signal.aborted) setVault(next);
    } catch {
      if (!signal.aborted) notify('failed');
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  async function change(remove: number | null) {
    const signal = scope.current!.signal;
    if (!vault || busy || signal.aborted || (!record && remove === null)) return;
    const profiles =
      remove === null
        ? [...vault.profiles, { record: record!, nickname: nickname.current!.value.trim() }]
        : vault.profiles.filter((_, i) => i !== remove);
    return commit(profiles, vault.reports, remove === null ? 'saved' : 'deleted', true);
  }
  async function commit(profiles: Profile[], reports: Snapshot[], notice: Message, reset = false) {
    const signal = scope.current!.signal;
    if (!vault || busy || signal.aborted) return;
    notify(null);
    setBusy(true);
    try {
      const next = await saveVault(vault, profiles, signal, reports);
      if (signal.aborted) return;
      setRevision(next?.revision ?? null);
      setVault(next);
      ask(null);
      if (reset && nickname.current) nickname.current.value = '';
      if (reset) setFilter('all');
      notify(notice);
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof VaultConflict) {
        setVault(null);
        setRevision(undefined);
        notify('conflict');
      } else notify(onLoadPair ? 'pairFailed' : 'unavailable');
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  const unlocked = vault !== null;
  return (
    <div className="pc-vault-panel pc-panel" aria-busy={busy}>
      <p>{l.warning}</p>
      {!unlocked && revision && <strong>{l.locked}</strong>}
      {message && (
        <p
          role={
            message === 'restored' ||
            message === 'saved' ||
            message === 'pairSaved' ||
            message === 'deleted' ||
            message === 'historySaved' ||
            message === 'historyDeleted'
              ? 'status'
              : 'alert'
          }
        >
          {l[message]}
        </p>
      )}
      {!unlocked &&
        revision !== undefined &&
        (revision === null && !history && (onLoadPair ? !pairRecords : !record) ? (
          <p>{l.empty}</p>
        ) : (
          <form className="pc-vault-row" autoComplete="off" onSubmit={unlock}>
            <label>
              {revision === null ? l.minimum : l.phrase}
              <input
                ref={phrase}
                type="password"
                id={kind + '-passphrase'}
                autoComplete="off"
                required
                maxLength={256}
                disabled={busy}
              />
            </label>
            {revision === null && (
              <label>
                {l.repeat}
                <input
                  ref={repeat}
                  type="password"
                  id={kind + '-confirm'}
                  autoComplete="off"
                  required
                  maxLength={256}
                  disabled={busy}
                />
              </label>
            )}
            <button className={'pc-' + kind + '-unlock'} type="submit" disabled={busy}>
              {busy ? '…' : revision === null ? l.create : history ? h.unlock : l.unlock}
            </button>
          </form>
        ))}
      {unlocked && (
        <>
          <div className="pc-vault-row">
            <strong>
              {l.open}
              {!history && ' · ' + vault.profiles.length + '/' + profileLimit}
            </strong>
            <button type="button" className={'pc-' + kind + '-lock'} onClick={close}>
              {history ? h.lock : l.lock}
            </button>
          </div>
          <p>{l.limit}</p>
          {onLoadPair && !history && (
            <PairVault
              key={vault.profiles.length}
              locale={locale}
              profiles={vault.profiles}
              records={pairRecords}
              busy={busy}
              save={(profiles) => void commit(profiles, vault.reports, 'pairSaved')}
              load={(records) => {
                close();
                onLoadPair(records);
              }}
            />
          )}
          {!history && !onLoadPair && (
            <>
              {record && <p>{summary(record)}</p>}
              {record &&
                (vault.profiles.length >= profileLimit ? (
                  <p>{l.full}</p>
                ) : (
                  <form
                    className="pc-vault-row"
                    autoComplete="off"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void change(null);
                    }}
                  >
                    <label>
                      {l.nickname}
                      <input
                        ref={nickname}
                        id="vault-nickname"
                        autoComplete="off"
                        spellCheck={false}
                        disabled={busy || deleting !== null}
                        maxLength={40}
                      />
                    </label>
                    <button className="pc-vault-save" type="submit" disabled={busy || deleting !== null}>
                      {l.save}
                    </button>
                  </form>
                ))}
              {!canLoad && vault.profiles.length > 0 && <p>{l.edit}</p>}
              {vault.profiles.length > 0 && (
                <label className="pc-vault-filter-label">
                  {h.filter}
                  <select
                    className="pc-vault-filter"
                    value={filter}
                    disabled={busy || deleting !== null}
                    onChange={(e) =>
                      setFilter(
                        e.target.value === 'favorite'
                          ? 'favorite'
                          : e.target.value === 'partner'
                            ? 'partner'
                            : 'all',
                      )
                    }
                  >
                    <option value="all">{h.all}</option>
                    <option value="favorite">{h.favorite}</option>
                    <option value="partner">{h.partner}</option>
                  </select>
                </label>
              )}
              {!vault.profiles.some((profile) => filter === 'all' || profile[filter]) && <p>{h.empty}</p>}
              <ol>
                {vault.profiles.map((profile, i) => {
                  if (filter !== 'all' && !profile[filter]) return null;
                  const { nickname, record: stored } = profile;
                  return (
                    <li key={i}>
                      <div className="pc-vault-row">
                        <span>
                          {nickname && (
                            <>
                              <bdi>{nickname}</bdi>
                              <br />
                            </>
                          )}{' '}
                          {summary(stored)}
                          {loadOnly && profile.favorite && ' · ' + h.favorite}
                          {loadOnly && profile.partner && ' · ' + h.partner}
                        </span>
                        {deleting !== i && (
                          <>
                            {!loadOnly &&
                              (['favorite', 'partner'] as const).map((key) => (
                                <button
                                  key={key}
                                  type="button"
                                  className={'pc-vault-' + key}
                                  aria-pressed={!!profile[key]}
                                  aria-label={h[key] + ' · ' + (nickname || summary(stored))}
                                  disabled={busy || deleting !== null}
                                  onClick={() =>
                                    void commit(
                                      vault.profiles.map((item, index) =>
                                        index === i ? { ...item, [key]: !item[key] } : item,
                                      ),
                                      vault.reports,
                                      'saved',
                                    )
                                  }
                                >
                                  {profile[key] ? '✓ ' : ''}
                                  {h[key]}
                                </button>
                              ))}
                            {canLoad && onLoad && (
                              <button
                                type="button"
                                className="pc-vault-load"
                                aria-label={l.load + ' · ' + (nickname || summary(stored))}
                                disabled={busy || deleting !== null}
                                onClick={() => {
                                  close();
                                  onLoad(stored);
                                }}
                              >
                                {l.load}
                              </button>
                            )}
                            {!loadOnly && (
                              <button
                                type="button"
                                className="pc-vault-delete"
                                aria-label={l.remove + ' · ' + (nickname || summary(stored))}
                                disabled={busy || deleting !== null}
                                onClick={() => {
                                  ask(i);
                                  notify(null);
                                }}
                              >
                                {l.remove}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                      {deleting === i && (
                        <div className="pc-vault-row">
                          <p role="alert">{l.question}</p>
                          <button
                            type="button"
                            className="pc-vault-cancel"
                            disabled={busy}
                            onClick={() => ask(null)}
                          >
                            {l.cancel}
                          </button>
                          <button
                            type="button"
                            className="pc-vault-confirm"
                            disabled={busy}
                            onClick={() => void change(i)}
                          >
                            {l.confirm}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}
          {!onLoadPair && !loadOnly && (history || vault.reports.length > 0) && (
            <HistoryEntries
              locale={locale}
              kind={history}
              reports={vault.reports}
              disabled={busy || deleting !== null}
              save={(reports, remove) =>
                void commit(vault.profiles, reports, remove ? 'historyDeleted' : 'historySaved')
              }
            />
          )}
        </>
      )}
      {!history &&
        !onLoadPair &&
        !loadOnly &&
        !busy &&
        deleting === null &&
        revision !== undefined &&
        (!revision || unlocked) && (
          <VaultBackup
            key={unlocked ? 'unlocked' : 'empty'}
            locale={locale}
            local={vault}
            restored={(next) => {
              setRevision(next.revision);
              setVault(next);
              setFilter('all');
              notify('restored');
            }}
            conflict={() => {
              setVault(null);
              setRevision(undefined);
              notify('conflict');
            }}
          />
        )}
    </div>
  );
}
