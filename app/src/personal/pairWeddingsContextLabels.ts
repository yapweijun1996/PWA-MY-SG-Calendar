import type { Locale } from '../data/repository';
import { tr } from './common';

export function contextLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '婚礼时间和父母生肖（选填）',
      'Ceremony time and parents’ signs (optional)',
      'Waktu majlis dan zodiak ibu bapa (pilihan)',
      'திருமண நேரமும் பெற்றோரின் சீன ராசிகளும் (விருப்பம்)',
    ),
    time: t(
      '婚礼开始时间（当地）',
      'Ceremony start (local time)',
      'Mula majlis (waktu tempatan)',
      'திருமணம் தொடங்கும் உள்ளூர் நேரம்',
    ),
    guide: t(
      '每个候选日都用这个时间。按场地的钟表时间算，不校正真太阳时。23:00 起是子时，到零点才换日。',
      'Use the same venue clock time for each date, without solar correction. Zi starts at 23:00. The day changes at midnight.',
      'Semua tarikh menggunakan waktu tempat majlis tanpa pelarasan suria. Zi bermula pada 23:00. Tarikh berubah pada tengah malam.',
      'எல்லாத் தேதிகளுக்கும் மண்டபத்தின் உள்ளூர் நேரம். சூரிய நேரத் திருத்தம் இல்லை. ஸி 23:00 மணிக்குத் தொடங்கும். நள்ளிரவில் நாள் மாறும்.',
    ),
    privacy: t(
      '征得同意后再选父母的生肖，不确定就留空。只和各候选日对照。时间和生肖默认不进报告。',
      'Ask permission first. Leave uncertain signs blank. Signs are compared only with each date. Time and signs stay out of the report by default.',
      'Minta izin dahulu. Biarkan kosong jika tidak pasti. Zodiak dibandingkan dengan tarikh sahaja. Waktu dan zodiak tidak disertakan dalam laporan melainkan dipilih.',
      'அனுமதியுடன் மட்டும் நிரப்பவும். தெரியாவிட்டால் காலியாக விடவும். ராசிகளைத் தேதிகளுடன் மட்டும் ஒப்பிடுகிறோம். தேர்வு செய்தால் மட்டுமே நேரமும் ராசிகளும் அறிக்கையில் சேரும்.',
    ),
    blank: t('不填', 'Leave blank', 'Kosong', 'காலியாக விடு'),
    clear: t('清除时间和生肖', 'Clear time and signs', 'Padam waktu dan zodiak', 'நேரம், ராசிகளை நீக்கு'),
    roles: [
      t('男方父亲', 'His father', 'Bapa pihak lelaki', 'ஆணின் தந்தை'),
      t('男方母亲', 'His mother', 'Ibu pihak lelaki', 'ஆணின் தாய்'),
      t('女方父亲', 'Her father', 'Bapa pihak wanita', 'பெண்ணின் தந்தை'),
      t('女方母亲', 'Her mother', 'Ibu pihak wanita', 'பெண்ணின் தாய்'),
    ],
    hour: t('时柱', 'Hour pillar', 'Tiang waktu', 'நேரத் தூண்'),
    hourLabel: t('时支', 'Hour branch', 'Cabang waktu', 'நேரக் கிளை'),
    daily: t('当天日支', 'Day branch', 'Cabang hari', 'நாள் கிளை'),
    natal: t(
      '出生那天的日支与婚礼时支',
      'Birth day branches and ceremony hour',
      'Cabang hari lahir dan waktu majlis',
      'பிறந்த நாள் கிளைகளும் திருமண நேரமும்',
    ),
    parents: t('父母生肖', 'Parents’ signs', 'Zodiak ibu bapa', 'பெற்றோரின் ராசிகள்'),
    none: t('未见合冲刑害', 'No listed link', 'Tiada kaitan', 'உறவு இல்லை'),
    rule: t(
      '时支和生肖都只比地支，也就是日柱或时柱的第二个字。刑只表示两字间的关系，不能据此断吉凶。',
      'For hours and signs, only branches are compared. A branch is the second character of a pillar. Xing here describes a pair.',
      'Waktu dan zodiak hanya dibandingkan melalui cabang, iaitu aksara kedua tiang. Xing hanya menandakan hubungan sepasang cabang.',
      'நேரம், ராசிக்கு தூணின் இரண்டாம் எழுத்தான கிளையை மட்டுமே ஒப்பிடுகிறோம். சிங் என்பது இரண்டு கிளைகளின் உறவு மட்டுமே.',
    ),
    civil: t(
      '当地钟表时间，零点换日',
      'Local clock, midnight rollover',
      'Waktu tempatan, hari baharu pada tengah malam',
      'உள்ளூர் நேரம், நள்ளிரவில் நாள் மாறும்',
    ),
  };
}
