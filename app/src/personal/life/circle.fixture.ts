// The personal reading is not part of this repository. In tests its place is held by words that no check looks for.
const said = () => ({ title: '私', text: '私。', why: '私。' });
const parts = {
  core: { ...said(), scene: true, work: true },
  pair: said(),
  single: said(),
  money: said(),
  match: said(),
};
const ids = { core: 'c', pair: 'p', single: 's', money: 'm', match: 'k' };
export const circle = {
  sky: { person: () => null, say: () => ({}) },
  person: ({ age, pillars }: { age: number; pillars: unknown[] }) =>
    age < 18 || pillars.length < 4 ? null : { link: 'none', at: null, ...parts, ids },
};
