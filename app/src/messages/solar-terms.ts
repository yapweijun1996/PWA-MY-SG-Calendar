import type { Locale } from '../data/repository';

/** The 24 solar terms keyed by the sun's ecliptic longitude (degrees). The id never changes with language. */
const terms: Record<number, { zh: string; pinyin: string; en: string }> = {
  0: { zh: '春分', pinyin: 'Chunfen', en: 'Spring Equinox' },
  15: { zh: '清明', pinyin: 'Qingming', en: 'Clear and Bright' },
  30: { zh: '谷雨', pinyin: 'Guyu', en: 'Grain Rain' },
  45: { zh: '立夏', pinyin: 'Lixia', en: 'Start of Summer' },
  60: { zh: '小满', pinyin: 'Xiaoman', en: 'Grain Buds' },
  75: { zh: '芒种', pinyin: 'Mangzhong', en: 'Grain in Ear' },
  90: { zh: '夏至', pinyin: 'Xiazhi', en: 'Summer Solstice' },
  105: { zh: '小暑', pinyin: 'Xiaoshu', en: 'Minor Heat' },
  120: { zh: '大暑', pinyin: 'Dashu', en: 'Major Heat' },
  135: { zh: '立秋', pinyin: 'Liqiu', en: 'Start of Autumn' },
  150: { zh: '处暑', pinyin: 'Chushu', en: 'End of Heat' },
  165: { zh: '白露', pinyin: 'Bailu', en: 'White Dew' },
  180: { zh: '秋分', pinyin: 'Qiufen', en: 'Autumn Equinox' },
  195: { zh: '寒露', pinyin: 'Hanlu', en: 'Cold Dew' },
  210: { zh: '霜降', pinyin: 'Shuangjiang', en: "Frost's Descent" },
  225: { zh: '立冬', pinyin: 'Lidong', en: 'Start of Winter' },
  240: { zh: '小雪', pinyin: 'Xiaoxue', en: 'Minor Snow' },
  255: { zh: '大雪', pinyin: 'Daxue', en: 'Major Snow' },
  270: { zh: '冬至', pinyin: 'Dongzhi', en: 'Winter Solstice' },
  285: { zh: '小寒', pinyin: 'Xiaohan', en: 'Minor Cold' },
  300: { zh: '大寒', pinyin: 'Dahan', en: 'Major Cold' },
  315: { zh: '立春', pinyin: 'Lichun', en: 'Start of Spring' },
  330: { zh: '雨水', pinyin: 'Yushui', en: 'Rain Water' },
  345: { zh: '惊蛰', pinyin: 'Jingzhe', en: 'Awakening of Insects' },
};

// Keep the established romanized name where no reviewed translation exists.
const seasonalNames: Record<number, [string, string]> = {
  0: ['Ekuinoks Mac', 'மார்ச் சம இரவு நாள்'],
  90: ['Solstis Jun', 'ஜூன் கதிர்த்திருப்பம்'],
  180: ['Ekuinoks September', 'செப்டம்பர் சம இரவு நாள்'],
  270: ['Solstis Disember', 'டிசம்பர் கதிர்த்திருப்பம்'],
};
export function solarTermName(longitude: number, locale: Locale): string {
  const term = terms[longitude];
  if (!term) return '';
  if (locale === 'zh-Hans') return term.zh;
  if (locale === 'en') return term.en;
  return seasonalNames[longitude]?.[locale === 'ms' ? 0 : 1] ?? term.pinyin;
}

export const solarTermLongitudes = Object.keys(terms).map(Number);
