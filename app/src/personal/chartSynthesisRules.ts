import type { Locale } from '../data/repository';
import { baziInsight } from './baziInsight';
import type { BaziResult } from './protocol';
import { ziweiInsight } from './ziweiInsight';
import { starReadings } from './ziweiInsightStars';
import type { Chart } from './ziweiLayers';

type Reading = NonNullable<ReturnType<typeof ziweiInsight>>;

// The branch is only an index into the natal chart. The two readings keep
// their own reference points, including the actual hour basis in BaZi.
export function chartSynthesis(bazi: BaziResult, ziwei: Chart, locale: Locale = 'zh-Hans') {
  const chart = baziInsight(bazi);
  if (!chart) return [];
  const seen = new Map<number, { index: number; reading: Reading; stem: number; god: number | null }>();
  const starsById = starReadings(locale);
  return ([2, 0, 1, 3] as const).map((index) => {
    const pillar = bazi.pillars[index];
    const gap = { index, pillar, ready: false } as const;
    const main = chart.hidden.find((p) => p.index === index);
    const visible = chart.visible.find((p) => p.index === index);
    if (!main || !pillar || 'unavailable' in pillar || (index !== 2 && !visible)) return gap;
    const palace = ziwei.palaces.findIndex((cell) => cell?.branch === main.branch);
    const previous = seen.get(palace);
    const reading = previous?.reading ?? ziweiInsight(ziwei, locale, palace);
    if (!reading) return gap;
    const god = visible?.god ?? null;
    if (!previous) seen.set(palace, { index, reading, stem: pillar.stem, god });
    const cell = reading.facts.selected;
    const stars = cell.stars;
    // A co-located pair has one reading. Never pick one star or borrow the opposite.
    const emphasis = starsById[stars.join('-')]?.emphasis;
    return {
      index,
      pillar,
      ready: true,
      palace,
      cell,
      stars,
      earlier: previous?.index,
      previous: previous ? { stem: previous.stem, god: previous.god } : undefined,
      god,
      main,
      emphasis,
      summary: reading.summary,
    } as const;
  });
}

export type SynthesisRow = Extract<ReturnType<typeof chartSynthesis>[number], { ready: true }>;
