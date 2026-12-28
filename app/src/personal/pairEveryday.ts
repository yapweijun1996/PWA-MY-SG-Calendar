import type { Locale } from '../data/repository';
import { linkKind, type PairFacts } from './pairInsightFacts';
import { selectionQuestion } from './pairSelectionScenes';

// The report checks the same two positions as the selected cell. A repeated
// day link cannot supply an independent observation.
export function pairEveryday({ first, day, repeated }: PairFacts, locale: Locale) {
  if (!day || !first || repeated || !first.links.length) return null;
  const kind = linkKind(first.links);
  return (
    selectionQuestion(first.left.index, first.right.index, locale, kind === 'tension' || kind === 'mixed')
      ?.check ?? null
  );
}
