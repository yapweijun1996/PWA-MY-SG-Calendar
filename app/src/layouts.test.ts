import { expect, test } from 'vitest';
import { defaultLayout, effectiveLayout, layoutIds, layouts, migrateLayout, resolveView } from './layouts';

test('every registered layout has a fallback view and the default layout is available', () => {
  for (const id of layoutIds) expect(layouts[id].views.length).toBeGreaterThan(0);
  expect(layouts[defaultLayout].available).toBe(true);
});
test('unavailable or unknown layouts fall back to the default', () => {
  expect(effectiveLayout(undefined)).toBe('classic');
  expect(effectiveLayout('comparison')).toBe('classic');
  expect(effectiveLayout('heritage')).toBe('heritage');
});
test('heritage keeps the month for a week request and still allows year', () => {
  expect(resolveView('heritage', 'week')).toBe('month');
  expect(resolveView('heritage', 'year')).toBe('year');
  expect(resolveView('classic', 'week')).toBe('week');
});
test('legacy presets migrate and garbage is rejected', () => {
  expect(migrateLayout('full')).toBe('classic');
  expect(migrateLayout('compact')).toBe('classic');
  expect(migrateLayout('focus')).toBe('focus');
  expect(migrateLayout('nope')).toBeUndefined();
  expect(migrateLayout(42)).toBeUndefined();
});
