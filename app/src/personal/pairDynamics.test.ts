import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { PairDynamics, type Responses } from './PairDynamics';
import { dynamicsLabels } from './pairDynamicsLabels';
import { rainPlans } from './pairDynamicsScenes';
import type { PrivateBazi } from './privateAdapter';

const chart: PrivateBazi = {
  pillars: Array.from({ length: 4 }, () => ({ unavailable: 'time' }) as const),
  hourBasis: null,
  solarMinute: null,
  solarDayShift: 0,
  correction: null,
};

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'all 25 ordered responses share 15 distinct dialogues on screen and paper in %s',
  (locale) => {
    const labels = dynamicsLabels(locale);
    const choices = Object.keys(labels.names) as NonNullable<Responses[number]>[];
    expect(choices).toHaveLength(5);
    const scenes = new Set();
    const stories =
      /出门|去处|下雨|雨天|约会|数到三|外套|date night|rain|café|jacket|hujan|temu janji|jaket|மழை|கஃபே|மேலாடை/iu;
    for (const responses of [
      [null, null],
      ['listen', null],
      [null, 'care'],
    ] as Responses[]) {
      const sheet = renderToStaticMarkup(
        createElement(PairDynamics, { locale, charts: [chart, chart], responses }),
      );
      expect(sheet).toContain(labels.scene);
      expect(sheet).toContain(labels.missing);
      expect(sheet).not.toMatch(stories);
      expect(sheet).not.toContain('pd-try');
    }
    for (const a of choices)
      for (const b of choices) {
        const props = {
          locale,
          charts: [chart, chart] as [PrivateBazi, PrivateBazi],
          responses: [a, b] as Responses,
        };
        const sheet = renderToStaticMarkup(createElement(PairDynamics, props));
        const screen = renderToStaticMarkup(createElement(PairDynamics, { ...props, onChange: () => {} }));
        const key = [a, b].sort().join('-');
        const scene = rainPlans[key]![locale];
        for (const line of [
          ...scene,
          labels.voices[a],
          labels.voices[b],
          a === b ? labels.same : labels.strengths,
        ]) {
          expect(sheet).toContain(line);
          expect(screen).toContain(line);
        }
        expect(sheet).not.toMatch(/undefined|NaN|<select|<button|<input|%/);
        expect(sheet).not.toMatch(stories);
        expect(screen).not.toMatch(stories);
        expect(scene[2]).toMatch(/[?？]$/u);
        scenes.add(scene[1]);
      }
    expect(scenes.size).toBe(15);
  },
);
