import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { BaziLearn } from './BaziLearn';
import {
  relationIds,
  stageIds,
  stateIds,
  termIds,
  themeIds,
  topicIds,
  type BaziLearnProps,
  type Card,
  type Evidence,
  type LearnChart,
  type LearnContent,
  type Person,
  type Text,
  type ThemeId,
  type TopicId,
} from './contract';

function keyed<K extends string, V>(keys: readonly K[], make: (key: K) => V): Record<K, V> {
  return Object.fromEntries(keys.map((key) => [key, make(key)])) as Record<K, V>;
}

const words = (en: string): Text => ({ en, 'zh-Hans': `中文 ${en}`, ms: `BM ${en}` });
const card = (id: string): Card => ({
  id,
  text: words(`Sample ${id}`),
  source: 'fixture',
  certainty: 'project',
  review: 'pending',
});

const content: LearnContent = {
  sources: { fixture: { title: 'Fixture' } },
  pillars: ['Year', 'Month', 'Day', 'Hour'].map((name) => ({ name: words(name), meaning: card(name) })),
  elements: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'].map((name) => ({
    name: words(name),
    picture: card(name),
  })),
  dayMasters: Array.from({ length: 10 }, (_, i) => ({
    ...card(`master-${i}`),
    text: words(`Sample master ${i} 丙`),
  })),
  terms: keyed(termIds, (id) => ({ name: words(id), meaning: words(`Definition of ${id}`) })),
  topics: keyed(topicIds, (id) => ({
    name: words(id),
    question: words(`Question about ${id}?`),
    how: card(`how-${id}`),
  })),
  meanings: keyed(topicIds, (id) => keyed(stageIds, (stage) => card(`meaning-${id}-${stage}`))),
  states: keyed(themeIds, (id) => keyed(stateIds, (state) => card(`state-${id}-${state}`))),
  relations: keyed([...relationIds, 'none'], (id) => card(`relation-${id}`)),
  reflections: keyed(topicIds, (id) => keyed(stageIds, (stage) => card(`reflection-${id}-${stage}`))),
  quizzes: Array.from({ length: 5 }, (_, i) => ({
    question: words(`Quiz ${i + 1}?`),
    choices: [words('Option A'), words('Option B')],
    answer: 0,
    why: words('Quiz explanation'),
  })),
};

type Entry = [number, Evidence['part'], number, number];
const entries: Record<ThemeId, Entry[]> = {
  peers: [
    [0, 'stem', 2, 10],
    [1, 'branch', 3, 6],
    [2, 'branch', 3, 7],
    [3, 'stem', 3, 10],
  ],
  expression: [
    [1, 'branch', 5, 12],
    [2, 'branch', 5, 3],
  ],
  wealth: [[3, 'branch', 7, 10]],
  work: [[0, 'branch', 9, 10]],
  support: [
    [1, 'stem', 1, 10],
    [1, 'branch', 1, 2],
  ],
};
const evidence = (items: Entry[]) =>
  items.map(([pillar, part, stem, points]) => ({ pillar, part, stem, points }));
