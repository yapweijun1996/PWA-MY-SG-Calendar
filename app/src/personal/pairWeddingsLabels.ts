import type { Locale } from '../data/repository';
import { tr } from './common';

export function pairWeddingsLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('婚期对比', 'Compare wedding dates', 'Bandingkan tarikh perkahwinan', 'திருமணத் தேதிகள் ஒப்பீடு'),
    search: t('按月筛选婚期', 'Search this month', 'Tapis bulan ini', 'இம்மாதத்தில் தேடு'),
    filterGuide: t(
      '用上方月历换月。结果按日期先后列出，不评吉凶，也不改变已选婚期。请另行确认休假和场地。',
      'Change months above. Matches stay in date order without ratings. Filters leave your shortlist unchanged. Check days off and venues separately.',
      'Tukar bulan di atas. Hasil mengikut tarikh tanpa penarafan. Senarai pilihan tidak berubah. Sahkan cuti dan tempat secara berasingan.',
      'மேலே மாதத்தை மாற்றலாம். மதிப்பீடின்றி நாள் வரிசையில் காட்டப்படும். தேர்ந்த தேதிகள் மாறாது. விடுமுறையையும் மண்டப வசதியையும் சரிபார்க்கவும்.',
    ),
    dayType: t('想看哪些日子', 'Days to include', 'Pilihan hari', 'விரும்பும் நாட்கள்'),
    days: {
      all: t('整月', 'All days', 'Semua hari', 'எல்லா நாட்களும்'),
      weekday: t(
        '工作日（周一至周五）',
        'Weekdays (Mon–Fri)',
        'Hari bekerja (Isnin–Jumaat)',
        'வார நாட்கள் (திங்கள்–வெள்ளி)',
      ),
      weekend: t(
        '周末（周六、周日）',
        'Weekend (Sat–Sun)',
        'Hujung minggu (Sabtu–Ahad)',
        'வார இறுதி (சனி–ஞாயிறு)',
      ),
      friSat: t('周五、周六', 'Friday and Saturday', 'Jumaat dan Sabtu', 'வெள்ளியும் சனியும்'),
      sat: t('只看周六', 'Saturday only', 'Sabtu sahaja', 'சனி மட்டும்'),
      sun: t('只看周日', 'Sunday only', 'Ahad sahaja', 'ஞாயிறு மட்டும்'),
    },
    away: t(
      '家人每周不便的日子',
      'Family unavailable on',
      'Keluarga tidak lapang',
      'குடும்பத்திற்கு வசதியில்லாத நாள்',
    ),
    any: t('不限', 'Any', 'Tiada had', 'வரம்பில்லை'),
    tradition: t(
      '日柱对照（选填）',
      'Day-pillar links (optional)',
      'Kaitan tiang hari (pilihan)',
      'நாள் தூண் உறவுகள் (விருப்பம்)',
    ),
    either: t(
      '至少一方有合、冲、刑或害',
      'A listed link for either person',
      'Kaitan untuk sekurang-kurangnya seorang',
      'குறைந்தது ஒருவருக்கு உறவு',
    ),
    both: t(
      '双方各有至少一种关系',
      'A listed link for each person',
      'Kaitan untuk kedua-duanya',
      'இருவருக்கும் ஏதேனும் உறவு',
    ),
    none: t(
      '双方都已知且都未见关系',
      'Both known, neither linked',
      'Kedua-duanya diketahui, tiada kaitan',
      'இருவரின் தூண்களும் தெரியும், உறவு இல்லை',
    ),
    specific: t('至少一方', 'Either person', 'Salah seorang', 'ஏதேனும் ஒருவர்'),
    results: t('符合条件的日期', 'Dates matching the filters', 'Tarikh yang sepadan', 'பொருந்தும் தேதிகள்'),
    noneFound: t(
      '这个月没有符合条件的日期。可以换个月份或放宽筛选。',
      'No matches. Try another month or fewer filters.',
      'Tiada padanan. Cuba bulan lain atau kurangkan penapis.',
      'பொருத்தம் இல்லை. மாதத்தை மாற்றவும் அல்லது வடிகட்டிகளைக் குறைக்கவும்.',
    ),
    reset: t('清除筛选', 'Reset filters', 'Kosongkan penapis', 'வடிகட்டிகளை நீக்கு'),
    add: t('加入对比', 'Add to compare', 'Tambah', 'சேர்க்கவும்'),
    more: t('展开本月全部结果', 'Show all matching dates', 'Tunjukkan semua padanan', 'அனைத்தையும் காட்டு'),
    fewer: t('收起结果', 'Show fewer dates', 'Tunjukkan kurang', 'குறைவாகக் காட்டு'),
    unknown: t(
      '日柱未定的一方不能参与关系筛选，也不能当作没有关系。',
      'An unknown pillar cannot establish a link or its absence.',
      'Tiang belum pasti tidak mengesahkan ada atau tiada kaitan.',
      'தூண் தெரியாவிட்டால் உறவு இருப்பதையும் இல்லாததையும் உறுதி செய்ய முடியாது.',
    ),
    conflict: t(
      '与家人不便的日子重合',
      'Family schedule conflict',
      'Bertembung dengan jadual keluarga',
      'குடும்பத்துக்கு வசதியில்லாத நாள்',
    ),
    household: t(
      '两家先确认',
      'Ask both families',
      'Semak dengan kedua-dua keluarga',
      'இரு குடும்பங்களிடமும் கேளுங்கள்',
    ),
    plans: {
      weekday: t(
        '谁需要请假？来回车程够不够时间？',
        'Who needs leave or more travel time?',
        'Siapa perlu cuti atau masa perjalanan tambahan?',
        'யாருக்கு விடுப்பு அல்லது கூடுதல் பயண நேரம் தேவை?',
      ),
      fri: t(
        '两家周五都方便吗？外地亲友何时能到？',
        'Can both families attend on Friday? When can visitors arrive?',
        'Kedua-dua keluarga lapang pada Jumaat? Bila tetamu luar boleh tiba?',
        'இரு குடும்பங்களுக்கும் வெள்ளி வசதியா? வெளியூர் உறவினர் எப்போது வரலாம்?',
      ),
      sat: t(
        '谁会提前一晚到？接送和住宿怎么安排？',
        'Who might arrive the night before and need a ride or a room?',
        'Siapa tiba malam sebelumnya dan perlukan pengangkutan atau bilik?',
        'முந்தைய இரவு வருபவர்களுக்கு வாகனமோ அறையோ தேவையா?',
      ),
      sun: t(
        '周一要上班或上学的亲友，最晚几点要回程？',
        'When must guests leave for work or school on Monday?',
        'Bila tetamu yang bekerja atau bersekolah Isnin perlu pulang?',
        'திங்களன்று வேலை அல்லது பள்ளி உள்ளவர்கள் எப்போது கிளம்ப வேண்டும்?',
      ),
    },
    guide: t(
      '可跨月选 3 个公历日期，再点一次取消。按日期先后排列。',
      'Choose up to three Gregorian dates across months. Select again to remove. Dates appear in calendar order.',
      'Pilih sehingga tiga tarikh Masihi merentas bulan. Pilih semula untuk membuangnya. Tarikh mengikut urutan kalendar.',
      'வெவ்வேறு மாதங்களில் மூன்று கிரிகோரியன் தேதிகள் வரை தேர்ந்தெடுக்கலாம். நீக்க மீண்டும் அழுத்தவும். தேதிகள் கால வரிசையில் உள்ளன.',
    ),
    full: t(
      '已选满，先移除一个日期再选。',
      'Remove a date before adding another.',
      'Buang satu tarikh sebelum menambah lagi.',
      'வேறு தேதியைச் சேர்க்க ஒன்றை நீக்கவும்.',
    ),
    empty: t('尚未选择婚期。', 'No dates selected.', 'Belum memilih tarikh.', 'தேதிகள் தேர்ந்தெடுக்கப்படவில்லை.'),
    chosen: t('已选', 'Selected', 'Dipilih', 'தேர்வு'),
    remove: t('移除', 'Remove', 'Buang', 'நீக்கு'),
    inspect: t('看当天详情', 'View day', 'Lihat hari', 'நாள் விவரம்'),
    current: t('当前查看', 'In view', 'Sedang dilihat', 'தற்போதைய பார்வை'),
    pillar: t('当天日柱', 'Day pillar', 'Tiang hari', 'நாள் தூண்'),
    noLinks: t('没看到合、冲、刑或害。', 'No listed link', 'Tiada kaitan tersenarai', 'பட்டியலில் உறவு இல்லை'),
    omitted: t(
      '仅列范围内不重复的前三个有效日期。',
      'Showing only the first three distinct valid dates in range.',
      'Hanya tiga tarikh sah pertama yang berbeza dalam julat dipaparkan.',
      'வரம்புக்குள் வரும் முதல் மூன்று வெவ்வேறு சரியான தேதிகள் மட்டுமே காட்டப்படும்.',
    ),
    note: t(
      '日柱是代表一天的两个字。这里把婚期的日柱和两人出生那天的日柱分别对照。合、冲、刑、害是传统说法，不能据此判断哪天更适合结婚。',
      'Compare the date’s two-character day pillar with each birth day pillar. Traditional combinations, clashes, punishment and harm are shown for reference. They do not rate wedding dates.',
      'Bandingkan tiang hari tarikh ini dengan tiang hari kelahiran masing-masing. Gabungan, pertembungan, Xing dan Hai hanya rujukan tradisi. Tiada penarafan tarikh.',
      'தேதியின் நாள் தூணை இருவரின் பிறந்த நாள் தூண்களுடன் தனித்தனியே ஒப்பிடுகிறோம். இணைவு, மோதல், சிங், ஹாய் ஆகியவை மரபு வழிக் குறிப்புகள். தேதிகளுக்குத் தரவரிசை இல்லை.',
    ),
  };
}
