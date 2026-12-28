import type { Locale } from '../data/repository';
import { tr } from './common';

export function spouseLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '夫妻宫深度对照',
      'Spouse palaces in detail',
      'Perbandingan terperinci istana Pasangan',
      'துணை இடங்களின் விரிவான ஒப்பீடு',
    ),
    trace: t(
      '同一颗星在对方本命盘的位置',
      'This star on the other natal chart',
      'Bintang ini pada carta kelahiran pasangan',
      'மற்றவரின் பிறப்பு ஜாதகத்தில் இதே நட்சத்திரம்',
    ),
    empty: t(
      '这一宫没有十四主星中的任何一颗。对宫的星仍列在对宫。',
      'None of the 14 major stars is here. Opposite stars stay in their own palace.',
      'Tiada satu pun daripada 14 bintang utama di sini. Bintang bertentangan kekal di tempatnya.',
      'இங்கு 14 முதன்மை நட்சத்திரங்களில் எதுவும் இல்லை. எதிர் இடத்தின் நட்சத்திரங்கள் அங்கேயே உள்ளன.',
    ),
    partial: t(
      '对方命盘资料不足，暂时无法对照同名星。',
      'The other chart is unavailable for this comparison.',
      'Carta pasangan belum tersedia untuk perbandingan ini.',
      'இந்த ஒப்பீட்டுக்கு மற்றவரின் வரைபடம் கிடைக்கவில்லை.',
    ),
    shared: t(
      '两人的夫妻宫都有',
      'In both Spouse palaces',
      'Di kedua-dua istana Pasangan',
      'இருவரின் துணை இடங்களிலும்',
    ),
    different: t(
      '两人的夫妻宫没有同名主星。',
      'No major star occurs in both Spouse palaces.',
      'Tiada bintang utama yang sama dalam kedua-dua istana Pasangan.',
      'இருவரின் துணை இடங்களிலும் ஒரே முதன்மை நட்சத்திரம் இல்லை.',
    ),
    select: t(
      '点一个关联宫，两边一起看。',
      'Select a related palace to highlight both charts.',
      'Pilih istana berkaitan untuk menyerlahkan kedua-dua carta.',
      'இரு வரைபடங்களிலும் காண ஓர் இடத்தைத் தேர்ந்தெடுங்கள்.',
    ),
    discuss: t('关联对照', 'Related placements', 'Kedudukan berkaitan', 'தொடர்புள்ள இடங்கள்'),
    same: t('与本命夫妻宫同宫', 'Same as natal Spouse', 'Sama dengan Pasangan asal', 'பிறப்பின் துணை இடமே'),
    opposite: t(
      '正对本命夫妻宫。',
      'Directly opposite natal Spouse.',
      'Bertentangan dengan Pasangan asal.',
      'பிறப்பின் துணை இடத்திற்கு நேர் எதிரே.',
    ),
    trine: t(
      '和本命夫妻宫形成三合。',
      'In a trine with natal Spouse.',
      'Dalam trigon dengan Pasangan asal.',
      'பிறப்பின் துணை இடத்துடன் முக்கோணம்.',
    ),
    elsewhere: t(
      '在本命夫妻宫的三方四正之外',
      'Outside the four natal positions',
      'Di luar empat kedudukan asal',
      'பிறப்பின் நான்கு இடங்களுக்கு வெளியே',
    ),
    limits: t(
      '同名星只用来找位置。流年只标出当年对应的本命宫位，不移动星曜。传统象意不判婚配，也不预测结果。',
      'The same star is a reference point. The annual role identifies a natal position without moving its stars. No compatibility judgment or prediction.',
      'Bintang yang sama hanya rujukan. Peranan tahunan menandakan kedudukan asal tanpa mengalihkan bintang. Tiada penilaian keserasian atau ramalan.',
      'ஒரே நட்சத்திரம் இடத்தைக் காட்டும். ஆண்டு இடத்தால் பிறப்பு நட்சத்திரங்கள் நகராது. பொருத்த மதிப்பீடோ கணிப்போ இல்லை.',
    ),
  };
}
