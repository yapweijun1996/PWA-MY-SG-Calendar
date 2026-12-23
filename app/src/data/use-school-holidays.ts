import { useEffect, useState } from 'react';
import { validateSchoolPack, type SchoolPack } from '../domain/school-holidays';
import sources from './school-sources.json';

// Release gate: KPM and MOE publish no open licence for these dates, so the owner keeps them in a file
// that Git ignores. A computer without it shows the links only, as published builds do.
// The branch is removed at build time, and scripts/check-built-packs.mjs checks that it is.
const load = import.meta.env.DEV
  ? import.meta.glob<{ default: object }>('./school-holidays.local.json')['./school-holidays.local.json']
  : undefined;

export function useSchoolHolidays(): SchoolPack | null {
  const [pack, setPack] = useState<SchoolPack | null>(null);
  useEffect(() => {
    let current = true;
    load?.()
      .then((module) => current && setPack(validateSchoolPack({ ...module.default, sources })))
      .catch((error: unknown) => console.error('School holidays not loaded', error));
    return () => {
      current = false;
    };
  }, []);
  return pack;
}
