// Single source of truth for calendar layouts, heritage styles and layout/view compatibility.
// Pure data and functions: no UI, storage or calendar logic lives here.
export type View = 'month' | 'week' | 'year';

export const layoutIds = ['classic', 'focus', 'compact', 'comparison', 'planner', 'cultural', 'heritage'] as const;
export type LayoutId = (typeof layoutIds)[number];
export const heritageStyleIds = ['classic-red', 'classic-blue', 'classic-yellow', 'kalendar-kuda'] as const;
export type HeritageStyleId = (typeof heritageStyleIds)[number];

export interface LayoutDefinition {
  icon: 'calendar' | 'layout' | 'menu' | 'holidays' | 'planner' | 'globe' | 'sky';
  /** Views the layout can present; the first entry is the deterministic fallback. */
  views: readonly View[];
  /** False until the layout is implemented. Unavailable layouts are listed but never activated. */
  available: boolean;
}
export const layouts: Record<LayoutId, LayoutDefinition> = {
  classic: { icon: 'layout', views: ['month', 'week', 'year'], available: true },
  focus: { icon: 'calendar', views: ['month', 'week', 'year'], available: true },
  compact: { icon: 'menu', views: ['month', 'week', 'year'], available: false },
  comparison: { icon: 'globe', views: ['month'], available: false },
  planner: { icon: 'planner', views: ['month'], available: false },
  cultural: { icon: 'sky', views: ['month'], available: false },
  heritage: { icon: 'holidays', views: ['month', 'year'], available: true },
};
export const defaultLayout: LayoutId = 'classic';
export const defaultHeritageStyle: HeritageStyleId = 'classic-red';

const isLayout = (value: unknown): value is LayoutId => layoutIds.includes(value as LayoutId);
export const isHeritageStyle = (value: unknown): value is HeritageStyleId =>
  heritageStyleIds.includes(value as HeritageStyleId);

/** Maps a stored value, including the earlier full/compact/focus presets, to a known layout. */
export function migrateLayout(value: unknown): LayoutId | undefined {
  if (value === 'full' || value === 'compact') return 'classic';
  return isLayout(value) ? value : undefined;
}
/** A stored layout that is unknown or not yet implemented falls back to the default. */
export function effectiveLayout(value: LayoutId | undefined): LayoutId {
  return value && layouts[value].available ? value : defaultLayout;
}
/** The requested view is kept by the caller; this returns what the layout can actually show. */
export function resolveView(layout: LayoutId, requested: View): View {
  const { views } = layouts[layout];
  return views.includes(requested) ? requested : (views[0] ?? 'month');
}
