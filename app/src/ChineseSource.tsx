import type { ChinesePack } from './domain/chinese-calendar';
import type { Locale } from './data/repository';
import { catalogs } from './messages/catalogs';

/** Provenance of the Chinese lunar pack: range, version, verification date and source files. */
export function ChineseSource({ pack, locale }: { pack: ChinesePack | null; locale: Locale }) {
  const t = catalogs[locale];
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
            {pack.sources.map((source) => (
              <p key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.year} · {t.chinese} (CSV)
                </a>
              </p>
            ))}
            <p lang="en">{pack.sources[0]?.attribution}</p>
            <a href="https://data.gov.hk/en/terms-and-conditions" target="_blank" rel="noreferrer">
              {t.sourceTerms}
            </a>
          </details>
        </>
      )}
    </section>
  );
}