const chart: LearnChart = {
  pillars: [
    { stem: 2, branch: 0 },
    { stem: 1, branch: 7 },
    { stem: 2, branch: 6 },
    { stem: 3, branch: 9 },
  ],
  hourKnown: true,
  leading: 'peers',
  themes: themeIds.map((id, i) => {
    const share = [41.25, 18.75, 12.5, 12.5, 15][i]!;
    return {
      id,
      element: (i + 1) % 5,
      state: share > 25 ? 'high' : share < 13 ? 'low' : 'mid',
      borderline: id === 'wealth' || id === 'work',
      share: [share, share],
      evidence: evidence(entries[id]),
    };
  }),
  relations: [
    { a: 0, b: 1, kind: 'harm' },
    { a: 0, b: 2, kind: 'clash' },
    { a: 1, b: 2, kind: 'combine' },
  ],
};
const absent: LearnChart = {
  ...chart,
  pillars: [...chart.pillars.slice(0, 3), { stem: 4, branch: 0 }],
  themes: chart.themes.map((theme) => {
    switch (theme.id) {
      case 'wealth':
        return { ...theme, state: 'absent', borderline: false, share: [0, 0], evidence: [] };
      case 'peers':
        return {
          ...theme,
          state: 'high',
          share: [28.75, 28.75],
          evidence: evidence(entries.peers.slice(0, 3)),
        };
      case 'expression':
        return {
          ...theme,
          state: 'high',
          share: [31.25, 31.25],
          evidence: [...theme.evidence, ...evidence([[3, 'stem', 4, 10]])],
        };
      case 'work':
        return {
          ...theme,
          state: 'mid',
          borderline: true,
          share: [25, 25],
          evidence: [...theme.evidence, ...evidence([[3, 'branch', 9, 10]])],
        };
      default:
        return theme;
    }
  }),
  relations: [...chart.relations, { a: 1, b: 3, kind: 'harm' }, { a: 2, b: 3, kind: 'clash' }],
};
const unknown: LearnChart = {
  ...chart,
  pillars: [...chart.pillars.slice(0, 3), null],
  hourKnown: false,
  leading: null,
  themes: chart.themes.map((theme, i) => ({
    ...theme,
    state: theme.id === 'peers' ? 'high' : 'open',
    borderline: false,
    share: [
      [28.75, 41.25],
      [18.75, 38.75],
      [0, 12.5],
      [12.5, 26.25],
      [15, 28.75],
    ][i] as [number, number],
    evidence: theme.evidence.filter((item) => item.pillar !== 3),
  })),
};

const demos: readonly Person[] = [
  { id: 'ann', name: words('Ann'), stage: 'child', birth: words('Kuala Lumpur'), chart },
  { id: 'sam', name: words('Sam'), stage: 'adult', birth: words('Singapore'), chart: absent },
  { id: 'lee', name: words('Lee'), stage: 'elder', birth: words('Petaling Jaya'), chart: unknown },
];
let host: HTMLDialogElement;
let root: Root;
const onEnterOwn = vi.fn();
const onDeeper = vi.fn();

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('dialog'));
  host.className = 'pc';
  host.open = true;
  root = createRoot(host);
  onEnterOwn.mockClear();
  onDeeper.mockClear();
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function render(overrides: Partial<BaziLearnProps> = {}) {
  await act(async () =>
    root.render(
      <BaziLearn
        locale="en"
        content={content}
        demos={demos}
        own={null}
        onEnterOwn={onEnterOwn}
        onDeeper={onDeeper}
        {...overrides}
      />,
    ),
  );
}

function button(name: string, exact = true) {
  const match = [...host.querySelectorAll('button')].find((item) =>
    exact ? item.textContent?.trim() === name : item.textContent?.includes(name),
  );
  expect(match, `button ${name}`).toBeDefined();
  return match!;
}

async function click(name: string, exact = true) {
  const target = button(name, exact);
  expect(target.disabled, `button ${name} is enabled`).toBe(false);
  await act(async () => target.click());
}

function heading(name: string) {
  const node = host.querySelector('h2');
  expect(node?.textContent).toBe(name);
  expect(document.activeElement).toBe(node);
}

const feedback = () => host.querySelector('[role="status"]')?.textContent;

async function openQuestion(person: string, topic: TopicId) {
  await click(person, false);
  await click('Year', false);
  await click('Next');
  await click('Next');
  await click(`Question about ${topic}?`, false);
}

async function openPlaces() {
  await openQuestion('Ann', 'work');
  await click('Next');
  await click('Water', false);
  await click('Next');
}

