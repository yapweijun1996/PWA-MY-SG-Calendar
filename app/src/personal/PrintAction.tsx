import { useEffect, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { Locale } from '../data/repository';
import { labels } from './labels';
import { reportLabels } from './reportLabels';

export function PrintAction({
  locale,
  sheet,
  warning,
}: {
  locale: Locale;
  sheet: ReactNode;
  warning?: string;
}) {
  const l = reportLabels(locale),
    p = labels(locale);
  const [confirm, ask] = useState(false);
  const [printing, copy] = useState(false);
  useEffect(() => {
    const reset = () => copy(false);
    window.addEventListener('afterprint', reset);
    return () => window.removeEventListener('afterprint', reset);
  }, []);
  return (
    <>
      {confirm ? (
        <div className="pc-report-consent">
          <p role="status">{warning ?? l.alert}</p>
          <button
            className="pc-go pc-report-confirm"
            type="button"
            onClick={() => {
              // A fixed modal clips multipage print jobs. Print a separate, control-free copy.
              flushSync(() => {
                copy(true);
                ask(false);
              });
              window.print();
            }}
          >
            {l.confirm}
          </button>
          <button className="pc-text" type="button" onClick={() => ask(false)}>
            {p.cancel}
          </button>
        </div>
      ) : (
        <button className="pc-go pc-report-print" type="button" onClick={() => ask(true)}>
          {l.print}
        </button>
      )}
      {printing &&
        createPortal(
          <div className="pc-report-copy" aria-hidden="true">
            {sheet}
          </div>,
          document.body,
        )}
    </>
  );
}
