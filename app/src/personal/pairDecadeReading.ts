import type { Locale } from '../data/repository';
import type { ZiweiResult } from './protocol';
import { tr } from './common';
import { natalFocus } from './pairZiweiInsight';
import { ziweiFacts } from './ziweiInsight';
import { starReadings } from './ziweiInsightStars';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';

// A projected role indexes a fixed natal seat, never a fresh annual star ring.
// Cache at most twelve seats per person for this render only.
export function annualSeatReader(chart: ZiweiResult, locale: Locale) {
  const z = ziweiLabels(locale);
  const layers = layerLabels(locale);
  const starNames = [...z.stars, ...layers.stars];
  const readings = starReadings(locale);
  const zh = locale === 'zh-Hans';
  const natal = tr(locale, '生年', 'Natal', 'Asal', 'பிறப்பு');
  function read(id: number) {
    const facts = ziweiFacts(chart, id);
    if (!facts) return null;
    const { stars, changes } = facts.selected;
    const local = readings[stars.join('-')];
    const meaning = local ? local.meaning + (zh ? '。' : '.') : null;
    const marks = changes.map(
      ({ star, change }) => starNames[star] + (zh ? '' : ' ') + layers.changes[change],
    );
    return {
      meaning,
      application: natalFocus(chart, locale, id),
      marks: marks.length ? natal + ' · ' + marks.join(zh ? '、' : ' / ') : null,
      unresolved: facts.unresolved.length > 0,
    };
  }
  const cache = new Map<number, ReturnType<typeof read>>();
  return (id: number) => {
    if (!cache.has(id)) cache.set(id, read(id));
    return cache.get(id) ?? null;
  };
}
