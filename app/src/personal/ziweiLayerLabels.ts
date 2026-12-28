import type { Locale } from '../data/repository';
import { tr } from './common';

export function layerLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const zh = locale === 'zh-Hans';
  return {
    title: t(
      '叠加星曜与年限',
      'Star and cycle layers',
      'Lapisan bintang dan kitaran',
      'நட்சத்திரங்களும் காலச் சுழற்சிகளும்',
    ),
    names: {
      aux: t('六辅星', 'Six auxiliary stars', 'Enam bintang tambahan', 'ஆறு துணை நட்சத்திரங்கள்'),
      hua: t('生年四化', 'Natal Si Hua', 'Si Hua kelahiran', 'பிறப்பு ஸி ஹுவா'),
      decade: t('大限', 'Da Xian · decades', 'Da Xian · dekad', 'தா சியான் · பத்தாண்டு'),
      annual: t('流年', 'Liu Nian · year', 'Liu Nian · tahun', 'லியு நியான் · ஆண்டு'),
    },
    stars: zh
      ? ['左辅', '右弼', '文昌', '文曲', '天魁', '天钺']
      : ['Zuo Fu', 'You Bi', 'Wen Chang', 'Wen Qu', 'Tian Kui', 'Tian Yue'],
    changes: zh ? ['化禄', '化权', '化科', '化忌'] : ['Hua Lu', 'Hua Quan', 'Hua Ke', 'Hua Ji'],
    decade: t('大限', 'Decade', 'Dekad', 'பத்தாண்டு'),
    year: t('流年', 'Year', 'Tahun', 'ஆண்டு'),
    sui: t('虚岁', 'Sui age', 'Umur sui', 'சுய் வயது'),
    direction: t('大限方向', 'Decade direction', 'Arah dekad', 'பத்தாண்டு திசை'),
    next: t('顺行', 'Forward', 'Maju', 'முன்னோக்கி'),
    reverse: t('逆行', 'Reverse', 'Undur', 'பின்னோக்கி'),
    choose: t('请选择', 'Choose', 'Pilih', 'தேர்வு செய்க'),
    lunarYear: t('选择农历年', 'Lunar year', 'Tahun lunar', 'சந்திர ஆண்டு'),
    noDecade: t('尚未起限', 'Before the first decade', 'Sebelum dekad pertama', 'முதல் பத்தாண்டுக்கு முன்'),
    monthGap: t(
      '闰月的左辅、右弼位置待定，依赖它们的四化也暂不显示。',
      'Zuo Fu and You Bi are unresolved in a leap month. Dependent transformations are withheld.',
      'Zuo Fu dan You Bi belum ditetapkan bagi bulan lompat. Perubahan berkaitan tidak dipaparkan.',
      'அதிக மாதத்தில் Zuo Fu மற்றும் You Bi இடங்கள் உறுதியாகவில்லை. அவற்றைச் சார்ந்த மாற்றங்கள் காட்டப்படாது.',
    ),
    natal: t('农历生年', 'Lunar birth year', 'Tahun kelahiran lunar', 'பிறந்த சந்திர ஆண்டு'),
    auxRule: t(
      '左辅、右弼按农历生月，文昌、文曲按时支，天魁、天钺按生年天干。',
      'Zuo Fu and You Bi follow the birth month, Wen Chang and Wen Qu the hour branch, and Tian Kui and Tian Yue the lunar year stem.',
      'Zuo Fu dan You Bi ikut bulan kelahiran, Wen Chang dan Wen Qu ikut cabang jam, Tian Kui dan Tian Yue ikut batang tahun lunar.',
      'Zuo Fu, You Bi பிறந்த மாதத்தையும் Wen Chang, Wen Qu நேரக் கிளையையும் Tian Kui, Tian Yue பிறந்த சந்திர ஆண்டின் தண்டையும் சாரும்.',
    ),
    huaRule: t(
      '按《紫微斗数全书》卷二的生年天干表标注四化。',
      'The lunar birth stem marks four stars using volume 2 of Zi Wei Dou Shu Quan Shu.',
      'Batang tahun kelahiran lunar menandakan empat bintang mengikut Zi Wei Dou Shu Quan Shu, jilid 2.',
      'பிறந்த சந்திர ஆண்டின் தண்டின்படி Zi Wei Dou Shu Quan Shu தொகுதி 2 இன் நான்கு மாற்றங்கள் குறிக்கப்படும்.',
    ),
    directionRule: t(
      '从命宫按局数起限，每十年移一宫。传统上阳男阴女顺行，阴男阳女逆行。请选择要比较的方向。',
      'Begin at Life at the bureau age and move one branch per decade. Traditionally, yang-year men and yin-year women go forward, the other pairings in reverse. Choose either direction to compare.',
      'Bermula di Diri pada umur mengikut kumpulan. Bergerak satu cabang setiap dekad. Menurut tradisi, lelaki tahun yang dan wanita tahun yin bergerak maju, yang lain mengundur. Pilih arah untuk dibandingkan.',
      'வகை எண்ணுக்குரிய வயதில் வாழ்வில் தொடங்கி, பத்தாண்டுக்கு ஒரு கிளை நகரும். மரபில் யாங் ஆண்டின் ஆண்களும் யின் ஆண்டின் பெண்களும் முன்னோக்கியும் மற்றவர்கள் பின்னோக்கியும் செல்வர். ஒப்பிடத் திசையைத் தேர்ந்தெடுக்கவும்.',
    ),
    ageRule: t(
      '出生为虚岁一岁，每逢农历正月初一加一岁。流年命宫落在所选农历年的地支。',
      'Sui age starts at 1 and increases at Lunar New Year. The annual Life palace follows the selected lunar year branch.',
      'Umur sui bermula pada 1 dan bertambah pada Tahun Baru Cina. Diri tahunan ikut cabang tahun lunar yang dipilih.',
      'சுய் வயது பிறப்பில் 1. ஒவ்வொரு சீனப் புத்தாண்டிலும் ஒன்று கூடும். ஆண்டின் வாழ்வு இடம் தேர்ந்த சந்திர ஆண்டின் கிளையைச் சாரும்.',
    ),
  };
}
