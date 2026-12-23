import type { Locale } from '../data/repository';
import type { HourMark } from '../domain/day-hours';

// Printed-sheet headings: traditional Chinese-almanac name first, then en, ms, ta.
// Malay and Tamil have had no independent review (docs/TRANSLATION-REVIEW.md).
export const almanacFields = {
  year: ['年柱', 'Year', 'Tahun', 'ஆண்டு'],
  month: ['月柱', 'Month', 'Bulan', 'மாதம்'],
  day: ['日柱', 'Day', 'Hari', 'நாள்'],
  favour: ['宜', 'Suitable', 'Digalakkan', 'செய்யலாம்'],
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
  good: ['吉神', 'Good spirits', 'Roh baik', 'நல்ல தேவர்கள்'],
  bad: ['凶神', 'Bad spirits', 'Roh buruk', 'தீய தேவர்கள்'],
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
  tamilVakya: ['泰米尔历·传统', 'Tamil, Vakya', 'Tamil, Vakya', 'தமிழ், வாக்கியம்'],
  tamilModern: ['泰米尔历·现代', 'Tamil, modern', 'Tamil, moden', 'தமிழ், திருக்கணிதம்'],
  oneDay: ['或差一天', 'may be one day off', 'mungkin beza sehari', 'ஒரு நாள் மாறலாம்'],
  tamilMethod: ['泰米尔历算法', 'Tamil calendar method', 'Kaedah kalendar Tamil', 'தமிழ் நாட்காட்டி முறை'],
  tithiVakya: ['印度阴历日·传统', 'Tithi, Vakya', 'Tithi, Vakya', 'திதி, வாக்கியம்'],
  tithiModern: ['印度阴历日·现代', 'Tithi, modern', 'Tithi, moden', 'திதி, திருக்கணிதம்'],
  starVakya: ['印度星宿·传统', 'Nakshatra, Vakya', 'Nakshatra, Vakya', 'நட்சத்திரம், வாக்கியம்'],
  starModern: ['印度星宿·现代', 'Nakshatra, modern', 'Nakshatra, moden', 'நட்சத்திரம், திருக்கணிதம்'],
  moonNote: [
    '印度阴历日（Tithi）和印度星宿（Nakshatra）列出所选地区首府日出时的那一个，以及它结束的时间；印度星宿共 27 个，和中国二十八星宿不同。传统时间与印刷历书通常只差几分钟，有些历书会差二十多分钟。接近日出时换日的，请看印刷历书。',
    'Tithi (lunar day) and nakshatra (one of 27 star divisions) are the ones current at sunrise in the capital of the region, with the time each ends. They are not the Chinese lunar mansions. Vakya times are usually within minutes of a printed almanac, but some almanacs differ by more than 20 minutes. If a change falls close to sunrise, check a printed almanac.',
    'Tithi (hari lunar) dan nakshatra (satu daripada 27 bahagian bintang) ialah yang berlaku ketika matahari terbit di ibu negeri, dengan waktu tamatnya. Kedua-duanya bukan rumah bulan Cina. Waktu Vakya biasanya berbeza beberapa minit daripada almanak bercetak, tetapi sesetengah almanak berbeza lebih 20 minit. Jika pertukaran berlaku hampir waktu matahari terbit, semak almanak bercetak.',
    'தலைநகரில் சூரிய உதயத்தின் போது உள்ள திதியும் நட்சத்திரமும், அவை முடியும் நேரமும் தரப்படுகின்றன. இவை சீன சந்திர மாளிகைகள் அல்ல. வாக்கிய நேரங்கள் அச்சிட்ட பஞ்சாங்கத்திலிருந்து பொதுவாகச் சில நிமிடங்களே மாறும்; சில பஞ்சாங்கங்களில் 20 நிமிடங்களுக்கு மேல் மாறலாம். உதயத்திற்கு அருகில் மாற்றம் இருந்தால் அச்சிட்ட பஞ்சாங்கத்தைப் பார்க்கவும்.',
  ],
  tamilNote: [
    '自行计算，不是印刷历书。传统（Vakya）用固定的月长；现代用太阳的真实位置。太阳在所选地区首府日落前换宫，当天就是初一。两种结果相同时只列一行。节日请以官方公告为准。',
    'Calculated here, not copied from a printed almanac. Vakya uses fixed month lengths; the modern method uses the real position of the Sun. A month starts on the day the Sun changes sign before sunset in the capital of the region. When both agree, one line shows. Follow official notices for festivals.',
    'Dikira di sini, bukan disalin daripada almanak bercetak. Vakya menggunakan panjang bulan tetap; kaedah moden menggunakan kedudukan sebenar Matahari. Bulan bermula pada hari Matahari bertukar rasi sebelum matahari terbenam di ibu negeri. Jika kedua-duanya sama, satu baris dipaparkan. Ikut notis rasmi untuk perayaan.',
    'இங்கே கணிக்கப்பட்டது; அச்சிட்ட பஞ்சாங்கத்திலிருந்து எடுக்கப்படவில்லை. வாக்கியம் நிலையான மாத நீளங்களையும், திருக்கணிதம் சூரியனின் உண்மை நிலையையும் பயன்படுத்துகின்றன. தலைநகரில் சூரியன் மறைவதற்கு முன் ராசி மாறினால் அன்றே மாதம் தொடங்கும். இரண்டும் ஒன்றானால் ஒரு வரி மட்டும். விழாக்களுக்கு அதிகாரபூர்வ அறிவிப்பைப் பின்பற்றவும்.',
  ],
  saka: ['印度国定历', 'Saka', 'Saka', 'சக'],
  term: ['节气', 'Solar term', 'Istilah suria', 'சூரியப் பருவம்'],
  moon: ['月相', 'Moon phase', 'Fasa bulan', 'நிலாக் கட்டம்'],
  missing: ['暂无资料', 'Unavailable', 'Tidak tersedia', 'கிடைக்கவில்லை'],
  unreviewed: [
    '传统参考，未经审核',
    'Traditional reference, not reviewed',
    'Rujukan tradisi, belum disemak',
    'மரபுக் குறிப்பு, மதிப்பாய்வு இல்லை',
  ],
  dayOfYear: ['天', 'Day', 'Hari', 'நாள்'],
  week: ['周', 'Week', 'Minggu', 'வாரம்'],
  order: ['第', 'No.', 'No.', 'எண்'],
  yang: ['阳', 'Yang', 'Yang', 'யாங்'],
  yin: ['阴', 'Yin', 'Yin', 'யின்'],
  notMedical: ['非医疗建议', 'Not medical advice', 'Bukan nasihat perubatan', 'மருத்துவ ஆலோசனை அல்ல'],
  stem: ['干', 'Stem', 'Batang', 'தண்டு'],
  branch: ['支', 'Branch', 'Cabang', 'கிளை'],
  hourNotes: ['吉时注记', 'Hour notes', 'Nota waktu', 'நேரக் குறிப்புகள்'],
  hour: ['时辰', 'Hour', 'Waktu', 'நேரம்'],
  path: ['黄黑道', 'Path', 'Laluan', 'பாதை'],
  marks: ['注记', 'Marks', 'Tanda', 'குறிகள்'],
  yellow: ['黄道', 'Auspicious', 'Bertuah', 'நல்லது'],
  black: ['黑道', 'Inauspicious', 'Tidak bertuah', 'நல்லதல்ல'],
  zodiac: ['生肖', 'Zodiac', 'Zodiak', 'ராசி விலங்கு'],
  lucky: ['吉', 'Good', 'Baik', 'நல்லது'],
  unlucky: ['凶', 'Bad', 'Buruk', 'தீயது'],
  everydayFirst: [
    '先列常用的事，由本应用挑选',
    'Everyday items first, picked by this app',
    'Perkara harian dahulu, dipilih oleh aplikasi ini',
    'அன்றாடச் செயல்கள் முதலில், இந்தச் செயலி தேர்ந்தெடுத்தவை',
  ],
  showAll: ['看全部', 'Show all', 'Tunjuk semua', 'அனைத்தையும் காட்டு'],
  showFewer: ['收起', 'Show fewer', 'Tunjuk sedikit', 'குறைவாகக் காட்டு'],
  noneListed: ['书上未列', 'None listed', 'Tiada disenaraikan', 'பட்டியலில் இல்லை'],
  adviceSource: [
    '宜忌、吉神、凶神：《协纪辨方书》月表（1741）',
    'Activities and spirits: monthly table of the 1741 imperial almanac manual',
    'Aktiviti dan roh: jadual bulanan manual almanak diraja 1741',
    'செயல்கள், தேவர்கள்: 1741 அரச பஞ்சாங்க நூலின் மாத அட்டவணை',
  ],
  specialRule: [
    '同一本书说，这天只宜祭祀、沐浴、打扫等，其余不宜。',
    'The same book limits this day to rites, bathing, cleaning and the like.',
    'Buku yang sama mengehadkan hari ini kepada upacara, mandi, pembersihan dan seumpamanya.',
    'அதே நூல் இந்நாளை சடங்கு, நீராடல், தூய்மை போன்றவற்றுக்கு மட்டும் ஏற்றதெனக் கூறுகிறது.',
  ],
  place: ['地点', 'Place', 'Tempat', 'இடம்'],
  sunrise: ['日出', 'Sunrise', 'Matahari terbit', 'சூரிய உதயம்'],
  sunset: ['日落', 'Sunset', 'Matahari terbenam', 'சூரிய மறைவு'],
  moonrise: ['月出', 'Moonrise', 'Bulan terbit', 'நிலா உதயம்'],
  moonset: ['月落', 'Moonset', 'Bulan terbenam', 'நிலா மறைவு'],
  moonlight: ['月亮亮度', 'Moon lit', 'Cahaya bulan', 'நிலா ஒளி'],
  notToday: ['当天没有', 'Not on this day', 'Tiada pada hari ini', 'இந்நாளில் இல்லை'],
  nextHoliday: ['下一个假期', 'Next holiday', 'Cuti seterusnya', 'அடுத்த விடுமுறை'],
} as const;
export const specialNames = {
  'four-partings': [
    '四离日',
    'Eve of a solstice or equinox',
    'Malam solstis atau ekuinoks',
    'கதிர்த்திருப்ப முன்தினம்',
  ],
  'four-severings': ['四绝日', 'Eve of a new season', 'Malam musim baharu', 'புதிய பருவத்தின் முன்தினம்'],
  'shang-shuo': ['上朔日', 'Shang Shuo day', 'Hari Shang Shuo', 'ஷாங் ஷுவோ நாள்'],
  'month-end': ['晦日', 'Last lunar day', 'Hari akhir bulan lunar', 'சந்திர மாதக் கடைசி நாள்'],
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
// In sixty-day order, one name per two days.
const nayin: readonly (readonly [string, string])[] = [
  ['海中金', 'Hǎi Zhōng Jīn'],
  ['炉中火', 'Lú Zhōng Huǒ'],
  ['大林木', 'Dà Lín Mù'],
  ['路旁土', 'Lù Páng Tǔ'],
  ['剑锋金', 'Jiàn Fēng Jīn'],
  ['山头火', 'Shān Tóu Huǒ'],
  ['涧下水', 'Jiàn Xià Shuǐ'],
  ['城头土', 'Chéng Tóu Tǔ'],
  ['白蜡金', 'Bái Là Jīn'],
  ['杨柳木', 'Yáng Liǔ Mù'],
  ['井泉水', 'Jǐng Quán Shuǐ'],
  ['屋上土', 'Wū Shàng Tǔ'],
  ['霹雳火', 'Pī Lì Huǒ'],
  ['松柏木', 'Sōng Bǎi Mù'],
  ['长流水', 'Cháng Liú Shuǐ'],
  ['沙中金', 'Shā Zhōng Jīn'],
  ['山下火', 'Shān Xià Huǒ'],
  ['平地木', 'Píng Dì Mù'],
  ['壁上土', 'Bì Shàng Tǔ'],
  ['金箔金', 'Jīn Bó Jīn'],
  ['覆灯火', 'Fù Dēng Huǒ'],
  ['天河水', 'Tiān Hé Shuǐ'],
  ['大驿土', 'Dà Yì Tǔ'],
  ['钗钏金', 'Chāi Chuàn Jīn'],
  ['桑柘木', 'Sāng Zhè Mù'],
  ['大溪水', 'Dà Xī Shuǐ'],
  ['沙中土', 'Shā Zhōng Tǔ'],
  ['天上火', 'Tiān Shàng Huǒ'],
  ['石榴木', 'Shí Liú Mù'],
  ['大海水', 'Dà Hǎi Shuǐ'],
];
// Lodge, luminary and animal; the pinyin names the lodge only.
const mansions: readonly (readonly [string, string])[] = [
  ['角木蛟', 'Jiǎo'],
  ['亢金龙', 'Kàng'],
  ['氐土貉', 'Dī'],
  ['房日兔', 'Fáng'],
  ['心月狐', 'Xīn'],
  ['尾火虎', 'Wěi'],
  ['箕水豹', 'Jī'],
  ['斗木獬', 'Dǒu'],
  ['牛金牛', 'Niú'],
  ['女土蝠', 'Nǚ'],
  ['虚日鼠', 'Xū'],
  ['危月燕', 'Wēi'],
  ['室火猪', 'Shì'],
  ['壁水貐', 'Bì'],
  ['奎木狼', 'Kuí'],
  ['娄金狗', 'Lóu'],
  ['胃土雉', 'Wèi'],
  ['昴日鸡', 'Mǎo'],
  ['毕月乌', 'Bì'],
  ['觜火猴', 'Zī'],
  ['参水猿', 'Shēn'],
  ['井木犴', 'Jǐng'],
  ['鬼金羊', 'Guǐ'],
  ['柳土獐', 'Liǔ'],
  ['星日马', 'Xīng'],
  ['张月鹿', 'Zhāng'],
  ['翼火蛇', 'Yì'],
  ['轸水蚓', 'Zhěn'],
];
const elements: readonly Label[] = [
  ['木', 'Wood', 'Kayu', 'மரம்'],
  ['火', 'Fire', 'Api', 'நெருப்பு'],
  ['土', 'Earth', 'Tanah', 'மண்'],
  ['金', 'Metal', 'Logam', 'உலோகம்'],
  ['水', 'Water', 'Air', 'நீர்'],
];
// 胎神 places for the stem pairs from 甲己 and the branch pairs from 子午.
const fetusStems: readonly Label[] = [
  ['门', 'door', 'pintu', 'கதவு'],
  ['碓磨', 'mortar and mill', 'lesung dan kisaran', 'உரல், ஆட்டுக்கல்'],
  ['厨灶', 'kitchen stove', 'dapur', 'சமையல் அடுப்பு'],
  ['仓库', 'storehouse', 'gudang', 'களஞ்சியம்'],
  ['房床', 'bedroom bed', 'katil bilik tidur', 'படுக்கையறைக் கட்டில்'],
];
const fetusBranches: readonly Label[] = [
  ['碓', 'mortar', 'lesung', 'உரல்'],
  ['厕', 'toilet', 'tandas', 'கழிப்பறை'],
  ['炉', 'furnace', 'relau', 'உலை'],
  ['门', 'door', 'pintu', 'கதவு'],
  ['栖', 'roost', 'reban', 'கோழிக்கூடு'],
  ['床', 'bed', 'katil', 'கட்டில்'],
];
const fetusAreas = {
  outside: ['外', 'outside', 'luar', 'வெளியே'],
  inside: ['房内', 'inside the room', 'dalam bilik', 'அறைக்குள்'],
  centre: ['中', 'centre', 'tengah', 'நடு'],
} as const satisfies Record<string, Label>;
/** Chinese as modern tables print it: a repeated place is named once and marked with 占. */
export function fetusName(stem: number, branch: number, locale: Locale): [zh: string, other: string] {
  const a = fetusStems[stem]!,
    b = fetusBranches[branch]!;
  const other = second(a, locale);
  if (a[0].includes(b[0])) return [a[0] === '门' ? '占大门' : `占${a[0]}`, other];
  return [`${a[0] === '门' ? '占' : ''}${a[0]}${b[0]}`, `${other}, ${second(b, locale)}`];
}
// 彭祖百忌: the short lines of 協紀 volume 35, then what each says to avoid, in our own words
// (zh-Hans, en, ms, ta). A record of the tradition, never advice.
type Taboo = readonly [line: string, zh: string, en: string, ms: string, ta: string];
const pengzuStems: readonly Taboo[] = [
  ['甲不开仓', '开仓', 'opening the storehouse', 'membuka gudang', 'களஞ்சியம் திறத்தல்'],
  ['乙不栽植', '栽种', 'planting', 'menanam', 'நடவு'],
  ['丙不修灶', '修灶', 'repairing the stove', 'membaiki dapur', 'அடுப்பு பழுதுபார்த்தல்'],
  ['丁不剃头', '剃头', 'shaving the head', 'mencukur kepala', 'தலை மழித்தல்'],
  ['戊不受田', '接收田地', 'taking over land', 'menerima tanah', 'நிலம் பெறுதல்'],
  ['己不破券', '毁约', 'cancelling contracts', 'membatalkan perjanjian', 'ஒப்பந்தம் முறித்தல்'],
  ['庚不经络', '上机织布', 'setting up weaving', 'memulakan tenunan', 'நெசவு தொடங்குதல்'],
  ['辛不合酱', '制酱', 'making fermented sauce', 'membuat sos peram', 'புளித்த சாறு தயாரித்தல்'],
  ['壬不决水', '放水', 'releasing water', 'melepaskan air', 'நீர் திறந்துவிடுதல்'],
  ['癸不词讼', '打官司', 'lawsuits', 'urusan saman', 'வழக்கு'],
];
const pengzuBranches: readonly Taboo[] = [
  ['子不问卜', '占卜', 'divination', 'menilik nasib', 'குறி கேட்டல்'],
  ['丑不冠带', '行冠礼', 'capping ceremonies', 'upacara pemakaian topi', 'தலைப்பாகைச் சடங்கு'],
  ['寅不祭祀', '祭祀', 'offering sacrifices', 'upacara persembahan', 'படையல்'],
  ['卯不穿井', '挖井', 'digging wells', 'menggali perigi', 'கிணறு தோண்டுதல்'],
  ['辰不哭泣', '哭丧', 'weeping in mourning', 'meratap', 'துக்க அழுகை'],
  ['巳不远行', '出远门', 'long journeys', 'perjalanan jauh', 'நீண்ட பயணம்'],
  ['午不苫盖', '盖屋顶', 'roofing', 'memasang atap', 'கூரை வேய்தல்'],
  ['未不服药', '服药', 'taking medicine', 'mengambil ubat', 'மருந்து உட்கொள்ளுதல்'],
  ['申不安床', '安床', 'installing a bed', 'memasang katil', 'கட்டில் அமைத்தல்'],
  ['酉不会客', '会客', 'receiving guests', 'menerima tetamu', 'விருந்தினரை வரவேற்றல்'],
  ['戌不乞狗', '讨狗来养', 'acquiring a dog', 'mengambil anjing', 'நாய் வாங்குதல்'],
  ['亥不嫁娶', '嫁娶', 'weddings', 'majlis perkahwinan', 'திருமணம்'],
];
/** Unlike the other fields, Chinese readers get plain Chinese: the old wording is hard to read. */
export function pengzuText(stem: number, branch: number, locale: Locale): [zh: string, other: string] {
  const lines = [pengzuStems[stem]!, pengzuBranches[branch]!];
  const plain = lines.map((line) => line[{ 'zh-Hans': 1, en: 2, ms: 3, ta: 4 }[locale]]!);
  return [
    lines.map((line) => line[0]).join(' '),
    locale === 'zh-Hans' ? `忌${plain.join('、')}` : plain.join(', '),
  ];
}
export const almanacNames = { officers, deities, directions, marks, nayin, mansions, elements, fetusAreas };