test('a demo journey uses the chosen stage, identifies evidence, answers a quiz and marks the topic', async () => {
  await render();
  heading('Pick a person');
  await click('Ann', false);
  heading('Meet the four pillars');
  expect(button('Next').disabled).toBe(true);
  await click('Day', false);
  expect(host.querySelector('[data-card="Day"]')).not.toBeNull();
  expect(host.querySelector('.bl-draft')?.textContent).toBe('Teaching draft, not yet reviewed.');
  expect(host.querySelectorAll('.bl-draft')).toHaveLength(1);
  await click('stem');
  expect(host.textContent).toContain('Definition of stem');
  const character = host.querySelector('.bl-pillar [lang="zh-Hans"]');
  expect(character?.textContent).toBe('丙');
  expect(character?.nextElementSibling?.textContent).toBe('Bǐng');
  await click('Next');
  heading('Which character is “me”?');
  expect(host.querySelector('[data-card="master-2"] [lang="zh-Hans"]')?.textContent).toBe('丙');
  expect(host.querySelectorAll('.bl-draft')).toHaveLength(1);
  await click('Next');
  expect(button('Child').getAttribute('aria-pressed')).toBe('true');
  await click('Older adult');
  await click('Question about work?', false);
  await click('Next');
  heading('Which element should you look for?');
  expect(host.querySelector('[data-me="true"]')?.textContent).toContain('Fire');
  expect(host.querySelector('[data-target="true"]')).toBeNull();
  await click('Earth', false);
  expect(host.querySelector('[data-target="true"]')?.textContent).toContain('Water');
  expect(feedback()).toContain('The answer is now marked');
  await click('Water', false);
  await click('Next');
  await click('Year', false);
  expect(feedback()).toContain('match in this pillar');
  await click('Next');
  heading('How much of the chart is it?');
  expect(host.querySelector('.bl-scale [aria-current]')?.textContent).toContain('Small');
  expect(host.textContent).toContain('different weight');
  const count = host.querySelector('details')!;
  expect(count.open).toBe(false);
  await act(async () => count.querySelector('summary')!.click());
  expect(count.open).toBe(true);
  expect(count.textContent).toContain('10 points');
  expect(count.textContent).toContain('12.5%');
  await click('Next');
  expect(host.querySelector('[data-card="relation-clash"]')).not.toBeNull();
  await click('Next');
  heading('Take one thing with you');
  expect(host.querySelector('[data-card="meaning-work-elder"]')).not.toBeNull();
  expect(host.querySelector('[data-card="state-work-low"]')).not.toBeNull();
  expect(host.querySelector('[data-card="reflection-work-elder"]')).not.toBeNull();
  expect(host.textContent).toContain('癸');
  await click('Next');
  await click('Option B');
  expect(feedback()).toContain('The answer is “Option A”');
  await click('Option A');
  expect(feedback()).toContain('That’s right!');
  expect(host.textContent).not.toContain('Go deeper');
  await click('Try another question');
  heading('Pick a question to explore');
  expect(button('Question about work?', false).textContent).toContain('Done');
  expect(button('Older adult').getAttribute('aria-pressed')).toBe('true');
});

test('a wrong pillar gives feedback and show me finds the match without getting stuck', async () => {
  await render();
  await openPlaces();
  await click('Month', false);
  expect(feedback()).toContain('No match here');
  expect(button('Next').disabled).toBe(true);
  await click('Show me');
  expect(feedback()).toContain('All matches are marked.');
  expect(button('Year', false).getAttribute('aria-pressed')).toBe('true');
  await click('Next');
  heading('How much of the chart is it?');
  await click('Back');
  heading('Where does it show up?');
  expect(button('Year', false).getAttribute('aria-pressed')).toBe('true');
});

test('an absent theme goes straight to visibility and can continue to the takeaway', async () => {
  await render();
  await openQuestion('Sam', 'wealth');
  await click('Next');
  await click('Metal', false);
  await click('Next');
  heading('How much of the chart is it?');
  expect(host.textContent).toContain('There are no matching characters to tap.');
  expect(host.querySelector('[data-card="state-wealth-absent"]')).not.toBeNull();
  await click('Next');
  heading('Take one thing with you');
});

