import type { Locale } from '../data/repository';
import type { HourMark } from '../domain/day-hours';

// Printed-sheet headings: traditional Chinese-almanac name first, then en, ms, ta.
// Malay and Tamil have had no independent review (docs/TRANSLATION-REVIEW.md).
export const almanacFields = {
  year: ['年柱', 'Year', 'Tahun', 'ஆண்டு'],
  month: ['月柱', 'Month', 'Bulan', 'மாதம்'],
  day: ['日柱', 'Day', 'Hari', 'நாள்'],
  favour: ['宜', 'Activities', 'Digalakkan', 'செய்யலாம்'],
  avoid: ['忌', 'Avoid', 'Dielakkan', 'தவிர்க்கலாம்'],
  clash: ['冲煞', 'Clash', 'Pertembungan', 'முரண்பாடு'],
  hours: ['吉时', 'Lucky hours', 'Waktu bertuah', 'நல்ல நேரம்'],
  elements: ['五行', 'Five elements', 'Lima unsur', 'ஐந்து தனிமங்கள்'],
  nayin: ['纳音', 'Na Yin', 'Na Yin', 'நா யின்'],
  officer: ['建除十二神', 'Day officer', 'Pegawai hari', 'நாள் அதிகாரி'],
  mansion: ['二十八星宿', 'Lunar mansion', 'Rumah bulan', 'சந்திர மாளிகை'],
  deity: ['值神', 'Guardian', 'Dewa penjaga', 'காவல் தெய்வம்'],
  wealth: ['财神方位', 'Wealth deity', 'Dewa kekayaan', 'செல்வ தெய்வம்'],
  joy: ['喜神方位', 'Happiness deity', 'Dewa kegembiraan', 'மகிழ்ச்சி தெய்வம்'],
  fortune: ['福神方位', 'Fortune deity', 'Dewa nasib baik', 'அதிர்ஷ்ட தெய்வம்'],
  fetus: ['胎神占方', 'Tai Shen', 'Tai Shen', 'தை ஷென்'],
  pengzu: ['彭祖百忌', 'Daily taboos', 'Pantang harian', 'அன்றாடத் தவிர்ப்புகள்'],
} as const;
export type AlmanacField = keyof typeof almanacFields;
export const sheetLabels = {
  year: ['年', 'Year', 'Tahun', 'ஆண்டு'],
  lunar: ['农历', 'Lunar', 'Lunar', 'சந்திர'],
  stemBranch: ['日干支', 'Day stem-branch', 'Batang-cabang hari', 'நாளின் தண்டு-கிளை'],
  almanac: ['通胜', 'Tong Sheng', 'Tong Sheng', 'தொங் ஷெங்'],
  culture: ['多元文化与假期', 'Culture & holidays', 'Budaya & cuti', 'பண்பாடு & விடுமுறை'],
  hijri: ['伊斯兰历', 'Hijri (est.)', 'Hijrah (anggaran)', 'ஹிஜ்ரி (மதிப்பீடு)'],
  tamil: ['泰米尔历', 'Tamil', 'Tamil', 'தமிழ்'],
  saka: ['印度国定历', 'Saka', 'Saka', 'சக'],
  term: ['节气', 'Solar term', 'Istilah suria', 'சூரியப் பருவம்'],
  moon: ['月相', 'Moon phase', 'Fasa bulan', 'நிலாக் கட்டம்'],
  pending: ['待核实', 'Not verified yet', 'Belum disahkan', 'இன்னும் சரிபார்க்கப்படவில்லை'],
  missing: ['暂无资料', 'Unavailable', 'Tidak tersedia', 'கிடைக்கவில்லை'],
  unreviewed: [
    '传统参考，未经审核',
    'Traditional reference, not reviewed',
    'Rujukan tradisi, belum disemak',
    'மரபுக் குறிப்பு, மதிப்பாய்வு இல்லை',
  ],
  hourNotes: ['吉时注记', 'Hour notes', 'Nota waktu', 'நேரக் குறிப்புகள்'],
  hour: ['时辰', 'Hour', 'Waktu', 'நேரம்'],
  path: ['黄黑道', 'Path', 'Laluan', 'பாதை'],
  marks: ['注记', 'Marks', 'Tanda', 'குறிகள்'],
  yellow: ['黄道', 'Auspicious', 'Bertuah', 'நல்லது'],
  black: ['黑道', 'Inauspicious', 'Tidak bertuah', 'நல்லதல்ல'],
  nextHoliday: ['下一个假期', 'Next holiday', 'Cuti seterusnya', 'அடுத்த விடுமுறை'],
} as const;
type Label = readonly [string, string, string, string];
/** The sheet prints Chinese plus the reader's language; Chinese readers get English beside it. */
export const secondLocale = (locale: Locale) => (locale === 'zh-Hans' ? 'en' : locale);
export const second = (label: Label, locale: Locale) =>
  label[{ en: 1, ms: 2, ta: 3 }[secondLocale(locale)]] as string;

