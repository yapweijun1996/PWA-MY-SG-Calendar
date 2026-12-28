import type { Locale } from '../data/repository';
import { tr } from './common';

export function readingLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    main: t('先看重点', 'Key point', 'Inti bacaan', 'முக்கியக் கருத்து'),
    evidence: t('盘面能确认的', 'What the chart shows', 'Yang tertera pada carta', 'கட்டத்தில் உள்ளவை'),
    meaning: t('传统上怎么理解', 'Traditional interpretation', 'Tafsiran tradisional', 'மரபு வழி விளக்கம்'),
    example: t('生活中可以这样看', 'An everyday example', 'Contoh harian', 'அன்றாட எடுத்துக்காட்டு'),
    check: t(
      '回到实际情况',
      'Check against your experience',
      'Semak dengan pengalaman sendiri',
      'அனுபவத்துடன் ஒப்பிடுங்கள்',
    ),
  };
}
