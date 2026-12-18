import { expect, test } from 'vitest';
import { isWeekend, weekendStart } from './regions';

test('Kedah, Kelantan and Terengganu rest on Friday and Saturday; others on Saturday and Sunday', () => {
  for (const id of ['MY-02', 'MY-03', 'MY-11']) {
    expect(weekendStart(id)).toBe(5);
    expect([5, 6].every((d) => isWeekend(d, id))).toBe(true);
    expect(isWeekend(0, id)).toBe(false);
  }
  for (const id of ['SG', 'MY-01', 'MY-10', 'MY-14']) {
    expect(weekendStart(id)).toBe(6);
    expect([6, 0].every((d) => isWeekend(d, id))).toBe(true);
    expect(isWeekend(5, id)).toBe(false);
  }
});
