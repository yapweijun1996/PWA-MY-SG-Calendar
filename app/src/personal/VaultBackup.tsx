import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { Locale } from '../data/repository';
import { VaultConflict, type Vault } from './vault';
import { vaultLabels } from './vaultLabels';
import { BackupFull, previewBackup } from './backupPlan';
import { backupLabels } from './backupLabels';
import { Icon } from '../Icons';
import './vaultBackup.css';

type Props = { locale: Locale; local: Vault | null; restored: (vault: Vault) => void; conflict: () => void };

export function VaultBackup(props: Props) {
  const [open, toggle] = useState(false);
  const id = useId();
  return (
    <div className="pc-backup">
      <button
        type="button"
        className="pc-backup-toggle pc-text"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => toggle(!open)}
      >
        <Icon name="lock" />
        {backupLabels(props.locale).title}
        <Icon name="down" />
      </button>
      <div id={id} hidden={!open}>
        {open && <Transfer {...props} />}
      </div>
    </div>
  );
}

function Transfer({ local, locale, restored, conflict }: Props) {
  const l = backupLabels(locale),
    v = vaultLabels(locale);
  const [plan, show] = useState<Awaited<ReturnType<typeof previewBackup>> | null>(null);
  const [message, notify] = useState<'failed' | 'full' | 'duplicate' | 'unavailable' | null>(null);
  const [busy, work] = useState(false);
  const file = useRef<HTMLInputElement>(null),
    phrase = useRef<HTMLInputElement>(null);
  const lifetime = useRef<AbortController | null>(null);
  useEffect(() => {
    const control = new AbortController();
    lifetime.current = control;
    return () => control.abort();
  }, []);
  function download() {
    if (!local?.revision) return;
    const url = URL.createObjectURL(new Blob([local.revision], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.download = 'xingchen-backup.json';
    anchor.href = url;
    try {
      anchor.click();
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  }
  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const backup = file.current?.files?.[0],
      signal = lifetime.current!.signal;
    if (!backup || busy) return;
    const password = phrase.current!.value;
    phrase.current!.value = '';
    work(true);
    notify(null);
    try {
      const preview = await previewBackup(backup, password, local);
      if (signal.aborted) return;
      if (preview.addedProfiles + preview.addedReports + preview.marked === 0) notify('duplicate');
      else show(preview);
    } catch (e) {
      if (!signal.aborted) notify(e instanceof BackupFull ? 'full' : 'failed');
    } finally {
      if (!signal.aborted) work(false);
    }
  }
  async function confirm() {
    if (!plan || busy) return;
    const signal = lifetime.current!.signal;
    work(true);
    try {
      const result = await plan.commit(signal);
      if (!signal.aborted) restored(result);
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof VaultConflict) conflict();
      else notify('unavailable');
    } finally {
      if (!signal.aborted) {
        work(false);
        show(null);
      }
    }
  }
  return (
    <div aria-busy={busy}>
      <p>{l.hint}</p>
      {local?.revision && (
        <div className="pc-vault-row">
          <button type="button" className="pc-backup-download" disabled={busy} onClick={download}>
            {l.export}
          </button>
        </div>
      )}
      {message && (
        <p role={message === 'duplicate' ? 'status' : 'alert'}>
          {message === 'unavailable' ? v.unavailable : l[message]}
        </p>
      )}
      {plan ? (
        <div className="pc-backup-review">
          <p role="status">
            {l.count} · {l.profiles} {plan.profiles.length} (+{plan.addedProfiles}) · {l.reports}{' '}
            {plan.reports.length} (+{plan.addedReports})
          </p>
          <p>{local?.revision ? l.keep : l.fresh}</p>
          <div className="pc-vault-row">
            <button
              className="pc-backup-confirm"
              type="button"
              disabled={busy}
              onClick={() => void confirm()}
            >
              {busy ? '…' : l.confirm}
            </button>
            <button className="pc-backup-cancel" type="button" disabled={busy} onClick={() => show(null)}>
              {v.cancel}
            </button>
          </div>
        </div>
      ) : (
        <form className="pc-vault-row" autoComplete="off" onSubmit={check}>
          <label>
            {l.file}
            <input
              ref={file}
              type="file"
              className="pc-backup-file"
              accept=".json,application/json"
              required
              disabled={busy}
              onChange={() => notify(null)}
            />
          </label>
          <label>
            {l.phrase}
            <input
              ref={phrase}
              className="pc-backup-phrase"
              type="password"
              autoComplete="off"
              maxLength={256}
              required
              disabled={busy}
            />
          </label>
          <button className="pc-backup-check" type="submit" disabled={busy}>
            {busy ? '…' : l.preview}
          </button>
        </form>
      )}
    </div>
  );
}
