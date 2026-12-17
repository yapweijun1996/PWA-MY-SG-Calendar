import { catalogs } from './messages/catalogs';
import { solarTermName } from './messages/solar-terms';
import type { Sky } from './wasm/use-astro';
import type { MoonPhaseId } from './wasm/engine';
import type { Locale } from './data/repository';

export const phaseKey = {
  new: 'phaseNew',
  'first-quarter': 'phaseFirstQuarter',
  full: 'phaseFull',
  'last-quarter': 'phaseLastQuarter',
} as const satisfies Record<MoonPhaseId, string>;

export function AstronomyDetails({ date, locale, astro }: { date: string; locale: Locale; astro: Sky }) {
  const t = catalogs[locale];
  const day = astro.days.get(date);
  return (
    <section className="astronomy" aria-label={t.astronomy}>
      <h3>{t.astronomy}</h3>
      {astro.status === 'loading' && (
        <p className="muted" role="status">
          {t.astroLoading}
        </p>
      )}
      {astro.status === 'unavailable' && <p className="muted">{t.astroUnavailable}</p>}
      {astro.status === 'ready' && !day?.solarTerm && !day?.moonPhase && (
        <p className="muted">{t.astroNone}</p>
      )}
      {day?.solarTerm && (
        <p
          className="term"
          data-solar-term={day.solarTerm.longitude}
          data-uncertain={day.solarTerm.uncertain}
        >
          <span className="tag">{t.solarTerm}</span> {solarTermName(day.solarTerm.longitude, locale)}
          {day.solarTerm.uncertain && <span className="small"> · {t.astroUncertain}</span>}
        </p>
      )}
      {day?.moonPhase && (
        <p className="phase" data-moon-phase={day.moonPhase.phase} data-uncertain={day.moonPhase.uncertain}>
          <span className="tag">{t.moonPhase}</span> {t[phaseKey[day.moonPhase.phase]]}
          {day.moonPhase.uncertain && <span className="small"> · {t.astroUncertain}</span>}
        </p>
      )}
      <small>UTC+8 · 1900–2100</small>
    </section>
  );
}
