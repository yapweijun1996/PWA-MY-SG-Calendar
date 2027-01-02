// Placeholders for private readings.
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
  sky: { person: () => ({ ...said(), id: 'me-sky', text: [], rows: [] }), say: () => ({}) },
  house: ({ sides }: { sides: number[] }) => ({
    area: 'Area',
    title: 'Test house',
    text: 'Test map',
    centre: 'Centre',
    why: 'Reason⟦hidden⟧',
    sides: sides.map((relation, i) => ({
      name: 'Side ' + i,
      good: relation < 4,
      mark: '#' + relation,
      lines: ['Bed', 'Kitchen', 'Door'].map((place, j) => ({
        place,
        good: relation < 4 !== (j === 1),
        text: `Test ${i}.${j}`,
      })),
    })),
  }),
  ziwei: () => ({
    head: 'Test heading',
    note: 'Test note',
    cards: (['self', 'home', 'travel', 'friends'] as const).map((topic) => ({
      topic,
      area: topic,
      title: `Title ${topic}`,
      text: `Text ${topic}`,
      why: `Reason ${topic}`,
    })),
  }),
  person: ({ age, pillars }: { age: number; pillars: unknown[] }) =>
    age < 18 || pillars.length < 4 ? null : { link: 'none', at: null, ...parts, ids },
};
