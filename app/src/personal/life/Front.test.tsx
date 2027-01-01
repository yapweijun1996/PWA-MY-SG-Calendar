import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { LifeContext } from './bits';
import { composeFront } from './direct';
import { direct } from './direct.zh';
import { Front } from './Front';
import { built, nodeEngine } from './nodeEngine.fixture';
import { buildChart } from './facts';
import { focus, nobody, now, w } from './people.fixture';
import * as speech from './speech';
import type { Saved } from './store';
import { readBirth } from './tools';

test.skipIf(!built)(
  'one answer, one copy of each area and visible speech targets after changing year',
  async () => {
    const person = readBirth(
      { date: '1992-04-17', time: '14:30', sex: 'male', place: 'MY-14' },
      'birth',
      now,
    );
    const chart = await buildChart(person, await nodeEngine(), new AbortController().signal);
    const host = document.body.appendChild(document.createElement('main'));
    const root = createRoot(host);
    const show = vi.fn();
    const speak = vi.spyOn(speech, 'speak').mockResolvedValue({ stop: vi.fn() });
    const months = vi.fn();
    const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
    function Page() {
      const [saved, save] = useState<Saved>({
        ...nobody,
        person,
        look: null,
        fit: {},
        cards: [],
        partners: [],
      });
      const [year, setYear] = useState(focus);
      return (
        <LifeContext
          value={{ chart, w, now, saved, glow: '', show, update: (patch) => save({ ...saved, ...patch }) }}
        >
          <Front d={direct} focus={focus} year={year} setYear={setYear} months={months} deeper={vi.fn()} />
        </LifeContext>
      );
    }
    const press = async (selector: string) => {
      const node = find(selector);
      node.focus();
      await act(async () => node.click());
      expect(document.activeElement).toBe(node);
    };
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    try {
      await act(async () => root.render(<Page />));
      expect(find('.situation').textContent).toContain('还没选');
      // The work of a year stays out of the answer about changing jobs until the reader picks that year.
      const job = [...host.querySelectorAll<HTMLElement>('.topics button')].find(
        (b) => b.textContent === '工作',
      )!;
      await act(async () => job.click());
      expect(find('.first').id).toBe('q-job');
      expect(host.querySelectorAll('.chosen-year p')).toHaveLength(1);
      await press('.first .ten button:first-child');
      expect(host.querySelectorAll('.chosen-year p')).toHaveLength(2);
      const work = find('.chosen-year p:last-child').textContent!;
      expect(host.textContent!.split(work)).toHaveLength(2);
      await press('.situation');
      await press('.chips button:nth-child(2)');
      await press('.topics button:last-child');
      await press('.chips + .chips button:first-child');
      expect(find('.situation').textContent).toContain('创业，单身');
      expect(find('.topics [aria-pressed=true]').textContent).toBe('钱');
      const f = composeFront(chart, w, direct, now, focus, { job: 1, love: 0 });
      const money = f.year.areas[1]!;
      expect(find('.first .big').textContent).toBe(f.asks[0]!.a);
      expect(host.textContent!.split(money.text)).toHaveLength(2);
      await press('.first .ten button:nth-child(2)');
      const preview = find('.chosen-year p:last-child').textContent!;
      await press('.listen button');
      const [lines, , onLine] = speak.mock.calls[0]!;
      expect(lines[0]).toContain(preview);
      expect(lines.join('').split(preview)).toHaveLength(2);
      lines.forEach((_, i) => onLine(i));
      const ids = show.mock.calls.map(([id]) => id);
      expect(ids).toEqual([
        'q-rich',
        'now',
        'focus',
        'year',
        'turn',
        'ten',
        ...f.asks.slice(3).map((a) => 'q-' + a.id),
      ]);
      for (const id of ids) expect(find('#' + id).closest('details:not([open])')).toBeNull();
      await press('.chosen-year button');
      expect(show).toHaveBeenLastCalledWith('year');
      expect(find('#year details').hasAttribute('open')).toBe(true);
      expect(host.querySelectorAll('#year .areas > div')).toHaveLength(3);
      expect(find('#year .areas').textContent).toContain(preview);
      expect(host.textContent!.split(preview)).toHaveLength(2);
      expect(find('.chosen-year button').textContent).toBe('已在下面打开，去看');
      await press('#year .acts button:last-child');
      expect(months).toHaveBeenCalledWith(focus + 1);
      await press('.topics button:last-child');
      await press('.first .ten button:first-child');
      expect(find('.first .big').textContent).toBe('2027年：桃花很旺');
      expect(host.textContent!.split('桃花很旺')).toHaveLength(2);
      await press('.chips button:last-child');
      await press('.topics button:last-child');
      expect(find('.topics [aria-pressed=true]').textContent).toBe('贵人');
      expect(find('.first .ten')).toBeNull();
    } finally {
      await act(async () => root.unmount());
      host.remove();
      speak.mockRestore();
      vi.unstubAllGlobals();
    }
  },
);
