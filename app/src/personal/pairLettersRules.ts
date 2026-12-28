import { letterLabels } from './pairLettersLabels';
import type { OverviewInput } from './pairOverviewRules';
import type { Side } from './pairPortraitFacts';
import { portrait } from './pairPortraitRules';

export type { Side } from './pairPortraitFacts';

export function letter(input: OverviewInput, side: Side) {
  const other = side === 0 ? 1 : 0;
  const l = letterLabels(input.locale);
  const {
    sides,
    days,
    links,
    question,
    partial,
    topics: [support, rain],
    l: exercise,
  } = portrait(input);
  const view = sides[side];
  const evidence = [l.you + ' ' + days[side], l.them + ' ' + days[other], links].join(' · ');
  const first = rain.lines[side]!,
    second = rain.lines[other]!;
  const ask = support.lines[side]!,
    offer = support.lines[other]!;
  return {
    l,
    exercise,
    evidence,
    reflectionOnDay: view?.own ?? null,
    partner: view?.partner,
    placement: view?.placement,
    contrast: view?.contrast,
    partial,
    prompt: question,
    actions: [first.answer, second.answer],
    needs: [ask.answer, offer.answer],
    reflection: first.example,
    bridge: second.example,
    coordination: first.example && second.example ? rain.plan : null,
    voice: offer.example,
    request: ask.example,
    balance: ask.example && offer.example ? support.plan : null,
  };
}
