import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { personOf } from './circle';
import { Life } from './Life';
import * as facts from './facts';
import { built, nodeEngine } from './nodeEngine.fixture';
import * as store from './store';
import { tellFacts, tellKey } from './tell';
import { w } from './people.fixture';

const now = new Date('2027-01-15T04:00:00Z');
const saved: store.Saved = {
  person: {
    name: 'Example',
    date: '1992-04-17',
    minute: 870,
    sex: 'male',
    city: 'MY-14',
    policy: 1,
    solar: true,
  },
  partners: [],
  cards: [],
  fit: {},
  look: null,
  job: 0,
  love: 1,
};
const open = { access: 'open', csrf: 'test', credit: true, voice: false, left: 8 };
let root: ReturnType<typeof createRoot>;
afterEach(async () => {
  await act(async () => root?.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function mount(data = saved, access: object = open, locale: 'zh-Hans' | 'en' = 'zh-Hans') {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  HTMLDialogElement.prototype.showModal = HTMLDialogElement.prototype.close = () => {};
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValueOnce(Response.json(access));
  vi.stubGlobal('fetch', fetch);
  const chart = await facts.buildChart(data.person, await nodeEngine(), new AbortController().signal);
  vi.spyOn(facts, 'buildChart').mockResolvedValue(chart);
  vi.spyOn(store, 'load').mockResolvedValue(data);
  const save = vi.spyOn(store, 'save').mockResolvedValue('me');
  const host = document.createElement('div');
  root = createRoot(host);
  await act(async () => root.render(<Life locale={locale} dark={false} close={vi.fn()} />));
  const card = () => host.querySelector('#tell')!;
  const button = () => card().querySelector('button')!;
  const click = (selector = '#tell button') =>
    act(async () => host.querySelector<HTMLElement>(selector)!.click());
  return { chart, host, fetch, save, card, button, click };
}

describe.skipIf(!built)('whole reading on the first page', () => {
  test('asks once, shows progress, saves paragraphs and hides stale text', async () => {
    const { chart, host, card, button, fetch, save, click } = await mount();
    expect(host.querySelector('.situation + #tell')).toBe(card());
    expect(card().textContent).toContain('让 AI 讲给你听');
    expect(card().textContent).toContain('出生日期和时间不会。');
    expect(card().textContent).toContain('用 AI 点数，大约 1 到 2 点');
    expect(button().textContent).toBe('讲给我听');
    let finish!: (response: Response) => void;
    fetch.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    await act(async () => {
      button().click();
      button().click();
    });
    expect(button().disabled).toBe(true);
    expect(card().textContent).toContain(w.ai.thinking);
    const expected = tellFacts(chart, saved, now, personOf(chart, w, now, saved))!;
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1]![0]).toBe('/api/calendar-ai/tell');
    expect(JSON.parse(String(fetch.mock.calls[1]![1]!.body))).toEqual({ facts: expected });
    const text = 'First paragraph.\n\nSecond paragraph.';
    await act(async () => finish(Response.json({ text, left: 6 })));
    expect(save).toHaveBeenCalledWith({ ...saved, told: { key: tellKey(expected), text } });
    expect([...card().querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'First paragraph.',
      'Second paragraph.',
    ]);
    expect(button()).toBeNull();
    expect(host.querySelector('aside')!.textContent).toContain(w.ai.left(6));
    await click('.situation');
    await click('.chips button:nth-child(2)');
    expect(card().textContent).not.toContain('First paragraph.');
    expect(button().disabled).toBe(false);
    await click('.chips button:first-child');
    expect(button()).toBeNull();
    await click('.chips + .chips button:first-child');
    expect(button().disabled).toBe(false);
    await click('.chips button:nth-child(3)');
    expect(card().textContent).toContain('这个还只写给上班、做生意、读书和退休的人。');
    await click('.chips button:nth-child(3)');
    expect(card().textContent).toContain('先选工作和感情，AI 才能讲。');
    expect(button()).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('errors allow retry and a changed payer refreshes the token once', async () => {
    const { fetch, click, card, button } = await mount();
    for (const error of ['NO_CREDIT', 'BUSY'] as const) {
      fetch.mockResolvedValueOnce(Response.json({ error }, { status: 429 }));
      await click();
      expect(card().textContent).toContain(w.ai.trouble[error]);
      expect(button().disabled).toBe(false);
    }
    for (const online of [false, true]) {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
      fetch.mockRejectedValueOnce(new Error());
      await click();
      expect(card().textContent).toContain(w.ai.closed[online ? 'unavailable' : 'offline']);
    }
    fetch
      .mockResolvedValueOnce(Response.json({}, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ ...open, csrf: 'new' }))
      .mockResolvedValueOnce(Response.json({ text: 'Success' }));
    await click();
    expect(fetch.mock.calls.slice(-3).map(([url]) => url)).toEqual([
      '/api/calendar-ai/tell',
      '/api/calendar-ai/state',
      '/api/calendar-ai/tell',
    ]);
    expect(fetch.mock.calls.at(-1)![1]!.headers).toMatchObject({ 'X-CSRF-Token': 'new' });
    expect(card().textContent).toContain('Success');
  });

  test('no credit disables sending', async () => {
    const { button, card } = await mount(saved, { ...open, credit: false, left: 0 });
    expect(button().disabled).toBe(true);
    expect(card().textContent).toContain(w.ai.trouble.NO_CREDIT);
  });

  test('on reopening, only a matching reading replaces the button', async () => {
    const chart = await facts.buildChart(saved.person, await nodeEngine(), new AbortController().signal);
    const key = tellKey(tellFacts(chart, saved, now, personOf(chart, w, now, saved))!);
    const { card, button, click, fetch } = await mount({ ...saved, told: { key, text: 'Saved reading' } });
    expect(card().textContent).toContain('Saved reading');
    expect(button()).toBeNull();
    vi.setSystemTime(new Date('2028-01-15T04:00:00Z'));
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(card().textContent).not.toContain('Saved reading');
    expect(button().disabled).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    fetch.mockResolvedValueOnce(Response.json({ text: 'x'.repeat(2001) }));
    await click();
    expect(button().disabled).toBe(false);
    expect(card().textContent).toContain(w.ai.closed.unavailable);
  });

  test.each(['unavailable', 'language', 'minor', 'time'])('hidden for %s', async (reason) => {
    const person = { ...saved.person };
    if (reason === 'time') person.minute = null;
    if (reason === 'minor') person.date = '2011-04-17';
    const { host, card } = await mount(
      { ...saved, person },
      reason === 'unavailable' ? { access: 'unavailable' } : open,
      reason === 'language' ? 'en' : 'zh-Hans',
    );
    expect(host.querySelector('.who')).not.toBeNull();
    expect(card()).toBeNull();
  });

  test.each(['person', 'tab'])(
    'a reading that was asked for is kept while another %s is open, and asked for once',
    async (change) => {
      const other = { id: 'other', kind: 3, birth: { ...saved.person, name: 'Other' }, job: 0, love: 1 };
      const { fetch, card, button, click, save } = await mount({ ...saved, partners: [other] });
      const away = async () => {
        if (change === 'tab') return click('.tabs button:nth-child(2)');
        await click('.who');
        await click('.persons button:nth-child(2)');
      };
      const back = async () => {
        if (change === 'tab') return click('.tabs button:first-child');
        await click('.who');
        await click('.persons button:first-child');
      };
      let finish!: (response: Response) => void;
      fetch.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
      await click();
      await away();
      if (change === 'person') expect(button().disabled).toBe(false);
      await back();
      expect(button().disabled).toBe(true);
      await away();
      await act(async () => finish(Response.json({ text: 'Paid once' })));
      expect(save).not.toHaveBeenCalled();
      await back();
      expect(card().textContent).toContain('Paid once');
      expect(button()).toBeNull();
      expect(fetch.mock.calls.filter(([url]) => String(url).endsWith('/tell'))).toHaveLength(1);
      expect(save).toHaveBeenCalledTimes(1);
    },
  );
});
