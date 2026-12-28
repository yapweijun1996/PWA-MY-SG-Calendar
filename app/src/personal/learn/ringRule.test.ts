import { expect, test } from 'vitest';
import { learnLabels } from './learnLabels';
import { learnLocales, themeIds } from './contract';
import { demos } from './demos';
import { analyse } from './themes';

const words = {
  'zh-Hans': { back: '逆时针', one: '一格', two: '两格' },
  en: { back: 'anticlockwise', one: 'one step', two: 'two steps' },
  ms: { back: 'lawan arah jam', one: 'satu langkah', two: 'dua langkah' },
};

test.each(learnLocales)('following the %s ring hint from "Me" lands on the right element', (lang) => {
  for (const { result } of demos) {
    const chart = analyse(result, 0)!;
    const me = Math.floor(chart.pillars[2]!.stem / 2);
    for (const id of themeIds) {
      const hint = learnLabels.ringRule[id][lang];
      const steps = hint.includes(words[lang].two) ? 2 : hint.includes(words[lang].one) ? 1 : 0;
      const landed = (me + (hint.includes(words[lang].back) ? 5 - steps : steps)) % 5;
      expect(landed, id).toBe(chart.themes.find((theme) => theme.id === id)!.element);
    }
  }
});
