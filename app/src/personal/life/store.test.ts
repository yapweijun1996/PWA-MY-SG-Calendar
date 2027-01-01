import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import { usualPolicy, type Birth } from './facts';
import { clearAll, load, patchView, save, viewOf, type Saved } from './store';

const birth = (name: string, date: string): Birth => ({
  name,
  sex: 'female',
  city: 'SG',
  date,
  minute: 560,
  solar: true,
  policy: usualPolicy,
});
/** Exactly what version 1.370.3 wrote. */
const old = {
  person: birth('Owner', '1992-04-17'),
  partners: [
    { id: 'x', kind: 0, birth: birth('Partner', '1994-08-12') },
    { id: 'y', kind: 1, birth: birth('Child', '2019-03-02') },
  ],
  look: 'night',
  job: 1,
  love: 1,
  fit: { 'me-work': 0, 'x/pair-core': 1 },
  cards: [{ tool: 'years', years: [2027, 2028] }],
};
beforeEach(() => clearAll());

test('a record of the version before several readings opens with everything in it', async () => {
  await save(old as Saved);
  const data = (await load())!;
  expect(data).toMatchObject(old);
  expect(viewOf(data, '')).toBe(data);
  expect(viewOf(data, 'gone')).toBe(data);
});

test('another person has their own answers and cards, and the owner keeps theirs', async () => {
  const data = old as Saved;
  const view = viewOf(data, 'y');
  expect(view).toMatchObject({ person: { name: 'Child' }, look: 'night', job: null, fit: {}, cards: [] });
  // To a child the owner is a parent.
  expect(view.partners).toEqual([{ id: 'owner', kind: 2, birth: data.person }]);

  const cards: Saved['cards'] = [{ tool: 'shares' }];
  const next = patchView(data, 'y', { ...view, person: birth('Child', '2019-03-03'), cards, look: 'clean' });
  await save(next);
  const back = (await load())!;
  expect(back).toMatchObject({
    ...old,
    look: 'clean',
    partners: [old.partners[0]!, { id: 'y', kind: 1, cards }],
  });
  expect(viewOf(back, 'y').person.date).toBe('2019-03-03');
  expect(back.partners).toHaveLength(2);
});

test('a damaged person is left out, and the others stay', async () => {
  const wrong = { id: 'z', kind: 9, birth: birth('Wrong', '1990-01-01') };
  await save({
    ...old,
    partners: [wrong, { ...old.partners[0], job: 99, cards: ['?'] }],
  } as unknown as Saved);
  expect((await load())!.partners).toMatchObject([{ id: 'x', job: null, cards: [] }]);
});

test('specific school and family relationships survive reopening and reversing a view', async () => {
  const partners = [6, 7, 8].map((kind) => ({ ...old.partners[0]!, id: String(kind), kind }));
  await save({ ...old, partners } as Saved);
  const data = (await load())!;
  expect(data.partners).toMatchObject(partners);
  expect(partners.map(({ id }) => viewOf(data, id).partners[0]!.kind)).toEqual([6, 7, 5]);
});

test('whole readings survive reopening separately for the owner and another person', async () => {
  const owner = { key: 'same', text: 'Owner reading' };
  const other = { key: 'same', text: 'x'.repeat(2000) };
  await save(patchView({ ...(old as Saved), told: owner }, 'x', { told: other }));
  const data = (await load())!;
  expect(data.told).toEqual(owner);
  expect(viewOf(data, 'x').told).toEqual(other);
  expect(viewOf(data, 'y').told).toBeNull();
});

test.each([
  { key: 1, text: 'words' },
  { key: 'a', text: 1 },
  { key: 'b', text: 'x'.repeat(2001) },
  { key: 'c', text: ' ' },
])('a damaged reading is ignored without losing the record (%#)', async (told) => {
  await save({ ...old, told } as unknown as Saved);
  expect(await load()).toMatchObject({ ...old, told: null });
});
