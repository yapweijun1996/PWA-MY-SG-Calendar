import type { Locale } from '../data/repository';
import type { SchoolHoliday, SchoolLevel } from '../domain/school-holidays';
import { eventName } from './events';

type Text = readonly [en: string, zh: string, ms: string, ta: string];
const at = (value: Text, locale: Locale) => value[{ en: 0, 'zh-Hans': 1, ms: 2, ta: 3 }[locale]]!;

const strings = {
  title: ['School holidays', '学校假期', 'Cuti sekolah', 'பள்ளி விடுமுறைகள்'],
  group: ['Group', '组别', 'Kumpulan', 'குழு'],
  calendar: ['Academic calendar', '校历', 'Kalendar akademik', 'கல்வி நாள்காட்டி'],
  extra: ['Additional holiday notice', '额外假期公告', 'Notis cuti tambahan', 'கூடுதல் விடுமுறை அறிவிப்பு'],
  none: [
    'No more school holidays in the 2026–2027 data.',
    '2026–2027 年资料内没有更多学校假期。',
    'Tiada lagi cuti sekolah dalam data 2026–2027.',
    '2026–2027 தரவில் மேலும் பள்ளி விடுமுறைகள் இல்லை.',
  ],
  noteMY: [
    'Government and government-aided schools (KPM). Not public holidays. Your school may differ.',
    '适用于政府及政府资助学校（KPM），不是公共假期。请以学校通知为准。',
    'Sekolah kerajaan dan bantuan kerajaan (KPM). Bukan cuti umum. Sekolah anda mungkin berbeza.',
    'அரசு மற்றும் அரசு உதவி பெறும் பள்ளிகள் (KPM). பொது விடுமுறை அல்ல. உங்கள் பள்ளி மாறுபடலாம்.',
  ],
  noteSG: [
    'MOE schools. Not public holidays. For JC2 and MI3, the year-end break starts after the A-Level examinations.',
    '适用于教育部（MOE）学校，不是公共假期。JC2 和 MI3 的年底假期从 A-Level 考试结束后开始。',
    'Sekolah MOE. Bukan cuti umum. Bagi JC2 dan MI3, cuti akhir tahun bermula selepas peperiksaan A-Level.',
    'MOE பள்ளிகள். பொது விடுமுறை அல்ல. JC2, MI3 ஆண்டு இறுதி விடுமுறை A-Level தேர்வுக்குப் பின் தொடங்கும்.',
  ],
  links: [
    'See the dates on the official pages:',
    '日期请看官方网页：',
    'Lihat tarikh di laman rasmi:',
    'தேதிகளை அதிகாரபூர்வ பக்கங்களில் பார்க்கவும்:',
  ],
  preview: [
    'Local preview, not published',
    '仅本地预览，未发布',
    'Pratonton setempat, belum diterbitkan',
    'உள்ளக முன்னோட்டம், வெளியிடப்படவில்லை',
  ],
  checked: ['Checked', '核对日期', 'Disemak', 'சரிபார்த்தது'],
  dayOff: ['Extra day off', '额外放假', 'Cuti tambahan', 'கூடுதல் விடுமுறை'],
} satisfies Record<string, Text>;
export const schoolText = (key: keyof typeof strings, locale: Locale) => at(strings[key], locale);

const names: Record<string, Text> = {
  'term-1': ['Term 1 break', '第一学段假期', 'Cuti Penggal 1', 'முதல் பருவ விடுமுறை'],
  'term-2': ['Term 2 break', '第二学段假期', 'Cuti Penggal 2', 'இரண்டாம் பருவ விடுமுறை'],
  'mid-year': ['Mid-year break', '年中假期', 'Cuti Pertengahan Tahun', 'ஆண்டு நடு விடுமுறை'],
  'year-end': ['Year-end break', '年底假期', 'Cuti Akhir Persekolahan', 'ஆண்டு இறுதி விடுமுறை'],
  march: ['March break', '三月假期', 'Cuti Mac', 'மார்ச் விடுமுறை'],
  june: ['June break', '六月假期', 'Cuti Jun', 'ஜூன் விடுமுறை'],
  september: ['September break', '九月假期', 'Cuti September', 'செப்டம்பர் விடுமுறை'],
  'youth-day': ['Youth Day', '青年节', 'Hari Belia', 'இளையர் தினம்'],
  'teachers-day': ["Teachers' Day", '教师节', 'Hari Guru', 'ஆசிரியர் தினம்'],
  'childrens-day': ["Children's Day", '儿童节', 'Hari Kanak-Kanak', 'குழந்தைகள் தினம்'],
  'after-national-day': [
    'Day after National Day',
    '国庆日翌日',
    'Sehari selepas Hari Kebangsaan',
    'தேசிய தினத்திற்கு அடுத்த நாள்',
  ],
};
/** Festival days off reuse the calendar's own festival names. */
export function schoolName(record: SchoolHoliday, locale: Locale) {
  const own = names[record.nameKey];
  return own ? at(own, locale) : `${schoolText('dayOff', locale)} · ${eventName(record.nameKey, locale)}`;
}
const levels: Record<SchoolLevel, Text> = {
  kindergarten: ['Kindergarten', '幼儿园', 'Tadika', 'பாலர் பள்ளி'],
  primary: ['Primary', '小学', 'Sekolah rendah', 'தொடக்கப்பள்ளி'],
  secondary: ['Secondary', '中学', 'Sekolah menengah', 'உயர்நிலைப்பள்ளி'],
  jc1: ['JC1, MI1–2', 'JC1、MI1–2', 'JC1, MI1–2', 'JC1, MI1–2'],
};
export const schoolLevel = (level: SchoolLevel, locale: Locale) => at(levels[level], locale);
