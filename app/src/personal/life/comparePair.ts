import { answerPair } from './circle';
import { ruleKind } from './relations';
import { composePair, selfFor, pairKind, type Words } from './compose';
import type { Chart } from './facts';

/** Two people for a tool. `verdict` is what the page says first; it is there only when the page has it. */
export function comparePair(a: Chart, b: Chart, kin: number, w: Words, now: Date, taken = false) {
  const verdict = answerPair(a, b, ruleKind(pairKind(a, b, kin, now)), selfFor(w, a, now), now, taken);
  return { ...(verdict && { verdict }), ...composePair(a, b, w.ui.other, kin, w, now) };
}
