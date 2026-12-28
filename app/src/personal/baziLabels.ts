import type { Locale } from '../data/repository';
import { almanacFields, almanacNames } from '../messages/almanac';
import { tr } from './common';
import type { Pillar } from './protocol';

export function baziLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const names = [
    t(...almanacFields.year),
    t(...almanacFields.month),
    t(...almanacFields.day),
    t('时柱', 'Hour', 'Jam', 'மணி'),
  ];
  function reason(p: Pillar, id: number) {
    if (!('unavailable' in p)) return '';
    switch (p.unavailable) {
      case 'context':
        return t(
          '缺少排盘依据，暂无法确定。',
          'The data needed for this pillar is missing.',
          'Data untuk tiang ini tidak tersedia.',
          'இந்தத் தூணுக்குத் தேவையான தரவு இல்லை.',
        );
      case 'boundary':
        if (id >= 2)
          return t(
            '真太阳时接近日界或时辰分界，暂无法确定。',
            'Apparent solar time is too close to a day or hour change.',
            'Waktu suria terlalu hampir dengan perubahan hari atau jam.',
            'சூரிய நேரம் நாள் அல்லது மணியின் எல்லையில் உள்ளது.',
          );
        return t(
          `接近交节，${names[id]}暂无法确定。`,
          `The time overlaps a solar term change. The ${names[id]!.toLowerCase()} pillar is uncertain.`,
          `Waktu bertindih dengan perubahan jieqi. Tiang ${names[id]!.toLowerCase()} tidak pasti.`,
          `சூரியப் பருவம் மாறும் நேரத்தால் ${names[id]}த் தூணை உறுதிப்படுத்த முடியவில்லை.`,
        );
      case 'time':
        return id === 3
          ? t(
              '时辰未知，无法确定时柱。',
              'The hour pillar needs a known time.',
              'Tiang jam memerlukan waktu yang diketahui.',
              'நேரம் தெரியாததால் மணித் தூணைக் கணிக்க முடியவில்லை.',
            )
          : t(
              '时辰未知，按晚子时换日无法确定日柱。',
              'Without a time, the day could change under the 23:00 rule.',
              'Tanpa waktu, hari mungkin berubah mengikut peraturan pukul 23:00.',
              'நேரம் தெரியாததால் 23:00 விதிப்படி நாள் மாறக்கூடும்.',
            );
    }
  }
  return {
    names,
    reason,
    solarGap: t('临界未定', 'Clock boundary', 'Sempadan masa', 'நேர எல்லை'),
    gaps: {
      time: t('时辰未知', 'Time unknown', 'Masa tiada', 'நேரம் தெரியவில்லை'),
      boundary: t('交节未定', 'Near jie', 'Dekat jie', 'ஜியே அருகில்'),
      context: t('资料不足', 'No data', 'Tiada data', 'தரவு இல்லை'),
    },
    caption: t('八字四柱', 'BaZi · Four Pillars', 'BaZi · Empat tiang', 'பா ஸி · நான்கு தூண்கள்'),
    hint: t(
      '选择一柱查看详情',
      'Select a pillar for details',
      'Pilih tiang untuk butiran',
      'விவரங்களுக்குத் தூணைத் தேர்ந்தெடுக்கவும்',
    ),
    table: t('表格', 'Table', 'Jadual', 'அட்டவணை'),
    list: t('列表', 'List', 'Senarai', 'பட்டியல்'),
    selected: t('已选', 'Selected', 'Dipilih', 'தேர்வு'),
    previous: t('上一柱', 'Previous pillar', 'Tiang sebelumnya', 'முந்தைய தூண்'),
    next: t('下一柱', 'Next pillar', 'Tiang seterusnya', 'அடுத்த தூண்'),
    stem: t('天干', 'Stem', 'Batang', 'தண்டு'),
    branch: t('地支', 'Branch', 'Cabang', 'கிளை'),
    master: t('日主', 'Day master', 'Tuan hari', 'நாள் அதிபதி'),
    back: t(
      '返回所选柱',
      'Back to selected pillar',
      'Kembali ke tiang pilihan',
      'தேர்ந்தெடுத்த தூணுக்குத் திரும்பு',
    ),
    element: t('天干五行', 'Stem element', 'Unsur batang', 'தண்டின் தனிமம்'),
    elements: almanacNames.elements.map((label) => t(...label)),
    relation: t('十神', 'Ten Gods', 'Sepuluh dewa', 'பத்து தெய்வங்கள்'),
    // Stable names for the research enum, in protocol order.
    gods: [
      t('比肩', 'Peer', 'Rakan sebaya', 'இணை'),
      t('劫财', 'Rob Wealth', 'Perebut kekayaan', 'செல்வப் போட்டி'),
      t('食神', 'Eating God', 'Dewa makanan', 'உணவுக் கடவுள்'),
      t('伤官', 'Hurting Officer', 'Pencabar pegawai', 'அதிகாரிக்கு எதிர்ப்பு'),
      t('偏财', 'Indirect Wealth', 'Kekayaan tidak langsung', 'மறைமுகச் செல்வம்'),
      t('正财', 'Direct Wealth', 'Kekayaan langsung', 'நேரடிச் செல்வம்'),
      t('七杀', 'Seven Killings', 'Tujuh pembunuhan', 'ஏழு கொலைகள்'),
      t('正官', 'Direct Officer', 'Pegawai langsung', 'நேரடி அதிகாரி'),
      t('偏印', 'Indirect Resource', 'Sumber tidak langsung', 'மறைமுக வளம்'),
      t('正印', 'Direct Resource', 'Sumber langsung', 'நேரடி வளம்'),
    ],
    basis: t('起时日干', 'Hour based on', 'Asas jam', 'மணியின் அடிப்படை'),
    noMaster: t('日主未定', 'Day master unknown', 'Tuan hari tidak pasti', 'நாள் அதிபதி தெரியவில்லை'),
    method: t('排盘方法', 'Chart method', 'Kaedah carta', 'கணிப்பு முறை'),
    rules: [
      t(
        '以立春交节时刻换年，每六十年一轮。',
        'The year changes at Li Chun, the start of spring, in a 60-year cycle.',
        'Tahun bertukar pada saat Li Chun dalam kitaran 60 tahun.',
        'லி சுன் பருவம் தொடங்கும்போது ஆண்டு மாறும். ஒரு சுழற்சி 60 ஆண்டுகள்.',
      ),
      t(
        '月支从立春的寅月起，每逢十二节之一换月。月干取决于年干。',
        'The Yin month starts at Li Chun. Each of twelve jie starts a month. Its stem depends on the year stem.',
        'Bulan Yin bermula pada Li Chun. Setiap satu daripada 12 jie memulakan bulan. Batangnya bergantung pada batang tahun.',
        'லி சுனில் யின் மாதம் தொடங்கும். பன்னிரண்டு ஜியே ஒவ்வொன்றிலும் மாதம் மாறும். ஆண்டின் தண்டு மாதத் தண்டை நிர்ணயிக்கும்.',
      ),
      t(
        '以 2000 年 1 月 7 日为甲子日，六十日一轮。日干称为日主。',
        'The 60-day cycle uses 7 Jan 2000 as Jia Zi. The day stem is the day master.',
        'Kitaran 60 hari menggunakan 7 Jan 2000 sebagai Jia Zi. Batang hari ialah tuan hari.',
        '60 நாள் சுழற்சியில் 7 ஜனவரி 2000 ஜியா ஸி நாள். நாளின் தண்டு நாள் அதிபதி.',
      ),
      t(
        '每个时辰占两小时。子时从 23:00 到次日 01:00，时干由所用日干和时支决定。',
        'Each branch spans two hours. Zi runs from 23:00 to 01:00. The chosen day stem and hour branch give the hour stem.',
        'Setiap cabang meliputi dua jam. Zi bermula pada 23:00 hingga 01:00. Batang hari pilihan dan cabang jam menentukan batang jam.',
        'ஒவ்வொரு கிளைக்கும் இரண்டு மணி நேரம். ஸி 23:00 முதல் 01:00 வரை. நாள் தண்டும் மணிக் கிளையும் மணித் தண்டைத் தீர்மானிக்கும்.',
      ),
    ],
    late: [
      t(
        '23:00 后，日柱与起时日干仍用当天，午夜换日。',
        'From 23:00, both the day and hour use the current date until midnight.',
        'Dari 23:00 hingga tengah malam, hari dan jam menggunakan tarikh semasa.',
        '23:00 முதல் நள்ளிரவு வரை நாளும் மணியும் அதே தேதியைப் பயன்படுத்தும்.',
      ),
      t(
        '23:00 后，日柱仍用当天，时干按次日起算。',
        'From 23:00, only the hour stem uses the next day.',
        'Mulai 23:00, hanya batang jam menggunakan hari berikutnya.',
        '23:00 முதல் மணித் தண்டு மட்டும் அடுத்த நாளைப் பயன்படுத்தும்.',
      ),
      t(
        '从 23:00 起，日柱和时干都按次日计算。',
        'From 23:00, the day and hour stem both use the next day.',
        'Mulai 23:00, hari dan batang jam menggunakan hari berikutnya.',
        '23:00 முதல் நாளும் மணித் தண்டும் அடுத்த நாளைப் பயன்படுத்தும்.',
      ),
    ],
    comparison: t(
      '十神只比较天干与日主的五行、阴阳关系。',
      'Ten Gods compares the element and polarity of visible stems with the day master.',
      'Sepuluh dewa membandingkan unsur dan polariti batang yang kelihatan dengan tuan hari.',
      'பத்து தெய்வங்கள் என்பது வெளிப்படும் தண்டுகளின் தனிமத்தையும் யின்–யாங் தன்மையையும் நாள் அதிபதியுடன் ஒப்பிடுகிறது.',
    ),
    evidence: t('节气依据', 'Solar term evidence', 'Rujukan jieqi', 'சூரியப் பருவ ஆதாரம்'),
    bounds: t(
      '交节时刻统一按 UTC+8 显示，可能与出生地钟表不同。前后约 20 分钟内，受影响的柱暂不显示。',
      'Terms use a fixed UTC+8 reference clock. Affected pillars are withheld within about 20 minutes of a change.',
      'Waktu jie menggunakan rujukan tetap UTC+8. Tiang yang terjejas tidak dipaparkan dalam lingkungan 20 minit sebelum atau selepas perubahan.',
      'ஜியே நேரங்கள் UTC+8 அடிப்படையில் உள்ளன. மாற்றத்திற்கு முன்பும் பின்பும் சுமார் 20 நிமிடங்களில் பாதிக்கப்படும் தூண்கள் காட்டப்படாது.',
    ),
    source: t(
      '干支对照采用香港天文台表 3–5。',
      'Stem and branch mappings follow Hong Kong Observatory tables 3–5.',
      'Padanan batang dan cabang mengikut jadual 3–5 Balai Cerap Hong Kong.',
      'தண்டு, கிளை இணைப்புகளுக்கு ஹாங்காங் வானிலை ஆய்வகத்தின் 3–5 அட்டவணைகள் பயன்படுகின்றன.',
    ),
  };
}
