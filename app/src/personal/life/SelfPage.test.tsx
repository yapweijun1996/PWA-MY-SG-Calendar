import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { LifeContext } from './bits';
import { circleFor, personOf } from './circle';
import { composeSelf, wordsFor } from './compose';
import { buildChart } from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import { nobody, now, w } from './people.fixture';
import { readSelf } from './reading';
import { SelfPage } from './SelfPage';
import { readBirth } from './tools';

vi.mock('./circle.none', () => import('./circle.fixture'));
afterEach(() => vi.restoreAllMocks());

const person = readBirth({ date: '2008-04-17', time: '14:30', sex: 'male', place: 'SG' }, 'birth', now);
const chartOf = async () => buildChart(person, await nodeEngine(), new AbortController().signal);
const circle = circleFor(w)!;
const ids = ['me-zw-self', 'me-zw-home', 'me-zw-travel', 'me-zw-friends'];

test.skipIf(!built)('on the 18th birthday Zi Wei follows the star signs in the shared reading', async () => {
  const chart = await chartOf();
  const read = vi.spyOn(circle, 'ziwei');
  // Even a provider that returns a personal reading early must not receive a minor's stars.
  vi.spyOn(circle, 'person').mockReturnValueOnce(personOf(chart, w, now));
  expect(composeSelf(chart, w, new Date(2026, 3, 16), nobody).ziwei).toBeNull();
  expect(read).not.toHaveBeenCalled();
  const s = composeSelf(chart, w, new Date(2026, 3, 17), nobody);
  expect(read).toHaveBeenCalledWith({
    sex: person.sex,
    age: 18,
    stars: chart.stars,
    ids: expect.objectContaining({ core: 'c' }),
    face: readSelf(chart).outer,
  });
  expect(s.all.slice(-5).map((p) => p.id)).toEqual(['me-sky', ...ids]);
  expect(s.all.slice(-4)).toEqual(s.ziwei?.parts);
});

test.skipIf(!built)('Zi Wei requires a known hour, placements, Chinese and a personal reading', async () => {
  const chart = await chartOf();
  const read = vi.spyOn(circle, 'ziwei');
  expect(composeSelf({ ...chart, hourKnown: false }, w, now, nobody).ziwei).toBeNull();
  expect(composeSelf({ ...chart, stars: null }, w, now, nobody).ziwei).toBeNull();
  for (const lang of ['en', 'ms', 'ta'])
    expect(composeSelf(chart, wordsFor(lang), now, nobody).ziwei).toBeNull();
  vi.spyOn(circle, 'person').mockReturnValueOnce(null);
  expect(composeSelf(chart, w, now, nobody).ziwei).toBeNull();
  expect(read).not.toHaveBeenCalled();
});

test.skipIf(!built)('a build without the optional function keeps the personal reading', async () => {
  const chart = await chartOf();
  const read = circle.ziwei!;
  try {
    delete circle.ziwei;
    const s = composeSelf(chart, w, now, nobody);
    expect(s.match).not.toBeNull();
    expect(s.ziwei).toBeNull();
  } finally {
    circle.ziwei = read;
  }
});

test.skipIf(!built)('the Zi Wei jump, heading, note and cards appear together', async () => {
  const chart = await chartOf();
  const saved = { ...nobody, person, look: null, fit: {}, cards: [], partners: [] };
  const show = vi.fn();
  const host = document.createElement('main');
  const root = createRoot(host);
  const render = () =>
    act(async () =>
      root.render(
        <LifeContext value={{ chart, w, now, saved, glow: '', show, update: vi.fn() }}>
          <SelfPage full={vi.fn()} />
        </LifeContext>,
      ),
    );
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  try {
    await render();
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('.jump button')];
    expect(buttons.slice(-2).map((b) => b.textContent)).toEqual(['星座', '紫微']);
    buttons.at(-1)!.click();
    expect(show).toHaveBeenCalledWith('me-zw');
    const head = host.querySelector('.grid:has(#me-sky) + h2.head#me-zw')!;
    expect(head.textContent).toBe('Test heading');
    const note = head.nextElementSibling!;
    expect(note.matches('p.small.soft')).toBe(true);
    expect(note.textContent).toBe('Test note');
    const cards = note.nextElementSibling!.querySelectorAll(':scope.grid > article');
    expect([...cards].map((card) => card.id)).toEqual(ids);
    for (const card of cards) {
      const topic = card.id.slice(6);
      expect(card.querySelector('.when')?.textContent).toBe(topic);
      expect(card.querySelector('h3')?.textContent).toBe('Title ' + topic);
      expect(card.querySelector('.lines')?.textContent).toBe('Text ' + topic);
      expect(card.querySelector('.mini')).not.toBeNull();
    }
    const read = vi.spyOn(circle, 'ziwei');
    for (const empty of [null, { head: '', note: '', cards: [] }]) {
      read.mockReturnValue(empty);
      await render();
      expect(host.querySelector('[id^="me-zw"]')).toBeNull();
      expect(host.querySelector('.jump')!.textContent).not.toContain('紫微');
    }
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
