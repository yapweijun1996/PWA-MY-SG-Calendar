import { hidden, known } from './baziStrengthRules';
import type { BaziResult } from './protocol';

export const radarModes = ['visible', 'hidden'] as const;
export type RadarMode = (typeof radarModes)[number];

interface Occurrence {
  pillar: number;
  branch: number;
  visibleStem: number;
  stem: number;
}

export function radarData(chart: BaziResult, mode: RadarMode) {
  const evidence = Array.from({ length: 5 }, (): Occurrence[] => []);
  const missing: number[] = [];
  for (let pillar = 0; pillar < 4; pillar++) {
    const p = chart.pillars[pillar];
    if (!p || !known(p)) {
      missing.push(pillar);
      continue;
    }
    // In the shared hidden-stem table each element occurs at most once per branch.
    const entries = mode === 'visible' ? [p.stem] : hidden[p.branch]!;
    for (const stem of entries) {
      evidence[Math.floor(stem / 2)]!.push({ pillar, branch: p.branch, visibleStem: p.stem, stem });
    }
  }
  const coverage = 4 - missing.length;
  return { missing, coverage, evidence, counts: coverage ? evidence.map((row) => row.length) : null };
}
