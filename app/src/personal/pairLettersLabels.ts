import type { Locale } from '../data/repository';
import { tr } from './common';

export function letterLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    titles: [
      t('写给男方的信', 'A letter to him', 'Surat untuk pihak lelaki', 'அவருக்கான கடிதம்'),
      t('写给女方的信', 'A letter to her', 'Surat untuk pihak wanita', 'அவளுக்கான கடிதம்'),
    ] as const,
    switch: t('换一封信读', 'Choose a letter', 'Pilih surat', 'கடிதத்தைத் தேர்ந்தெடுங்கள்'),
    you: t('你', 'You', 'Anda', 'நீங்கள்'),
    them: t('对方', 'Other person', 'Seorang lagi', 'மற்றவர்'),
    chart: t(
      '你的夫妻宫和对方的日主',
      'Your partner palace and the other day master',
      'Istana pasangan anda dan tuan hari seorang lagi',
      'உங்கள் துணை இடமும் மற்றவரின் நாள் அதிபதியும்',
    ),
    limit: t(
      '命盘只提供一个对照角度。想知道对方的感受，得听对方自己说。',
      'Charts offer one perspective. Only the other person can say how they feel.',
      'Carta memberi satu sudut pandang. Hanya orang itu sendiri dapat menjelaskan perasaannya.',
      'ஜாதகம் ஒரு பார்வையைத் தருகிறது. மற்றவர் எப்படி உணர்கிறார் என்பதை அவரே சொல்ல முடியும்.',
    ),
    give: t(
      '对方希望得到的支持',
      'Support the other person chose',
      'Sokongan pilihan seorang lagi',
      'மற்றவர் தேர்ந்தெடுத்த ஆதரவு',
    ),
    receive: t('你希望得到的支持', 'Support you chose', 'Sokongan pilihan anda', 'நீங்கள் தேர்ந்தெடுத்த ஆதரவு'),
    closing: t(
      '愿你们在差异里，仍能听见彼此真正的心意。',
      'May you hear each other clearly, even when you differ.',
      'Semoga anda tetap saling mendengar walaupun berbeza pandangan.',
      'கருத்து வேறுபட்டாலும் ஒருவரின் உள்ளத்தை மற்றவர் அறிய வாழ்த்துகள்.',
    ),
  };
}
