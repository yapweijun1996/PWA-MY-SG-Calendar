import type { Locale } from './data/repository';
import { Icon } from './Icons';
import {
  heritageStyleIds,
  layoutIds,
  layouts,
  type HeritageStyleId,
  type LayoutId,
} from './layouts';
import { words } from './messages/workspace';

type Words = ReturnType<typeof words>;
const layoutText = {
  classic: ['layoutClassic', 'layoutClassicDesc'],
  focus: ['layoutFocus', 'layoutFocusDesc'],
  compact: ['layoutCompact', 'layoutCompactDesc'],
  comparison: ['layoutComparison', 'layoutComparisonDesc'],
  planner: ['layoutPlanner', 'layoutPlannerDesc'],
  cultural: ['layoutCultural', 'layoutCulturalDesc'],
  heritage: ['layoutHeritage', 'layoutHeritageDesc'],
} as const satisfies Record<LayoutId, readonly [keyof Words, keyof Words]>;
const styleText = {
  'classic-red': 'styleClassicRed',
  'classic-blue': 'styleClassicBlue',
  'classic-yellow': 'styleClassicYellow',
  'kalendar-kuda': 'styleKalendarKuda',
} as const satisfies Record<HeritageStyleId, keyof Words>;

interface Props {
  locale: Locale;
  layout: LayoutId;
  heritageStyle: HeritageStyleId;
  onLayout: (id: LayoutId) => void;
  onStyle: (id: HeritageStyleId) => void;
}
export function LayoutSwitcher({ locale, layout, heritageStyle, onLayout, onStyle }: Props) {
  const w = words(locale);
  return (
    <>
      <div className="layout-list" role="radiogroup" aria-label={w.layout}>
        {layoutIds.map((id) => {
          const { icon, available } = layouts[id];
          const [name, description] = layoutText[id];
          return (
            <button
              key={id}
              role="radio"
              aria-checked={layout === id}
              disabled={!available}
              className="layout-option"
              onClick={() => onLayout(id)}
            >
              <Icon name={icon} />
              <span>
                <strong>{w[name]}</strong>
                <small>{available ? w[description] : w.layoutSoon}</small>
              </span>
              {layout === id && <Icon name="check" />}
            </button>
          );
        })}
      </div>
      {layout === 'heritage' && (
        <div className="layout-list" role="radiogroup" aria-label={w.heritageStyle}>
          <h3>{w.heritageStyle}</h3>
          {heritageStyleIds.map((id) => (
            <button
              key={id}
              role="radio"
              aria-checked={heritageStyle === id}
              className={`layout-option style-option ${id}`}
              onClick={() => onStyle(id)}
            >
              <i className="swatch" aria-hidden="true" />
              <span>
                <strong>{w[styleText[id]]}</strong>
              </span>
              {heritageStyle === id && <Icon name="check" />}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