const officers = {
  jian: ['建', 'Jiàn'],
  chu: ['除', 'Chú'],
  man: ['满', 'Mǎn'],
  ping: ['平', 'Píng'],
  ding: ['定', 'Dìng'],
  zhi: ['执', 'Zhí'],
  po: ['破', 'Pò'],
  wei: ['危', 'Wēi'],
  cheng: ['成', 'Chéng'],
  shou: ['收', 'Shōu'],
  kai: ['开', 'Kāi'],
  bi: ['闭', 'Bì'],
} as const;
const deities = {
  'qing-long': ['青龙', 'Qīng Lóng'],
  'ming-tang': ['明堂', 'Míng Táng'],
  'tian-xing': ['天刑', 'Tiān Xíng'],
  'zhu-que': ['朱雀', 'Zhū Què'],
  'jin-kui': ['金匮', 'Jīn Guì'],
  'tian-de': ['天德', 'Tiān Dé'],
  'bai-hu': ['白虎', 'Bái Hǔ'],
  'yu-tang': ['玉堂', 'Yù Táng'],
  'tian-lao': ['天牢', 'Tiān Láo'],
  'xuan-wu': ['玄武', 'Xuán Wǔ'],
  'si-ming': ['司命', 'Sī Mìng'],
  'gou-chen': ['勾陈', 'Gōu Chén'],
} as const;
const directions = {
  north: ['北', 'north', 'utara', 'வடக்கு'],
  northeast: ['东北', 'northeast', 'timur laut', 'வடகிழக்கு'],
  east: ['东', 'east', 'timur', 'கிழக்கு'],
  southeast: ['东南', 'southeast', 'tenggara', 'தென்கிழக்கு'],
  south: ['南', 'south', 'selatan', 'தெற்கு'],
  southwest: ['西南', 'southwest', 'barat daya', 'தென்மேற்கு'],
  west: ['西', 'west', 'barat', 'மேற்கு'],
  northwest: ['西北', 'northwest', 'barat laut', 'வடமேற்கு'],
} as const;
const marks = {
  'day-hour': ['日建', 'Rì Jiàn'],
  'day-break': ['日破', 'Rì Pò'],
  harmony: ['日合', 'Rì Hé'],
  harm: ['日害', 'Rì Hài'],
  punishment: ['日刑', 'Rì Xíng'],
  horse: ['日马', 'Rì Mǎ'],
  salary: ['日禄', 'Rì Lù'],
  noble: ['天乙贵人', 'Tiān Yǐ Guì Rén'],
  office: ['天官贵人', 'Tiān Guān Guì Rén'],
  star: ['福星贵人', 'Fú Xīng Guì Rén'],
  joy: ['喜神', 'Xǐ Shén'],
  mismatch: ['五不遇', 'Wǔ Bú Yù'],
  'road-empty': ['路空', 'Lù Kōng'],
  void: ['旬空', 'Xún Kōng'],
} as const satisfies Record<HourMark, readonly [string, string]>;
export const almanacNames = { officers, deities, directions, marks };
