import { expect, test } from 'vitest';
import { defaultLayout, effectiveLayout, layoutIds, layouts, migrateLayout, resolveView } from './layouts';

test('every registered layout has a fallback view and the default layout is available', () => {
  for (const id of layoutIds) expect(layouts[id].views.length).toBeGreaterThan(0);
  expect(layouts[defaultLayout].available).toBe(true);
});
test('unavailable or unknown layouts fall back to the default', () => {
  expect(effectiveLayout(undefined)).toBe('classic');
  expect(effectiveLayout('cultural')).toBe('cultural');
  expect(effectiveLayout('nope' as never)).toBe('classic');
  expect(effectiveLayout('comparison')).toBe('comparison');
  expect(effectiveLayout('heritage')).toBe('heritage');
});
test('heritage keeps the month for a week request and still allows year', () => {
  expect(resolveView('heritage', 'week')).toBe('month');
  expect(resolveView('heritage', 'year')).toBe('year');
  expect(resolveView('classic', 'week')).toBe('week');
});
test('comparison keeps week but not year; planner is month only', () => {
  expect(resolveView('comparison', 'week')).toBe('week');
  expect(resolveView('comparison', 'year')).toBe('month');
  expect(resolveView('planner', 'week')).toBe('month');
  expect(resolveView('compact', 'year')).toBe('year');
});
test('legacy presets migrate and garbage is rejected', () => {
  expect(migrateLayout('full')).toBe('classic');
  expect(migrateLayout('compact')).toBe('compact');
  expect(migrateLayout('focus')).toBe('focus');
  expect(migrateLayout('nope')).toBeUndefined();
  expect(migrateLayout(42)).toBeUndefined();
});
