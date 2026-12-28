import type { Locale } from '../data/repository';
import { tr } from './common';
import { ziweiLabels } from './ziweiLabels';
import { pairLabels } from './pairLabels';

export function pairZiweiLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const base = ziweiLabels(locale);
  return {
    people: pairLabels(locale).people,
    names: base.palaces.map((name, id) => (locale === 'zh-Hans' && id !== 0 ? name + '宫' : name)),
    focus: t('命宫与夫妻宫', 'Life and Spouse', 'Diri dan Pasangan', 'வாழ்வும் துணையும்'),
    picker: t(
      '选择同名宫位对照',
      'Compare the same palace',
      'Bandingkan istana yang sama',
      'ஒரே இடத்தை ஒப்பிடுக',
    ),
    related: t('三方四正', 'Four related palaces', 'Empat istana berkaitan', 'நான்கு தொடர்புள்ள இடங்கள்'),
    shared: t(
      '双方共有主星',
      'Major stars in both',
      'Bintang utama bersama',
      'இருவருக்கும் பொதுவான நட்சத்திரங்கள்',
    ),
    none: t(
      '没有共同主星',
      'No major stars in common',
      'Tiada bintang utama bersama',
      'பொதுவான முதன்மை நட்சத்திரம் இல்லை',
    ),
    unavailable: t('宫位未定', 'Unresolved', 'Belum pasti', 'உறுதியில்லை'),
    partial: t(
      '仅列已确定的命盘。',
      'Only resolved charts are shown.',
      'Hanya carta yang pasti dipaparkan.',
      'உறுதியான வரைபடம் மட்டும் காட்டப்படும்.',
    ),
    missing: {
      time: t(
        '出生时辰未知，无法安命宫。',
        'Birth hour unknown. Life cannot be placed.',
        'Jam kelahiran tidak diketahui. Diri belum pasti.',
        'பிறந்த நேரம் தெரியாததால் வாழ்வு இடம் உறுதியில்லை.',
      ),
      lunar: t(
        '农历日期未定，无法安星。',
        'Lunar date uncertain. Stars cannot be placed.',
        'Tarikh lunar tidak pasti. Bintang belum dapat ditempatkan.',
        'சந்திரத் தேதி உறுதியில்லாததால் நட்சத்திர இடங்களைக் கணிக்க முடியாது.',
      ),
      rollover: t(
        '闰月规则涉及跨年，安命用月未定。',
        'Leap month crosses the year boundary. The month for Life is unresolved.',
        'Bulan lompat merentasi tahun. Bulan untuk Diri belum pasti.',
        'அதிக மாதம் ஆண்டு எல்லையைக் கடப்பதால் வாழ்வுக்கான மாதம் உறுதியில்லை.',
      ),
      context: t(
        '缺少排盘依据，宫位未定。',
        'Insufficient data to place the palaces.',
        'Data tidak cukup untuk menentukan istana.',
        'இடங்களைத் தீர்மானிக்கப் போதுமான தரவு இல்லை.',
      ),
    },
    method: t(
      '同名宫位按各自的地支比较。本宫沿十二支顺数 4、8 支取三合，6 支取对宫。',
      'Each palace is read on its own chart. Count forward 4 and 8 branches for the trines, 6 for the opposite.',
      'Setiap istana dirujuk pada carta sendiri. Kira 4 dan 8 cabang ke hadapan untuk trigon, 6 untuk istana bertentangan.',
      'ஒவ்வொரு இடமும் அதன் சொந்த வரைபடத்தில் கணக்கிடப்படுகிறது. முக்கோணத்திற்கு 4, 8 கிளைகளும் எதிரிடத்திற்கு 6 கிளைகளும் முன்னோக்கி எண்ணப்படும்.',
    ),
    scope: t(
      '只对照十四主星。无主星表示此宫未落主星。两盘不计婚配分数，也不预测感情结果。',
      'Only the 14 major stars are compared. An empty palace has no major star. There is no compatibility score or relationship forecast.',
      'Hanya 14 bintang utama dibandingkan. Istana kosong tiada bintang utama. Tiada skor keserasian atau ramalan hubungan.',
      '14 முதன்மை நட்சத்திரங்கள் மட்டுமே ஒப்பிடப்படும். காலியிடத்தில் முதன்மை நட்சத்திரம் இல்லை. பொருத்த மதிப்பெண்ணோ உறவு பற்றிய கணிப்போ இல்லை.',
    ),
  };
}

