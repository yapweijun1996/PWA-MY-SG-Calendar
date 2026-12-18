import { skyMarkers } from './CalendarGrid';
import type { Locale } from './data/repository';
import { catalogs } from './messages/catalogs';
import { formatter } from './messages/presentation';
import type { Sky } from './wasm/use-astro';

interface Props {
  sky: Sky;
  /** Displayed month as YYYY-MM. */
  month: string;
  monthTitle: string;
  locale: Locale;
  pick: (date: string) => void;
}
/** Solar terms and moon phases of the displayed month, each opening its day. */
export function SkyPanel({ sky, month, monthTitle, locale, pick }: Props) {
  const t = catalogs[locale],
    format = formatter(locale);
  return (
    <>
      <h3>{monthTitle}</h3>
      <p>{t.astronomyNote}</p>
      {sky.status !== 'ready' ? (
        <p>{sky.status === 'loading' ? t.astroLoading : t.astroUnavailable}</p>
      ) : (
        Array.from(sky.days.keys())
          .filter((d) => d.startsWith(month))
          .map((d) => {
            const labels = skyMarkers(sky, d, locale).map((item) => item.label);
            return (
              labels.length > 0 && (
                <button key={d} className="plan" onClick={() => pick(d)}>
                  <strong>{format(d, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
                  {labels.join(' · ')}
                </button>
              )
            );
          })
      )}
      <p>±1 · {t.astroUncertain}</p>
    </>
  );
}
