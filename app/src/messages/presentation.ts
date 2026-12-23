import type { Locale } from '../data/repository';
import type { LunarRecord } from '../domain/chinese-calendar';
import type { CalendarEvent, Entitlement } from '../domain/holidays';
import { civilInstant } from '../domain/civil-date';
import { regions } from '../domain/regions';
import { catalogs, lunarLabel } from './catalogs';
import { words } from './workspace';

// Only the four supported locales and fixed UI format options enter this cache.
const formats = new Map<string, Intl.DateTimeFormat>();
export function formatter(locale: Locale) {
  return (date: string, options: Intl.DateTimeFormatOptions) => {
    const key = locale + JSON.stringify(options);
    let format = formats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
      formats.set(key, format);
    }
    return format.format(civilInstant(date));
  };
}
const states: Record<string, [string, string]> = {
  'MY-01': ['柔佛', 'ஜொகூர்'],
  'MY-02': ['吉打', 'கெடா'],
  'MY-03': ['吉兰丹', 'கிளாந்தான்'],
  'MY-04': ['马六甲', 'மலாக்கா'],
  'MY-05': ['森美兰', 'நெகிரி செம்பிலான்'],
  'MY-06': ['彭亨', 'பகாங்'],
  'MY-07': ['槟城', 'பினாங்கு'],
  'MY-08': ['霹雳', 'பேராக்'],
  'MY-09': ['玻璃市', 'பெர்லிஸ்'],
  'MY-10': ['雪兰莪', 'சிலாங்கூர்'],
  'MY-11': ['登嘉楼', 'திரெங்கானு'],
  'MY-12': ['沙巴', 'சபா'],
  'MY-13': ['砂拉越', 'சரவாக்'],
  'MY-14': ['吉隆坡', 'கோலாலம்பூர்'],
  'MY-15': ['纳闽', 'லாபுவான்'],
  'MY-16': ['布城', 'புத்ராஜெயா'],
};
export function regionName(id: string, locale: Locale, full = false) {
  const w = words(locale);
  if (id === 'SG') return w.singapore;
  const official = regions.find((r) => r.id === id)?.name;
  if (!official) return catalogs[locale].unknownLabel;
  const name =
    (locale === 'zh-Hans' ? states[id]?.[0] : locale === 'ta' ? states[id]?.[1] : official) ?? official;
  if (!full) return name;
  return locale === 'zh-Hans' ? w.malaysia + ' · ' + name : `${name}, ${w.malaysia}`;
}
/** With `length`, Chinese adds 大 or 小 after the month and the others print the day out of 29 or 30. */
export function lunarDate(record: LunarRecord, locale: Locale, length: 29 | 30 | null = null) {
  const { month, day, leapMonth } = record,
    t = catalogs[locale];
  if (locale === 'zh-Hans')
    return (
      lunarLabel(month, 1, leapMonth, locale) +
      (length ? (length === 30 ? '大' : '小') : '') +
      (day === 1 ? '初一' : lunarLabel(month, day, false, locale))
    );
  return `${t.month} ${month} · ${t.day}${length ? `\u00a0${day}/${length}` : ' ' + day}${leapMonth ? ' · ' + t.leap : ''}`;
}
const animals: Record<string, [string, string, string, string]> = {
  蛇: ['Snake', '蛇', 'Ular', 'பாம்பு'],
  馬: ['Horse', '马', 'Kuda', 'குதிரை'],
  羊: ['Goat', '羊', 'Kambing', 'ஆடு'],
  猴: ['Monkey', '猴', 'Monyet', 'குரங்கு'],
  雞: ['Rooster', '鸡', 'Ayam', 'சேவல்'],
  狗: ['Dog', '狗', 'Anjing', 'நாய்'],
  豬: ['Pig', '猪', 'Khinzir', 'பன்றி'],
  鼠: ['Rat', '鼠', 'Tikus', 'எலி'],
  牛: ['Ox', '牛', 'Lembu', 'எருது'],
  虎: ['Tiger', '虎', 'Harimau', 'புலி'],
  兔: ['Rabbit', '兔', 'Arnab', 'முயல்'],
  龍: ['Dragon', '龙', 'Naga', 'டிராகன்'],
};
const cycles: Record<string, string> = {
  乙巳年: 'Yǐsì',
  丙午年: 'Bǐngwǔ',
  丁未年: 'Dīngwèi',
  戊申年: 'Wùshēn',
  己酉年: 'Jǐyǒu',
  庚戌年: 'Gēngxū',
  辛亥年: 'Xīnhài',
  壬子年: 'Rénzǐ',
  癸丑年: 'Guǐchǒu',
  甲寅年: 'Jiǎyín',
  乙卯年: 'Yǐmǎo',
  丙辰年: 'Bǐngchén',
};
const localeIndex = { en: 0, 'zh-Hans': 1, ms: 2, ta: 3 } as const;
/** Animal of a branch, 0 = 子 (Rat). */
export function branchAnimal(branch: number, locale: Locale) {
  return animals[[...'鼠牛虎兔龍蛇馬羊猴雞狗豬'][branch] ?? '']?.[localeIndex[locale]] ?? '';
}
export function yearParts(record: LunarRecord, locale: Locale) {
  return {
    cycle: locale === 'zh-Hans' ? record.yearCycle : (cycles[record.yearCycle] ?? ''),
    animal: animals[record.zodiac]?.[localeIndex[locale]] ?? '',
  };
}
export function yearSymbol(record: LunarRecord, locale: Locale) {
  const animal = animals[record.zodiac]?.[localeIndex[locale]];
  return locale === 'zh-Hans'
    ? `${record.yearCycle} · ${animal ?? record.zodiac}`
    : [cycles[record.yearCycle], animal ? `${catalogs[locale].zodiac}: ${animal}` : '']
        .filter(Boolean)
        .join(' · ');
}
export function calendarDate(
  { year, month, day }: { year: number; month: number; day: number },
  locale: Locale,
) {
  const t = catalogs[locale];
  return locale === 'zh-Hans'
    ? `${year}年${month}月${day}日`
    : `${t.year} ${year} · ${t.month} ${month} · ${t.day} ${day}`;
}
export function categoryNames(locale: Locale) {
  const t = catalogs[locale];
  return { holidays: t.publicHoliday, festivals: t.observance, term: t.solarTerm, phase: t.moonPhase };
}
export function entitlementName(entitlement: Entitlement, locale: Locale) {
  return {
    'public-servants': {
      en: 'Notice covers public servants only',
      'zh-Hans': '公告只针对公务员',
      ms: 'Notis untuk penjawat awam sahaja',
      ta: 'அரசு ஊழியர்களுக்கான அறிவிப்பு மட்டும்',
    },
    'private-optional': {
      en: 'Optional for private employers',
      'zh-Hans': '私人公司可选择不放',
      ms: 'Pilihan bagi majikan swasta',
      ta: 'தனியார் நிறுவனங்களின் விருப்பம்',
    },
  }[entitlement][locale];
}
export function eventCategory(event: CalendarEvent, locale: Locale) {
  const t = catalogs[locale];
  return event.kind === 'observed-public-holiday'
    ? t.observed
    : event.kind === 'cultural-observance'
      ? t.observance
      : t.publicHoliday;
}
