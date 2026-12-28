import type { Locale } from '../data/repository';
import { tr } from './common';

export function timelineLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '流年夫妻宫的变化',
      'Annual Spouse transitions',
      'Peralihan Pasangan tahunan',
      'ஆண்டு துணை இட மாற்றம்',
    ),
    guide: t(
      '箭头从上个农历年的落宫指向本年。对照两处原有的主星与生年四化，不能据此推断感情变化。',
      'Arrows compare the preceding lunar year with this one. The natal stars and Si Hua at each seat give context, without predicting changes in a relationship.',
      'Anak panah membandingkan tahun lunar lalu dan kini. Bintang serta Si Hua asal memberi konteks tanpa meramalkan perubahan hubungan.',
      'அம்பு முந்தைய சந்திர ஆண்டையும் இந்த ஆண்டையும் ஒப்பிடுகிறது. பிறப்பு நட்சத்திரங்களும் ஸி ஹுவாவும் உறவு மாற்றங்களைக் கணிப்பதில்லை.',
    ),
    prev: t('上一年', 'Previous year', 'Tahun sebelumnya', 'முந்தைய ஆண்டு'),
    next: t('下一年', 'Next year', 'Tahun berikutnya', 'அடுத்த ஆண்டு'),
    together: t('两边都落在', 'Both at', 'Kedua-duanya di', 'இருவருக்கும் ஒரே இடம்'),
    different: t('本命落宫不同', 'Different natal seats', 'Kedudukan asal berbeza', 'பிறப்பு இடங்கள் வேறு'),
    shared: t('同见主星', 'Shared major stars', 'Bintang utama bersama', 'பொதுவான முதன்மை நட்சத்திரங்கள்'),
    separate: t(
      '没有共同主星',
      'No major stars in common',
      'Tiada bintang utama bersama',
      'பொதுவான முதன்மை நட்சத்திரம் இல்லை',
    ),
    empty: t(
      '空宫不借入对宫主星',
      'Empty seats keep their opposite stars separate',
      'Istana kosong tidak mengambil bintang dari seberang',
      'எதிர் நட்சத்திரங்கள் காலி இடத்துக்கு நகராது',
    ),
  };
}
