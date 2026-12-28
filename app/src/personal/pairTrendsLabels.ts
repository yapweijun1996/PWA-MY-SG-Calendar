import type { Locale } from '../data/repository';
import { tr } from './common';

export function trendLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '十年感情、事业与家庭对照',
      'Ten years of relationships, work and home',
      'Sepuluh tahun hubungan, kerjaya dan keluarga',
      'பத்து ஆண்டுகளில் உறவு, வேலை, குடும்பம்',
    ),
    note: t(
      '每个农历年，把流年夫妻、官禄、田宅三宫与各自本命盘对照。星曜和生年四化不移动，不预测吉凶。',
      'Compare annual Spouse, Career and Property with natal positions each lunar year. Stars and natal Si Hua stay fixed. No predictions.',
      'Bandingkan Pasangan, Kerjaya dan Hartanah tahunan dengan carta asal bagi setiap tahun lunar. Bintang dan Si Hua asal kekal. Tiada ramalan.',
      'சந்திர ஆண்டு தோறும் துணை, தொழில், சொத்து இடங்களைப் பிறப்பு இடங்களுடன் ஒப்பிடுங்கள். பிறப்பு நட்சத்திரங்களும் ஸி ஹுவாவும் மாறாது. கணிப்பு இல்லை.',
    ),
    aligned: t(
      '夫妻宫和官禄宫各回原位',
      'Spouse and Career in natal positions',
      'Pasangan dan Kerjaya di tempat asal',
      'துணையும் தொழிலும் பிறப்பு இடங்களில்',
    ),
    swapped: t(
      '夫妻宫和官禄宫互换位置',
      'Spouse and Career exchange places',
      'Pasangan dan Kerjaya bertukar tempat',
      'துணையும் தொழிலும் இடம் மாறுகின்றன',
    ),
    spouse: t('感情 · 夫妻宫', 'Relationship · Spouse', 'Hubungan · Pasangan', 'உறவு · துணை'),
    career: t('事业 · 官禄宫', 'Work · Career', 'Kerja · Kerjaya', 'வேலை · தொழில்'),
    home: t('家庭 · 田宅宫', 'Home · Property', 'Rumah · Hartanah', 'குடும்பம் · சொத்து'),
    themes: {
      spouse: t('感情', 'Relationship', 'Hubungan', 'உறவு'),
      career: t('事业', 'Work', 'Kerja', 'வேலை'),
      home: t('家庭', 'Home', 'Keluarga', 'குடும்பம்'),
    },
    key: t(
      '每列是一个农历年，每行是一个本命宫。点选年份查看两人的变化。行的位置不代表好坏。',
      'Each column is a lunar year. Rows are natal palaces in chart order. Select a year for details. Height has no value or rank.',
      'Setiap lajur ialah tahun lunar. Baris mengikut istana asal. Pilih tahun untuk butiran. Kedudukan bukan penarafan.',
      'ஒவ்வொரு நிரலும் ஒரு சந்திர ஆண்டு. வரிசைகள் பிறப்பு இடங்கள். விவரங்களுக்கு ஆண்டைத் தேர்ந்தெடுங்கள். உயரம் தரவரிசையைக் குறிப்பதில்லை.',
    ),
    unknown: t('未定', 'Unknown', 'Belum pasti', 'தெரியவில்லை'),
    order: t(
      '每人从上往下读感情、事业、家庭。末行解读事业落宫。',
      'Read each person’s three lines in order. Spouse, Career, then Property. The final note explains Career.',
      'Baca tiga baris mengikut urutan Pasangan, Kerjaya dan Hartanah. Catatan akhir menerangkan Kerjaya.',
      'மூன்று வரிகள் முறையே துணை, தொழில், சொத்து. கடைசிக் குறிப்பு தொழிலை விளக்குகிறது.',
    ),
    compare: t(
      '选一年，和前一年对照',
      'Pick a year to compare with the previous year',
      'Pilih tahun untuk dibandingkan dengan tahun lalu',
      'முந்தைய ஆண்டுடன் ஒப்பிட ஆண்டைத் தேர்ந்தெடுங்கள்',
    ),
    missing: t(
      '前一年没有可对照的资料。',
      'No previous year available.',
      'Tiada data tahun sebelumnya.',
      'முந்தைய ஆண்டு விவரம் இல்லை.',
    ),
    focus: t('本命落宫解读', 'Natal seat reading', 'Bacaan kedudukan asal', 'பிறப்பு இட விளக்கம்'),
  };
}
