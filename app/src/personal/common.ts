import { useSyncExternalStore } from 'react';
import type { Locale } from '../data/repository';

export { stems, branches } from '../domain/day-cycle';

export function tr(locale: Locale, zh: string, en: string, ms: string, ta: string): string {
  return { 'zh-Hans': zh, en, ms, ta }[locale];
}

export function useCompact(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia?.(query);
      media?.addEventListener('change', notify);
      return () => media?.removeEventListener('change', notify);
    },
    () => window.matchMedia?.(query).matches ?? false,
  );
}
