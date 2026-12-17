import type { Locale } from '../data/repository';

const labels = {
  moreEvents: ['more', '项', 'lagi', 'மேலும்'],
  noRecord: ['No holiday recorded.', '未收录当天假期。', 'Tiada cuti direkodkan.', 'விடுமுறை பதிவு இல்லை.'],
  showDay: ['Show day details', '展开日期详情', 'Tunjuk butiran tarikh', 'நாள் விவரங்களைக் காட்டு'],
  hideDay: ['Hide day details', '收起日期详情', 'Sembunyikan butiran tarikh', 'நாள் விவரங்களை மறை'],
  expandNav: ['Expand navigation', '展开导航', 'Kembangkan navigasi', 'வழிசெலுத்தலை விரி'],
  collapseNav: ['Collapse navigation', '折叠导航', 'Kecilkan navigasi', 'வழிசெலுத்தலைச் சுருக்கு'],
  previousWeek: ['Previous week', '上周', 'Minggu sebelumnya', 'முந்தைய வாரம்'],
  nextWeek: ['Next week', '下周', 'Minggu seterusnya', 'அடுத்த வாரம்'],
  previousYear: ['Previous year', '上一年', 'Tahun sebelumnya', 'முந்தைய ஆண்டு'],
  nextYear: ['Next year', '下一年', 'Tahun seterusnya', 'அடுத்த ஆண்டு'],
  partial: ['Partial holiday coverage', '假期数据不完整', 'Liputan cuti separa', 'பகுதி விடுமுறைத் தகவல்'],
  unknown: [
    'Unverified holiday coverage',
    '假期范围未核实',
    'Liputan cuti belum disahkan',
    'சரிபார்க்கப்படாத விடுமுறைத் தகவல்',
  ],
  calendar: ['Calendar', '日历', 'Kalendar', 'நாட்காட்டி'],
  holidays: ['Holidays', '假期', 'Cuti', 'விடுமுறை'],
  planner: ['Long weekends', '长周末规划', 'Hujung minggu panjang', 'நீண்ட வார இறுதி'],
  almanac: ['Almanac', '历书', 'Almanak', 'பஞ்சாங்கம்'],
  sky: ['Astronomy', '天文日历', 'Astronomi', 'வானியல்'],
  layers: ['Calendar layers', '日历图层', 'Lapisan kalendar', 'நாட்காட்டி அடுக்குகள்'],
  festivals: ['Festivals', '文化节日', 'Perayaan', 'விழாக்கள்'],
  week: ['Week', '周', 'Minggu', 'வாரம்'],
  view: ['View', '视图', 'Paparan', 'காட்சி'],
  theme: ['Dark mode', '深色模式', 'Mod gelap', 'இருண்ட பயன்முறை'],
  menu: ['Navigation', '导航', 'Navigasi', 'வழிசெலுத்தல்'],
  compare: ['Compare SG / MY', '新马对比', 'Banding SG / MY', 'SG / MY ஒப்பிடு'],
  upcoming: ['Upcoming holidays', '即将到来的假期', 'Cuti akan datang', 'வரும் விடுமுறைகள்'],
  empty: [
    'No more dates in the available data.',
    '现有数据中没有更多日期。',
    'Tiada lagi tarikh dalam data tersedia.',
    'உள்ள தரவில் மேலும் தேதிகள் இல்லை.',
  ],
  days: ['Days away', '距今（天）', 'Hari lagi', 'மீதமுள்ள நாட்கள்'],
  leave: ['Leave needed', '需请假', 'Cuti diperlukan', 'தேவையான விடுப்பு'],
  rest: ['Days off', '连休天数', 'Hari rehat', 'ஓய்வு நாட்கள்'],
  weekend: ['Weekend', '周休日', 'Hujung minggu', 'வார இறுதி'],
  planNote: [
    'Verified holidays with up to one day of leave. Check your work schedule. No replacement days assumed.',
    '按已核实的假期和最多一天年假计算。请核对个人排班，未推算补假。',
    'Cuti disahkan dengan sehingga satu hari cuti tahunan. Semak jadual kerja. Tiada andaian cuti ganti.',
    'உறுதியான விடுமுறைகளுடன் அதிகபட்சம் ஒரு நாள் விடுப்பு. வேலை அட்டவணையைச் சரிபார்க்கவும். மாற்று விடுமுறை ஊகிக்கப்படவில்லை.',
  ],
  more: ['Full day details', '完整日期详情', 'Butiran hari', 'முழு நாள் விவரங்கள்'],
  dates: ['Other calendars', '其他历法', 'Kalendar lain', 'மற்ற நாட்காட்டிகள்'],
  previous: ['Previous', '上一个', 'Sebelumnya', 'முந்தைய'],
  next: ['Next', '下一个', 'Seterusnya', 'அடுத்த'],
  malaysia: ['Malaysia', '马来西亚', 'Malaysia', 'மலேசியா'],
  singapore: ['Singapore', '新加坡', 'Singapura', 'சிங்கப்பூர்'],
  layout: ['Desktop layout', '桌面布局', 'Susun atur desktop', 'டெஸ்க்டாப் தளவமைப்பு'],
  layoutFull: ['Full workspace', '完整三栏', 'Ruang kerja penuh', 'முழு பணியிடம்'],
  layoutCompact: ['Compact navigation', '收窄导航', 'Navigasi ringkas', 'சுருக்கிய வழிசெலுத்தல்'],
  layoutFocus: ['Calendar focus', '专注日历', 'Fokus kalendar', 'நாட்காட்டி கவனம்'],
} satisfies Record<string, [string, string, string, string]>;
function dictionary(index: 0 | 1 | 2 | 3) {
  return Object.fromEntries(Object.entries(labels).map(([key, values]) => [key, values[index]])) as Record<
    keyof typeof labels,
    string
  >;
}
const translations = { en: dictionary(0), 'zh-Hans': dictionary(1), ms: dictionary(2), ta: dictionary(3) };
export function words(locale: Locale) {
  return translations[locale];
}