test('an unknown hour is an open pillar and the disclosure lists only known evidence with a share range', async () => {
  await render();
  await click('Lee', false);
  await click('Hour', false);
  expect(host.textContent).toContain('You can still explore the other three.');
  await click('Next');
  await click('Next');
  await click('Question about work?', false);
  await click('Next');
  await click('Water', false);
  await click('Next');
  await click('Hour', false);
  expect(feedback()).toContain('This pillar is still open.');
  await click('Show me');
  await click('Next');
  expect(host.textContent).toContain('The birth time is unknown.');
  expect(host.querySelector('[data-card="state-work-open"]')).not.toBeNull();
  const count = host.querySelector('details')!;
  expect(count.textContent).toContain('12.5%–26.3%');
  expect(count.querySelectorAll('li')).toHaveLength(1);
  expect(count.querySelector('li')?.textContent).toContain('Year');
});

test('relationship starts with the day branch and shows combine, clash and the other link of the combined pillar', async () => {
  await render();
  await openQuestion('Ann', 'relationship');
  await click('Next');
  heading('Which pillars are linked?');
  expect(host.textContent).toContain('Start with the day branch');
  expect(host.querySelector('[data-card="relation-combine"]')).not.toBeNull();
  expect(host.querySelector('[data-card="relation-clash"]')).not.toBeNull();
  expect(host.querySelector('[data-card="relation-harm"]')).not.toBeNull();
  expect(host.querySelector('details')).toBeNull();
  await click('Next');
  expect(host.querySelector('[data-card="meaning-relationship-child"]')).not.toBeNull();
});

test('relationship uses the none card when no relation involves the day branch', async () => {
  await render({ demos: [{ ...demos[0]!, chart: { ...chart, relations: [{ a: 0, b: 1, kind: 'harm' }] } }] });
  await openQuestion('Ann', 'relationship');
  await click('Next');
  expect(host.querySelector('[data-card="relation-none"]')).not.toBeNull();
  expect(host.querySelector('[data-card="relation-harm"]')).toBeNull();
});

test('language switching preserves the current place, selections and focus on the switch', async () => {
  await render();
  await openPlaces();
  await click('Year', false);
  const bm = button('BM');
  await act(async () => bm.focus());
  await click('BM');
  expect(host.querySelector('section')?.lang).toBe('ms');
  expect(host.querySelector('h2')?.textContent).toBe('Di tiang mana ia muncul?');
  expect(button('BM Year', false).getAttribute('aria-pressed')).toBe('true');
  expect(document.activeElement).toBe(bm);
  await click('Seterusnya');
  heading('Berapa besar bahagiannya?');
});

test('Tamil opens the lesson in English', async () => {
  await render({ locale: 'ta' });
  expect(host.querySelector('section')?.lang).toBe('en');
  expect(button('English').getAttribute('aria-pressed')).toBe('true');
  heading('Pick a person');
});

test('own chart arrival opens step two and the stage is left for the reader to choose', async () => {
  await render();
  await click('Use my own birth date');
  expect(onEnterOwn).toHaveBeenCalledOnce();
  const own = { id: 'own', name: words('My chart'), birth: words('My birth date'), chart: unknown };
  await render({ own });
  heading('Meet the four pillars');
  await click('Hour', false);
  expect(host.textContent).toContain('leave this pillar open');
  await click('Next');
  await click('Next');
  await click('Question about relationship?', false);
  expect(button('Next').disabled).toBe(true);
  await click('Adult');
  await click('Next');
  await click('Next');
  await click('Next');
  await click('Option A');
  await click('Try another person');
  heading('Pick a person');
  await render({ own });
  heading('Pick a person');
});

test('the lesson journey keeps selections out of browser storage', async () => {
  const writes = ['setItem', 'removeItem', 'clear'] as const;
  const spies = writes.map((name) => vi.spyOn(Storage.prototype, name));
  const cookie = vi.spyOn(Document.prototype, 'cookie', 'set');
  const indexedDB = { open: vi.fn(), deleteDatabase: vi.fn() };
  vi.stubGlobal('indexedDB', indexedDB);
  await render();
  await openPlaces();
  await click('Show me');
  for (let step = 0; step < 4; step++) await click('Next');
  await click('Option A');
  await click('Try another person');
  for (const spy of [...spies, cookie, indexedDB.open, indexedDB.deleteDatabase]) {
    expect(spy).not.toHaveBeenCalled();
  }
});
