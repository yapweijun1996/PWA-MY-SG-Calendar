import type { Locale } from '../data/repository';
import { tr } from './common';

export function pairDecadeLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const gaps: Record<string, string> = {
    time: t('出生时辰未知', 'Unknown birth hour', 'Jam lahir tidak diketahui', 'பிறந்த நேரம் தெரியவில்லை'),
    lunar: t('农历生日未定', 'Lunar date unresolved', 'Tarikh lunar belum pasti', 'சந்திரத் தேதி உறுதியில்லை'),
    rollover: t(
      '闰月跨年，月份未定',
      'Leap month crosses year',
      'Bulan lompat merentas tahun',
      'அதிக மாதம் அடுத்த ஆண்டில்',
    ),
    context: t('排盘资料不足', 'Missing chart data', 'Data carta tidak cukup', 'தகவல் போதவில்லை'),
    before: t('这一年还没出生', 'Before birth', 'Sebelum kelahiran', 'பிறப்புக்கு முன்'),
    outside: t('超出可对照的年份', 'Outside chart range', 'Di luar julat carta', 'வரம்புக்கு வெளியே'),
  };
  return {
    gaps,
    lunar: t('农历年', 'Lunar year', 'Tahun lunar', 'சந்திர ஆண்டு'),
    note: t(
      '按农历年看流年夫妻宫落在哪个本命宫。主星和生年四化固定不动，变化的是每年对照的位置。不作预测。',
      'Annual Spouse points to a different natal seat each lunar year. Stars and natal Si Hua stay fixed. No predictions.',
      'Pasangan tahunan merujuk kedudukan asal berbeza setiap tahun lunar. Bintang dan Si Hua kelahiran kekal. Tiada ramalan.',
      'ஆண்டு துணை இடம் ஒவ்வொரு சந்திர ஆண்டிலும் வேறு பிறப்பு இடத்தைக் குறிக்கிறது. பிறப்பு நட்சத்திரங்களும் ஸி ஹுவாவும் மாறாது. கணிப்பு இல்லை.',
    ),
    unresolved: t(
      '闰月右弼位置未定，相关生年化科不列。',
      'Leap month · You Bi is unresolved, so its natal Hua Ke is withheld.',
      'Bulan lompat · You Bi belum pasti, Hua Ke asalnya tidak dipaparkan.',
      'அதிக மாதத்தில் You Bi இடம் தெரியாததால் அதன் பிறப்பு Hua Ke காட்டப்படாது.',
    ),
    action: t(
      '点选年份，查看当年的三方四正。',
      'Select a year to see its related palaces.',
      'Pilih tahun untuk melihat istana berkaitan.',
      'தொடர்புள்ள இடங்களைக் காண ஆண்டைத் தேர்ந்தெடுங்கள்.',
    ),
  };
}
