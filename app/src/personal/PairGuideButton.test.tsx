// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { PairGuideButton } from './PairGuideButton';
import { mountGuideArt } from './pairGuideArt';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

test.each(['zh-Hans', 'en', 'ms', 'ta'] as const)(
  'a named operable %s control is independent of canvas support',
  (locale) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('CanvasRenderingContext2D', class {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const onClick = vi.fn();
    function render(board: boolean, active: boolean) {
      act(() => root.render(<PairGuideButton {...{ locale, board, active, onClick }} />));
      const button = host.querySelector<HTMLButtonElement>('button.pair-guide-button')!;
      expect(button.type).toBe('button');
      expect(button.dataset.active).toBe(String(active));
      expect(button.dataset.board).toBe(String(board));
      const label = button.getAttribute('aria-label')!;
      expect(label).toContain(button.textContent);
      expect(button.querySelector('.pg-art')?.getAttribute('aria-hidden')).toBe('true');
      expect(button.querySelector('.pg-orbits')).not.toBeNull();
      expect(button.querySelector('canvas')?.hasAttribute('data-painted')).toBe(false);
      button.click();
      return label;
    }
    const begin = render(false, false);
    const back = render(true, true);
    expect(begin).not.toBe(back);
    if (locale === 'zh-Hans') {
      expect(begin).toBe('分步讲解');
      expect(back).toBe('回到讲解控制区');
    }
    expect(onClick).toHaveBeenCalledTimes(2);
    act(() => root.unmount());
  },
);

test('intro stops, visible interaction can resume, reduced motion and cleanup stop frames', async () => {
  const chart = document.createElement('dialog');
  chart.className = 'pc';
  const trigger = document.createElement('button');
  const canvas = document.createElement('canvas');
  trigger.append(canvas);
  chart.append(trigger);
  document.body.append(chart);
  vi.stubGlobal('CanvasRenderingContext2D', class {});
  vi.spyOn(canvas, 'clientWidth', 'get').mockReturnValue(110);
  vi.spyOn(canvas, 'clientHeight', 'get').mockReturnValue(90);
  const dots: number[][] = [];
  const inks = new Set<string>();
  const context = {
    canvas,
    clearRect: vi.fn(() => {
      dots.length = 0;
      inks.clear();
    }),
    setTransform: vi.fn(),
    beginPath: () => {},
    arc: (x: number, y: number, r: number) => dots.push([x, y, r]),
    fill: () => inks.add(context.fillStyle),
    fillStyle: '',
  };
  vi.spyOn(canvas, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
  const palette = ['--pc-ink', '--secondary', '--pc-paper', '--pc-ivory'];
  for (const name of palette) trigger.style.setProperty(name, name.slice(2));
  let now = 0,
    id = 0;
  const pending = new Map<number, FrameRequestCallback>();
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    pending.set(++id, fn);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => pending.delete(key));
  const advance = (ms: number) => {
    now += ms;
    const list = [...pending.values()];
    pending.clear();
    for (const fn of list) fn(now);
  };
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', () => media);
  let visible: (value: boolean) => void;
  const disconnected = vi.fn();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (rows: { isIntersecting: boolean }[]) => void) {
        visible = (isIntersecting) => cb([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnected;
    },
  );
  const dispose = mountGuideArt(trigger)!;
  expect(pending.size).toBe(0);
  visible!(true);
  expect(canvas.dataset.painted).toBe('');
  expect(dots.length).toBeGreaterThan(350);
  expect(inks.has('pc-paper')).toBe(true);
  const first = dots[0];
  advance(100);
  expect(dots[0]).not.toEqual(first);
  advance(4000);
  expect(pending.size).toBe(0);
  trigger.dispatchEvent(new Event('pointerenter'));
  expect(pending.size).toBe(1);
  trigger.dispatchEvent(new Event('pointerleave'));
  expect(pending.size).toBe(0);
  trigger.dataset.board = 'true';
  trigger.dataset.active = 'true';
  await Promise.resolve();
  expect(inks).toContain('pc-ink');
  expect(inks).toContain('secondary');
  expect(dots.every(([x, y, r]) => Number.isFinite(x) && Number.isFinite(y) && r! > 0)).toBe(true);
  expect(pending.size).toBe(1);
  visible!(false);
  expect(pending.size).toBe(0);
  visible!(true);
  expect(pending.size).toBe(1);
  canvas.dispatchEvent(new Event('contextlost'));
  expect(pending.size).toBe(0);
  expect(canvas.hasAttribute('data-painted')).toBe(false);
  canvas.dispatchEvent(new Event('contextrestored'));
  expect(pending.size).toBe(1);
  expect(canvas.hasAttribute('data-painted')).toBe(true);
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(pending.size).toBe(0);
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(pending.size).toBe(1);
  media.matches = true;
  media.dispatchEvent(new Event('change'));
  expect(pending.size).toBe(0);
  trigger.style.setProperty('--pc-ink', 'updated');
  chart.dataset.palette = 'iris';
  await Promise.resolve();
  expect(inks.has('updated')).toBe(true);
  expect(pending.size).toBe(0);
  media.matches = false;
  media.dispatchEvent(new Event('change'));
  expect(pending.size).toBe(1);
  dispose();
  expect(disconnected).toHaveBeenCalledOnce();
  const calls = context.clearRect.mock.calls.length;
  media.dispatchEvent(new Event('change'));
  document.dispatchEvent(new Event('visibilitychange'));
  window.dispatchEvent(new Event('resize'));
  expect(context.clearRect.mock.calls.length).toBe(calls);
  expect(pending.size).toBe(0);
});
