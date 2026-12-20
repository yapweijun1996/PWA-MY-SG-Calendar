import type { ChinesePack } from './domain/chinese-calendar';
import type { Locale } from './data/repository';
import { catalogs } from './messages/catalogs';

/** Provenance of the Chinese lunar pack: range, version, verification date and source files. */
export function ChineseSource({ pack, locale }: { pack: ChinesePack | null; locale: Locale }) {
  const t = catalogs[locale];
  const hkoSources = pack?.sources.filter((source) => source.kind !== 'meeus-computed') ?? [];
  const computedSources = pack?.sources.filter((source) => source.kind === 'meeus-computed') ?? [];
  const firstHko = hkoSources[0];
  const firstComputed = computedSources[0];
  const lastComputed = computedSources.at(-1);
  return (
    <section>
      <h3>{t.sourceName}</h3>
      <p>{pack ? `${pack.start} – ${pack.end}` : t.range}</p>
      {pack && (
        <>
          <p className="version">
            {t.version}: {pack.version}
          </p>
          <details>
            <summary>
              {t.verified}: {pack.verifiedAt}
            </summary>
            <p>{t.notHoliday}</p>
            {hkoSources.map((source) => (
              <p key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.year} · {t.chinese} (CSV)
                </a>
              </p>
            ))}
            {firstComputed && lastComputed && (
              <p>
                <a href={firstComputed.url} target="_blank" rel="noreferrer">
                  {firstComputed.year}–{lastComputed.year} · {t.computed}
                </a>
              </p>
            )}
            <p lang="en">{firstHko?.attribution}</p>
            {firstComputed && <p lang="en">{firstComputed.attribution}</p>}
            {firstHko && (
              <a href="https://data.gov.hk/en/terms-and-conditions" target="_blank" rel="noreferrer">
                {t.sourceTerms}
              </a>
            )}
          </details>
        </>
      )}
    </section>
  );
}
