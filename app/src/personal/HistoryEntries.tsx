import { useState } from 'react';
import type { Locale } from '../data/repository';
import { historyLabels } from './historyLabels';
import { historyText } from './historyText';
import { historyLimit, textLimit, type Snapshot } from './vault';
import { vaultLabels } from './vaultLabels';

type Props = {
  locale: Locale;
  reports: Snapshot[];
  kind: Snapshot['kind'] | undefined;
  disabled: boolean;
  save: (reports: Snapshot[], remove: boolean) => void;
};
export function HistoryEntries({ locale, reports, kind, disabled, save }: Props) {
  const l = historyLabels(locale),
    v = vaultLabels(locale);
  const [opened, open] = useState<number | null>(null);
  const [deleting, ask] = useState<number | null>(null);
  const [consent, allow] = useState(false);
  const [invalid, error] = useState(false);
  const busy = disabled || deleting !== null;
  return (
    <div className="pc-history-entries">
      <h4>
        {l.list} · {reports.length}/{historyLimit}
      </h4>
      {kind &&
        (reports.length === historyLimit ? (
          <p>{l.full}</p>
        ) : (
          <>
            <label className="pc-history-label">
              <input
                className="pc-history-consent"
                type="checkbox"
                checked={consent}
                disabled={busy}
                onChange={(e) => allow(e.target.checked)}
              />
              {l.consent}
            </label>
            <div className="pc-vault-row">
              <button
                className="pc-history-save"
                type="button"
                disabled={!consent || busy}
                onClick={(e) => {
                  const text = historyText(e.currentTarget, kind);
                  allow(false);
                  error(!text || text.length > textLimit);
                  if (!text || text.length > textLimit) return;
                  open(null);
                  save([{ kind, locale, text, savedAt: Date.now() }, ...reports], false);
                }}
              >
                {l.save}
              </button>
            </div>
            {invalid && <p role="alert">{l.invalid}</p>}
          </>
        ))}
      {reports.map((r, i) => {
        const title = [l[r.kind], new Date(r.savedAt).toLocaleString(locale), r.locale].join(' · ');
        return (
          <div className="pc-history-item" key={i}>
            <div className="pc-vault-row">
              <span>{title}</span>
              <button
                className="pc-history-open"
                type="button"
                disabled={busy}
                aria-expanded={opened === i}
                aria-label={(opened === i ? l.hide : l.view) + ' · ' + title}
                onClick={() => open(opened === i ? null : i)}
              >
                {opened === i ? l.hide : l.view}
              </button>
              <button
                className="pc-history-delete"
                type="button"
                disabled={busy}
                aria-label={v.remove + ' · ' + title}
                onClick={() => ask(i)}
              >
                {v.remove}
              </button>
            </div>
            {deleting === i && (
              <div className="pc-vault-row">
                <p role="alert">{l.question}</p>
                <button
                  className="pc-history-cancel"
                  type="button"
                  disabled={disabled}
                  onClick={() => ask(null)}
                >
                  {v.cancel}
                </button>
                <button
                  className="pc-history-confirm"
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    ask(null);
                    open(null);
                    save(
                      reports.filter((_, index) => i !== index),
                      true,
                    );
                  }}
                >
                  {v.confirm}
                </button>
              </div>
            )}
            {opened === i && (
              <div className="pc-history-text" role="region" aria-label={title} lang={r.locale} tabIndex={0}>
                {r.text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
