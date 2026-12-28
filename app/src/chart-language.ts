import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  isChartAppearance,
  loadChartSettings,
  locales,
  saveChartAppearance,
  saveChartLocale,
  type ChartAppearance,
  type ChartSettings,
  type Locale,
} from './data/repository';

export type { ChartAppearance };

export const chartOpening: Record<Locale, string> = {
  'zh-Hans': '正在打开星辰命盘…',
  en: 'Opening personal charts…',
  ms: 'Membuka carta peribadi…',
  ta: 'தனிப்பட்ட ஜாதகங்கள் திறக்கப்படுகின்றன…',
};

const temporary: Record<Locale, string> = {
  'zh-Hans': '无法保存语言选择。关闭或刷新此页后可能需要重新选择。',
  en: 'Language could not be saved. You may need to select it again after closing or reloading this page.',
  ms: 'Bahasa tidak dapat disimpan. Anda mungkin perlu memilihnya semula selepas menutup atau memuat semula halaman ini.',
  ta: 'மொழியைச் சேமிக்க முடியவில்லை. பக்கத்தை மூடினால் அல்லது மீண்டும் ஏற்றினால் மறுபடியும் தேர்வு செய்ய வேண்டியிருக்கலாம்.',
};

const appearanceNotice: Record<Locale, string> = {
  'zh-Hans': '外观设置未能保存。关闭或刷新此页后，可能需要重新选择。',
  en: 'Appearance settings could not be saved. You may need to choose them again after closing or reloading this page.',
  ms: 'Tetapan paparan tidak dapat disimpan. Anda mungkin perlu memilihnya semula selepas menutup atau memuat semula halaman ini.',
  ta: 'தோற்ற அமைப்புகளைச் சேமிக்க முடியவில்லை. பக்கத்தை மூடினால் அல்லது மீண்டும் ஏற்றினால் மறுபடியும் தேர்வு செய்ய வேண்டியிருக்கலாம்.',
};

type Choice = ChartSettings & {
  failed: Record<keyof ChartSettings, boolean>;
  choose: (locale: Locale) => void;
  setAppearance: (value: ChartAppearance | null) => void;
};
export const ChartLanguage = createContext<Choice | null>(null);

// The reader portal can close and reopen without losing a choice. Only explicit
// selection writes to IndexedDB. The regular calendar and demo skip this store.
export function useChartPreference(enabled: boolean) {
  const [choice, setChoice] = useState<Partial<ChartSettings>>({});
  const [failed, setFailed] = useState({ locale: false, appearance: false });
  const loading = useRef<Promise<ChartSettings> | null>(null);
  const pending = useRef({ locale: Promise.resolve(true), appearance: Promise.resolve(true) });
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    loading.current ??= loadChartSettings().catch(() => ({ locale: null, appearance: null }));
    void loading.current.then((saved) => {
      if (active) setChoice((current) => ({ ...saved, ...current }));
    });
    return () => {
      active = false;
    };
  }, [enabled]);
  function remember<K extends keyof ChartSettings>(key: K, value: ChartSettings[K], write: Promise<void>) {
    setChoice((current) => ({ ...current, [key]: value }));
    setFailed((current) => ({ ...current, [key]: false }));
    // Transactions start immediately. Wait for earlier writes to settle, but
    // a superseded failure must not override a newer successful choice.
    const saved = write.then(
      () => true,
      () => false,
    );
    const settled = Promise.all([pending.current[key], saved]).then(([, ok]) => {
      if (!ok && pending.current[key] === settled) setFailed((current) => ({ ...current, [key]: true }));
      return ok;
    });
    pending.current = { ...pending.current, [key]: settled };
  }
  async function flush() {
    // A second selection may arrive while the update is awaiting the first.
    for (;;) {
      const snapshot = pending.current;
      const saved = await Promise.all([snapshot.locale, snapshot.appearance]);
      if (snapshot !== pending.current) continue;
      if (saved.includes(false)) throw new Error('Reader settings not saved');
      return;
    }
  }
  return {
    loaded: !enabled || (choice.locale !== undefined && choice.appearance !== undefined),
    value: enabled
      ? {
          locale: choice.locale ?? null,
          appearance: choice.appearance ?? null,
          choose: (locale: Locale) => remember('locale', locale, saveChartLocale(locale)),
          setAppearance: (value: ChartAppearance | null) =>
            remember('appearance', value, saveChartAppearance(value)),
          failed,
        }
      : null,
    flush,
  };
}

export function useChartLanguage(initial: Locale) {
  const stored = useContext(ChartLanguage);
  const [local, setLocal] = useState(initial);
  const locale = stored?.locale ?? local;
  function setLocale(value: string) {
    const next = locales.find((code) => code === value);
    if (next) (stored?.choose ?? setLocal)(next);
  }
  return { locale, setLocale, notice: stored?.failed.locale ? temporary[locale] : null };
}

export function useChartAppearance(initialDark: boolean, locale?: Locale) {
  const stored = useContext(ChartLanguage);
  const [local, setLocal] = useState<ChartAppearance | null>(null);
  const appearance: ChartAppearance = (stored ? stored.appearance : local) ?? {
    palette: 'amber',
    dark: initialDark,
    density: 'roomy',
  };
  function setAppearance(value: ChartAppearance | null) {
    if (value !== null && !isChartAppearance(value)) return;
    const next = value && { palette: value.palette, dark: value.dark, density: value.density };
    (stored?.setAppearance ?? setLocal)(next);
  }
  return {
    appearance,
    setAppearance,
    notice: stored?.failed.appearance ? appearanceNotice[locale ?? stored.locale ?? 'zh-Hans'] : null,
  };
}
