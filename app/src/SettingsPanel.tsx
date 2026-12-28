import { useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { tongSheng } from './TongSheng';
import { bounded } from './CalendarGrid';
import type { Density, Preferences } from './data/repository';
import { civilParts } from './domain/civil-date';
import { catalogs } from './messages/catalogs';
import { words } from './messages/workspace';

interface Props {
  preferences: Preferences;
  setPreferences: Dispatch<SetStateAction<Preferences>>;
  /** Selects a valid date and shows its month. */
  jump: (date: string) => void;
  /** Layer and comparison controls shared with the sidebar. */
  children: ReactNode;
}
export function SettingsPanel({ preferences, setPreferences, jump, children }: Props) {
  const { locale, weekStart, selectedDate, density = 'comfortable' } = preferences;
  const t = catalogs[locale],
    w = words(locale);
  const [dateError, setDateError] = useState(false);
  return (
    <>
      <label>
        {t.jump}
        <input
          type="date"
          min="1900-01-01"
          max="2100-12-31"
          value={selectedDate}
          onChange={(e) => {
            const date = e.target.value;
            const valid = Boolean(civilParts(date)) && bounded(date);
            setDateError(!valid);
            if (valid) jump(date);
          }}
          aria-invalid={dateError}
        />
      </label>
      {dateError && <p role="alert">{t.dateInvalid}</p>}
      <h3>{w.view}</h3>
      <label>
        {t.weekStart}
        <select
          value={weekStart}
          onChange={(e) => setPreferences((p) => ({ ...p, weekStart: Number(e.target.value) as 0 | 1 }))}
        >
          <option value="1">{t.monday}</option>
          <option value="0">{t.sunday}</option>
        </select>
      </label>
      <label>
        {w.density}
        <select
          value={density}
          onChange={(e) => setPreferences((p) => ({ ...p, density: e.target.value as Density }))}
        >
          <option value="comfortable">{w.densityComfortable}</option>
          <option value="dense">{w.densityDense}</option>
        </select>
      </label>
      <h3>{w.layers}</h3>
      {children}
      <h3>{w.dates}</h3>
      <label>
        <input
          type="checkbox"
          checked={preferences.showHijri ?? true}
          onChange={(e) => setPreferences((p) => ({ ...p, showHijri: e.target.checked }))}
        />
        {w.showHijri}
      </label>
      <label>
        <input
          type="checkbox"
          checked={preferences.showSaka ?? true}
          onChange={(e) => setPreferences((p) => ({ ...p, showSaka: e.target.checked }))}
        />
        {w.showSaka}
      </label>
      <label>
        <input
          type="checkbox"
          checked={preferences.showTongSheng ?? true}
          onChange={(e) => setPreferences((p) => ({ ...p, showTongSheng: e.target.checked }))}
        />
        {tongSheng[locale].toggle}
      </label>
      <h3>{t.privacy}</h3>
      <p>{t.privacyNote}</p>
      <h3>{t.about}</h3>
      <p>{t.license}</p>
      <p>{t.translation}</p>
      <p>{t.install}</p>
      <p>{t.help}</p>
      <p>{t.allData}</p>
    </>
  );
}
