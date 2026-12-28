import type { Locale } from '../data/repository';
import { tr } from './common';

export function timelineLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '流年 · 流月 · 流日',
      'Year, month and day transits',
      'Kitaran tahun, bulan dan hari',
      'ஆண்டு, மாதம், நாள் சுழற்சிகள்',
    ),
    short: t('流年时间轴', 'Timeline', 'Garis masa', 'காலவரிசை'),
    date: t('查看公历日期', 'Gregorian date', 'Tarikh Masihi', 'கிரிகோரியன் தேதி'),
    today: t('今天', 'Today', 'Hari ini', 'இன்று'),
    step: t('公历步长', 'Calendar step', 'Langkah kalendar', 'நாட்காட்டி இடைவெளி'),
    units: [
      t('年', 'Year', 'Tahun', 'ஆண்டு'),
      t('月', 'Month', 'Bulan', 'மாதம்'),
      t('日', 'Day', 'Hari', 'நாள்'),
    ],
    rows: [
      t('流年', 'Year', 'Tahun', 'ஆண்டு'),
      t('流月', 'Month', 'Bulan', 'மாதம்'),
      t('流日', 'Day', 'Hari', 'நாள்'),
    ],
    lunar: t('农历', 'Lunar', 'Lunar', 'சந்திர தேதி'),
    at: t('命宫落在', 'Life in', 'Diri di', 'வாழ்வு இடம்'),
    unavailable: t('资料未定', 'Unavailable', 'Tiada data', 'தரவு கிடைக்கவில்லை'),
    invalid: t(
      '请选择范围内的公历日期',
      'Choose a Gregorian date in range',
      'Pilih tarikh dalam julat',
      'வரம்பிற்குள் தேதியைத் தேர்வு செய்க',
    ),
    failed: t(
      '该日期缺少计算依据。',
      'Date data unavailable.',
      'Data tarikh tiada.',
      'தேதி விவரம் கிடைக்கவில்லை.',
    ),
    outside: t(
      '超出本盘十二大限范围。',
      'Outside the twelve decade periods.',
      'Di luar dua belas tempoh dekad.',
      'பன்னிரண்டு பத்தாண்டுக் காலங்களுக்கு வெளியே.',
    ),
    leap: t(
      '生月或查询月为闰月，流月和流日宫位暂不定。',
      'Leap birth or target month. Month and day palaces are unresolved.',
      'Bulan lahir atau pilihan ialah bulan lompat. Istana bulan dan hari belum pasti.',
      'பிறந்த மாதம் அல்லது தேர்ந்த மாதம் அதிக மாதம். மாத, நாள் இடங்கள் உறுதியில்லை.',
    ),
    bazi: t(
      '八字按新加坡民用时间正午取柱，立春换年，交节换月。十神对照本命日主。',
      'BaZi uses noon in Singapore, with years starting at Li Chun and months at jie. Ten Gods refer to the natal day master.',
      'BaZi ikut tengah hari Singapura. Tahun bertukar pada Li Chun dan bulan pada jie. Sepuluh Dewa merujuk tuan hari kelahiran.',
      'பா ஸி சிங்கப்பூர் நண்பகல் நேரப்படி. லி சுன்னில் ஆண்டும் ஜியேவில் மாதமும் மாறும். பத்து உறவுகள் பிறந்த நாள் அதிபதியைச் சாரும்.',
    ),
    ziwei: t(
      '紫微以农历正月初一换年，斗君起正月，流月宫起初一。可点按查看本命宫位。',
      'Zi Wei starts the year at Lunar New Year, month one at Dou Jun and day one at the month palace. Select a natal palace to inspect it.',
      'Tahun Zi Wei bermula pada Tahun Baru Cina, bulan pertama di Dou Jun dan hari pertama di istana bulan. Pilih istana kelahiran untuk melihatnya.',
      'ஸி வேய் ஆண்டு சீனப் புத்தாண்டில் தொடங்கும். முதல் மாதம் டோ ஜுன்னிலும் முதல் நாள் மாத இடத்திலும் தொடங்கும். பிறப்பு இடத்தைத் தேர்ந்தெடுக்கலாம்.',
    ),
  };
}
