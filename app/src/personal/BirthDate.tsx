import type { Locale } from '../data/repository';
import { civilParts } from '../domain/civil-date';
import { Icon } from '../Icons';
import { BirthYear } from './BirthYear';
import { tr } from './common';
import { privateLabels } from './privateLabels';
import type { CalendarKind } from './birthCalendar';
import { firstBirthYear, lastBirthYear } from './privateInput';

const numbers = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
const months = numbers(12);
function civilYear(year: string) {
  return /^\d{4}$/.test(year) && Number(year) >= firstBirthYear && Number(year) <= lastBirthYear;
}

// The year is editable, while month and day are always controlled choices.
// Split from the right so even a pasted ISO date stays entirely in the
// year field, invalid, without replacing either of those choices.
function dateParts(draft: string) {
  const parts = draft.split('-');
  return parts.length <= 3 ? parts : [parts.slice(0, -2).join('-'), ...parts.slice(-2)];
}
function lengthOfMonth(year: string, month: string) {
  if (!month) return 31;
  return new Date(Date.UTC(civilYear(year) ? Number(year) : 2000, Number(month), 0)).getUTCDate();
}

// A partial draft retains explicit choices but can never pass civilParts.
export function changePart(draft: string, index: number, value: string, lunar = false) {
  const parts = dateParts(draft);
  const next = [parts[0] ?? '', parts[1] ?? '', parts[2] ?? ''];
  next[index] = value;
  if (!lunar && Number(next[2]) > lengthOfMonth(next[0]!, next[1]!)) next[2] = '';
  return next.join('-');
}

export function BirthDate({
  locale,
  date,
  change,
  invalid,
  kind,
  chooseKind,
}: {
  locale: Locale;
  date: string;
  change: (date: string) => void;
  invalid: boolean;
  kind: CalendarKind;
  chooseKind: (next: CalendarKind) => void;
}) {
  const [year = '', month = '', day = ''] = dateParts(date);
  const full = civilYear(year) && civilParts(date);
  const lunar = kind !== 'civil';
  const l = privateLabels(locale);
  const options = [months, numbers(lunar ? 30 : lengthOfMonth(year, month))];
  const titles = [tr(locale, '月', 'Month', 'Bulan', 'மாதம்'), tr(locale, '日', 'Day', 'Hari', 'நாள்')];
  const picker = tr(locale, '打开系统日历', 'Open date picker', 'Buka kalendar', 'தேதி தேர்வு');
  return (
    <fieldset className="pc-birth-date">
      <legend>
        {l.calendar}{' '}
        <span>
          {lunar ? firstBirthYear - 1 : firstBirthYear}–{lastBirthYear}
        </span>
      </legend>
      <div role="group" aria-label={l.calendar} className="pc-calendar-mode">
        {(['civil', 'lunar'] as const).map((mode) => (
          <button
            type="button"
            key={mode}
            data-calendar={mode}
            aria-pressed={mode === 'civil' ? !lunar : lunar}
            onClick={() => {
              if ((mode === 'civil') === !lunar) return;
              change('');
              chooseKind(mode);
            }}
          >
            {mode === 'civil' ? l.civilDate : l.lunarDate}
          </button>
        ))}
      </div>
      <div className="pc-date-controls" data-lunar={lunar}>
        <BirthYear
          key={lunar ? 'lunar' : 'civil'}
          locale={locale}
          year={year}
          lunar={lunar}
          invalid={invalid}
          onChange={(value) => change(changePart(date, 0, value, lunar))}
        />
        {[month, day].map((value, i) => (
          <select
            key={i}
            id={['birth-month', 'birth-day'][i]}
            required
            aria-label={titles[i]}
            value={value}
            aria-invalid={invalid && (!value || !options[i]!.includes(value))}
            onChange={(e) => change(changePart(date, i + 1, e.target.value, lunar))}
          >
            <option value="">{titles[i]}</option>
            {options[i]!.map((v) => (
              <option key={v} value={v}>
                {v}
                {locale === 'zh-Hans' ? titles[i] : ''}
              </option>
            ))}
          </select>
        ))}
        {!lunar && (
          <label className="pc-date-icon" title={picker}>
            <Icon name="calendar" />
            <input
              id="birth-date"
              type="date"
              aria-label={picker}
              autoComplete="off"
              min={firstBirthYear + '-01-01'}
              max={lastBirthYear + '-12-31'}
              value={full ? date : ''}
              onClick={(event) => {
                try {
                  event.currentTarget.showPicker?.();
                } catch {
                  /* Native touch pickers may already be open. */
                }
              }}
              onChange={(e) => change(e.target.value)}
            />
          </label>
        )}
      </div>
      {lunar && (
        <>
          <label className="pc-clock">
            <input
              id="birth-leap"
              type="checkbox"
              checked={kind === 'leap'}
              onChange={(e) => chooseKind(e.target.checked ? 'leap' : 'lunar')}
            />
            {l.leapMonth}
          </label>
          <p className="pc-conditional">{l.lunarHint}</p>
        </>
      )}
    </fieldset>
  );
}