export function pairYearLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    select: t('对照农历年', 'Compare lunar year', 'Banding tahun lunar', 'சந்திர ஆண்டை ஒப்பிடுக'),
    off: t('仅看本命', 'Natal only', 'Kelahiran sahaja', 'பிறப்பு மட்டும்'),
    clear: t('清除流年', 'Clear year', 'Kosongkan tahun', 'ஆண்டை நீக்கு'),
    title: t('流年夫妻宫', 'Annual Spouse', 'Pasangan tahunan', 'ஆண்டின் துணை இடம்'),
    natal: t('本命', 'Natal', 'Kelahiran', 'பிறப்பு'),
    year: t('流年', 'Annual', 'Tahunan', 'ஆண்டு'),
    life: t('流年命宫', 'Annual Life', 'Diri tahunan', 'ஆண்டின் வாழ்வு இடம்'),
    same: t('与本命同宫', 'Same natal position', 'Kedudukan asal sama', 'அதே பிறப்பு இடம்'),
    at: t('落在本命', 'At natal', 'Di tempat lahir', 'பிறப்பு இடம்'),
    before: t(
      '早于出生农历年。',
      'Before the lunar birth year.',
      'Sebelum tahun kelahiran lunar.',
      'பிறந்த சந்திர ஆண்டுக்கு முன்.',
    ),
    outside: t(
      '超出十二大限的年份范围。',
      'Beyond the twelve decade periods.',
      'Melebihi dua belas tempoh dekad.',
      'பன்னிரண்டு பத்தாண்டுக் காலங்களுக்கு அப்பால்.',
    ),
    invalid: t(
      '农历年份未定。',
      'Unresolved lunar year.',
      'Tahun lunar tidak pasti.',
      'சந்திர ஆண்டு உறுதியில்லை.',
    ),
    rule: t(
      '流年命宫在当年地支，逆排两宫为流年夫妻宫。对照落宫原有的主星，星不移动。虚岁从一岁起，农历正月初一加一。',
      'Annual Life follows the lunar year branch. Spouse is two branches back. Read the natal stars already there. Sui age starts at one and advances at Lunar New Year.',
      'Diri tahunan ikut cabang tahun lunar. Pasangan dua cabang ke belakang. Bintang asal kekal di tempatnya. Umur sui bermula pada satu dan bertambah pada Tahun Baru Cina.',
      'ஆண்டு வாழ்வு இடம் சந்திர ஆண்டின் கிளையில் அமையும். துணை இடம் இரண்டு கிளைகள் பின்னால். பிறப்பு நட்சத்திரங்கள் அதே இடத்தில் இருக்கும். சுய் வயது ஒன்றில் தொடங்கி சீனப் புத்தாண்டில் கூடும்.',
    ),
    range: t('可选农历年', 'Lunar year ranges', 'Julat tahun lunar', 'சந்திர ஆண்டு வரம்புகள்'),
    inspect: t(
      '查看夫妻宫三方四正',
      'Explore Spouse and related palaces',
      'Lihat Pasangan dan istana berkaitan',
      'துணை மற்றும் தொடர்புள்ள இடங்களைக் காண்க',
    ),
  };
}

export const pairZiweiChineseReport = {
  missing: {
    time: '出生时辰未知，暂时无法确定命宫和夫妻宫的位置。',
    lunar: '的农历生日还没确定，暂时排不出命盘。',
    rollover: '的闰月按所选规则排到了下一年，暂时无法确定该用哪个月。',
    context: '的出生资料不足，暂时排不出命盘。',
  },
  annualMissing: {
    time: '出生时辰未知，无法确定流年夫妻宫。',
    lunar: '农历生日还没确定，无法对照这一年。',
    rollover: '闰月跨年，出生月份还没确定，无法对照这一年。',
    context: '排盘资料不足，无法对照这一年。',
    outside: '这个年份超出了这张命盘的可选范围。',
    before: '这一年还没出生，无法对照。',
  },
  life: '命宫看怎么做决定。',
  spouse: '夫妻宫看两个人怎么相处。',
  related: '“三方四正”就是把这个宫和另三个宫一起看。顺数 4 格和 8 格是三合，6 格是对宫。',
  scope: '“无主星”只表示十四颗主星都不在这一格。星名方便对照原盘，不给婚配打分，也不预测结果。',
  annual: (year: number) => `农历 ${year} 年的流年夫妻宫与下列本命宫位在同一格。星曜仍按本命看。`,
} as const;
