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

test.skipIf(!built)('on the 18th birthday Zi Wei and the house follow the star signs', async () => {
  const chart = await chartOf();
  const read = vi.spyOn(circle, 'ziwei');
  const house = vi.spyOn(circle, 'house');
  // Even a provider that returns a personal reading early must not receive a minor's stars.
  vi.spyOn(circle, 'person').mockReturnValueOnce(personOf(chart, w, now));
  expect(composeSelf(chart, w, new Date(2026, 3, 16), nobody).ziwei).toBeNull();
  expect(read).not.toHaveBeenCalled();
  expect(house).not.toHaveBeenCalled();
  const s = composeSelf(chart, w, new Date(2026, 3, 17), nobody);
  expect(read).toHaveBeenCalledWith({
    sex: person.sex,
    age: 18,
    stars: chart.stars,
    ids: expect.objectContaining({ core: 'c' }),
    family: null,
  });
  expect(house).toHaveBeenCalledWith({ sex: 'male', age: 18, sides: [3, 6, 1, 0, 2, 7, 4, 5] });
  expect(s.all.slice(-6).map((p) => p.id)).toEqual(['me-sky', ...ids, 'me-house']);
  expect(s.all.slice(-5, -1)).toEqual(s.ziwei?.parts);
  const part = s.all.at(-1)!;
  expect(part.why).toBe('Reason');
  expect(part.text).toHaveLength(25);
  for (let i = 0; i < 8; i++)
    for (const [j, place] of ['Bed', 'Kitchen', 'Door'].entries()) {
      const line = part.text[1 + i * 3 + j]!;
      expect(line).toContain(`Side ${i} · ${place}`);
      expect(line).toContain(`Test ${i}.${j}`);
    }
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
  const house = circle.house!;
  try {
    delete circle.ziwei;
    delete circle.house;
    const s = composeSelf(chart, w, now, nobody);
    expect(s.match).not.toBeNull();
    expect(s.ziwei).toBeNull();
    expect(s.house).toBeNull();
    expect(s.all.map((p) => p.id)).not.toContain('me-house');
    expect(s.luck.why).toContain('方向');
    expect(s.luck.rows.map((r) => r.name)).toEqual(
      readSelf(chart).helpElements.map((e) => w.luckRow(w.elements[e]!, w.luck[e]![0], w.luck[e]![1])),
    );
  } finally {
    circle.ziwei = read;
    circle.house = house;
  }
});

test.skipIf(!built)('an adult needs a Chinese personal reading but no birth hour for the house', async () => {
  const chart = await chartOf();
  const read = vi.spyOn(circle, 'house');
  for (const lang of ['en', 'ms', 'ta'])
    expect(composeSelf(chart, wordsFor(lang), now, nobody).house).toBeNull();
  const unknown = await buildChart(
    { ...person, minute: null },
    await nodeEngine(),
    new AbortController().signal,
  );
  expect(composeSelf(unknown, w, now, nobody).house).toBeNull();
  expect(read).not.toHaveBeenCalled();
  vi.spyOn(circle, 'person').mockReturnValueOnce(personOf(chart, w, now));
  const s = composeSelf({ ...unknown }, w, now, nobody);
  expect(s.house).not.toBeNull();
  expect(s.luck.why).not.toContain('方向');
  expect(s.luck.rows.map((r) => r.name)).toEqual(
    readSelf(unknown).helpElements.map((e) => `${w.elements[e]}：${w.luck[e]![0]}`),
  );
  read.mockReturnValue(null);
  const absent = composeSelf(chart, w, now, nobody);
  expect(absent.house).toBeNull();
  expect(absent.luck.why).toContain('方向');
});

test.skipIf(!built)('Zi Wei and the interactive house follow the star signs', async () => {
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
    expect(buttons.slice(-3).map((b) => b.textContent)).toEqual(['星座', '紫微', '方位']);
    buttons.at(-1)!.click();
    expect(show).toHaveBeenCalledWith('me-house');
    const house = host.querySelector('#me-zw + p + .grid + #me-house')!;
    expect(house.querySelector('.mini')).toBeNull();
    const sides = [...house.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')];
    expect(sides.map((b) => b.querySelector('b')?.textContent)).toEqual(
      [7, 0, 1, 6, 2, 5, 4, 3].map((i) => 'Side ' + i),
    );
    const chosen = () => sides.filter((b) => b.getAttribute('aria-pressed') === 'true');
    const verdict = house.querySelector('[aria-live="polite"]')!;
    expect(chosen()).toEqual([sides[7]]);
    expect(verdict.textContent).toContain('Kitchen ✗ Test 3.1');
    await act(async () => sides[0]!.click());
    expect(chosen()).toEqual([sides[0]]);
    expect(verdict.textContent).toContain('Bed ✗ Test 7.0');
    expect(verdict.textContent).toContain('Kitchen ✓ Test 7.1');
    expect(verdict.textContent).toContain('Door ✗ Test 7.2');
    await act(async () => house.querySelector<HTMLButtonElement>('.acts button')!.click());
    expect(house.querySelector('.why')?.textContent).toBe('Reason');
    buttons.at(-2)!.click();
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
