import type { Locale } from '../data/repository';
import { tr } from './common';

export function labels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('个人命盘', 'Personal charts', 'Carta peribadi', 'தனிப்பட்ட ஜாதகம்'),
    example: t('示例', 'Example', 'Contoh', 'மாதிரி'),
    edit: t('更换示例', 'Change example', 'Tukar contoh', 'மாதிரியை மாற்று'),
    end: t('结束', 'End', 'Tamat', 'முடி'),
    light: t('浅色模式', 'Light mode', 'Mod cerah', 'வெளிர் தோற்றம்'),
    dark: t('深色模式', 'Dark mode', 'Mod gelap', 'இருள் தோற்றம்'),
    review: t('核对出生资料', 'Review birth details', 'Semak butiran kelahiran', 'பிறப்பு விவரங்களைச் சரிபார்'),
    picker: t('选择示例', 'Choose an example', 'Pilih contoh', 'மாதிரியைத் தேர்வு செய்'),
    cases: [
      t('正月初一', 'Lunar New Year', 'Tahun Baru Cina', 'சீனப் புத்தாண்டு'),
      t('时辰未知', 'Unknown hour', 'Waktu tidak diketahui', 'நேரம் தெரியவில்லை'),
      t('晚子时', 'Late Zi hour', 'Lewat waktu Zi', 'பிந்தைய Zi நேரம்'),
      t('闰二月十五', 'Leap month 2, day 15', 'Bulan lompat 2, hari 15', 'அதிக மாதம் 2, நாள் 15'),
      t('农历日期存疑', 'Uncertain lunar date', 'Tarikh lunar tidak pasti', 'உறுதியற்ற சந்திரத் தேதி'),
      t('立春交节', 'Li Chun boundary', 'Peralihan Li Chun', 'லி சுன் எல்லை'),
    ],
    place: t('出生地', 'Birth region', 'Tempat lahir', 'பிறந்த இடம்'),
    areas: {
      SG: t('新加坡', 'Singapore', 'Singapura', 'சிங்கப்பூர்'),
      MY: t('马来西亚半岛', 'Peninsular Malaysia', 'Semenanjung Malaysia', 'தீபகற்ப மலேசியா'),
      EAST: t('东马', 'East Malaysia', 'Malaysia Timur', 'கிழக்கு மலேசியா'),
    } as Record<string, string>,
    zone: t('当地时区', 'Time zone', 'Zon waktu', 'நேர மண்டலம்'),
    date: t('公历生日', 'Gregorian date', 'Tarikh Masihi', 'கிரிகோரியன் தேதி'),
    time: t('出生时间', 'Local time', 'Waktu tempatan', 'உள்ளூர் நேரம்'),
    unknown: t('时辰未知', 'Unknown', 'Tidak diketahui', 'தெரியவில்லை'),
    pair: t('双人合盘', 'Compare', 'Banding', 'ஒப்பீடு'),
    bazi: t('八字', 'BaZi', 'BaZi', 'பா ஸி'),
    pillars: t('八字四柱', 'Four Pillars', 'Empat Tiang', 'நான்கு தூண்கள்'),
    ziwei: t('紫微斗数', 'Zi Wei Dou Shu', 'Zi Wei Dou Shu', 'ஸி வேய் தோவ் ஷு'),
    showBazi: t('查看示例八字', 'Calculate BaZi', 'Kira BaZi', 'பா ஸி கணக்கிடு'),
    showZiwei: t('查看示例命盘', 'Calculate Zi Wei', 'Kira Zi Wei', 'ஸி வேய் கணக்கிடு'),
    rule: t('晚子时规则', 'Late Zi rule', 'Kaedah lewat Zi', 'பிந்தைய Zi விதி'),
    leap: t('闰月规则', 'Leap month rule', 'Kaedah bulan lompat', 'அதிக மாத விதி'),
    policies: {
      bazi: [
        t(
          '日柱、时干均用当日',
          'Use civil date for both',
          'Tarikh semasa bagi kedua-duanya',
          'இரண்டுக்கும் அதே நாள்',
        ),
        t(
          '仅时干用次日',
          'Advance hour stem only',
          'Hari esok untuk batang jam sahaja',
          'மணித் தண்டுக்கு மட்டும் மறுநாள்',
        ),
        t('日柱、时干均用次日', 'Advance both', 'Hari esok bagi kedua-duanya', 'இரண்டுக்கும் மறுநாள்'),
      ],
      ziwei: [
        t('闰月按下月', 'Use next month', 'Guna bulan berikut', 'அடுத்த மாதம்'),
        t(
          '十五日后按下月',
          'Advance after day 15',
          'Bulan berikut selepas hari 15',
          '15ஆம் நாளுக்குப் பின் அடுத்த மாதம்',
        ),
        t('闰月按本月', 'Keep original month', 'Kekalkan bulan asal', 'அதே மாதம்'),
      ],
    },
    hourNeeded: t(
      '紫微斗数需要出生时辰。请选择时间已知的示例。',
      'Zi Wei needs a birth hour. Choose an example with a known time.',
      'Zi Wei memerlukan waktu lahir. Pilih contoh dengan waktu yang diketahui.',
      'ஸி வேய்க்கு பிறந்த நேரம் தேவை. நேரமுள்ள மாதிரியைத் தேர்வு செய்யவும்.',
    ),
    partial: t(
      '时辰未知，无法确定时柱。当天恰逢立春，只显示能确定的柱。',
      'No hour pillar is available. On Li Chun, only stable pillars are shown.',
      'Tiang jam tidak diketahui. Hanya tiang yang pasti dipaparkan pada Li Chun.',
      'மணித் தூண் தெரியவில்லை. லி சுன் நாளில் உறுதியான தூண்கள் மட்டும் தெரியும்.',
    ),
    boundary: t(
      '接近立春交节，年柱、月柱暂无法确定。',
      'Near Li Chun, the year and month pillars are uncertain.',
      'Tiang tahun dan bulan tidak pasti dekat peralihan Li Chun.',
      'லி சுன் அருகில் ஆண்டு, மாதத் தூண்கள் உறுதியில்லை.',
    ),
    lunar: t(
      '农历月份可能受冬至日期影响，暂不排紫微命盘。',
      'The solstice could change the lunar month. Zi Wei is unavailable.',
      'Solstis boleh mengubah bulan lunar. Carta Zi Wei tidak tersedia.',
      'குளிர்காலச் சூரியத் திருப்பம் சந்திர மாதத்தை மாற்றலாம். ஸி வேய் கிடைக்கவில்லை.',
    ),
    blocked: t(
      '当前规则无法确定命盘。请选择其他示例。',
      'The rules cannot resolve this chart. Choose another example.',
      'Kaedah ini tidak dapat menentukan carta. Pilih contoh lain.',
      'இந்த விதியில் கணக்கிட முடியவில்லை. வேறு மாதிரியைத் தேர்வு செய்யவும்.',
    ),
    privacy: t(
      '仅在本机计算。返回历书或结束时清除结果。',
      'Calculated on this device. Returning to the almanac or ending clears results.',
      'Dikira pada peranti ini. Kembali ke almanak atau tamat untuk memadam hasil.',
      'இந்தச் சாதனத்தில் மட்டும் கணக்கிடப்படும். திரும்பினாலோ முடித்தாலோ முடிவுகள் அழியும்.',
    ),
    scope: t(
      '模拟资料 · 传统历法研究，尚未经独立复核',
      'Synthetic examples · Traditional methods awaiting independent review',
      'Contoh rekaan · Kaedah tradisional belum disemak secara bebas',
      'மாதிரித் தரவு · மரபு முறைகள் தனியாகச் சரிபார்க்கப்படவில்லை',
    ),
    busy: t('正在本机排盘…', 'Calculating on device…', 'Mengira pada peranti…', 'சாதனத்தில் கணக்கிடுகிறது…'),
    cancel: t('取消', 'Cancel', 'Batal', 'ரத்துசெய்'),
    retry: t('重试', 'Retry', 'Cuba lagi', 'மீண்டும் முயல்'),
    fetch: t(
      '缺少排盘文件，请联网后重试。',
      'Chart files are missing. Reconnect and retry.',
      'Fail carta tiada. Sambung semula dan cuba lagi.',
      'கோப்புகள் இல்லை. இணையத்தில் இணைந்து மீண்டும் முயலவும்.',
    ),
    mismatch: t(
      '排盘文件版本不兼容，请结束并重新载入。',
      'Incompatible engine version. End and reload.',
      'Versi enjin tidak serasi. Tamatkan dan muat semula.',
      'பதிப்பு பொருந்தவில்லை. முடித்து மீண்டும் ஏற்றவும்.',
    ),
    failed: t(
      '排盘失败，请重试或返回历书。',
      'Calculation failed. Retry or return to the almanac.',
      'Pengiraan gagal. Cuba lagi atau kembali ke almanak.',
      'கணக்கீடு தோல்வி. மீண்டும் முயலவும் அல்லது திரும்பவும்.',
    ),
  };
}
