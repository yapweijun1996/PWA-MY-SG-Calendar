import type { Locale } from '../data/repository';
import { tr } from './common';
import type { PairLink } from './pairRules';

export function pairTimingLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    calendar: t('全年婚期日历', 'Wedding date calendar', 'Kalendar perkahwinan', 'திருமண நாட்காட்டி'),
    marks: t(
      '上行男方，下行女方。竖线表示当日与本命日柱有合、冲、刑或害，虚线表示日柱未定。点月份逐日查看，不作吉凶排名。',
      'Top row for the man, bottom for the woman. A tick marks a day with a traditional link to that person’s day pillar. A dashed row means unknown. Open a month for details. Dates are unranked.',
      'Baris atas untuk lelaki, bawah untuk wanita. Garis tegak menandai hari yang berkait dengan tiang hari kelahiran. Garis putus-putus bermakna belum pasti. Buka bulan untuk butiran. Tiada penarafan.',
      'மேல் வரி ஆண், கீழ் வரி பெண். செங்குத்துக் கோடு பிறந்த நாள் தூணுடன் உறவுள்ள நாளைக் குறிக்கும். இடைவெளிக் கோடு உறுதியின்மையைக் குறிக்கும். விவரங்களுக்கு மாதத்தைத் தேர்ந்தெடுக்கவும். தரவரிசை இல்லை.',
    ),
    days: t(
      '点号表示未见所查关系。上下键浏览，按回车或点选日期看详情。',
      'A dot means no listed link. Use ↑ or ↓ to browse. Press Enter or select a day for details.',
      'Titik bermakna tiada kaitan tersenarai. Guna ↑ atau ↓ untuk melayari. Tekan Enter atau pilih hari untuk butiran.',
      'புள்ளி என்பது பட்டியலில் உறவு இல்லை என்பதைக் குறிக்கும். ↑ அல்லது ↓ மூலம் நகரவும். விவரங்களுக்கு Enter அழுத்தவும் அல்லது நாளைத் தேர்ந்தெடுக்கவும்.',
    ),
    unset: t('方向未选', 'Direction not selected', 'Arah belum dipilih', 'திசை தேர்வாகவில்லை'),
    wedding: t(
      '婚期观察 · 流日与双方日柱',
      'Wedding date · day-pillar links',
      'Tarikh perkahwinan · kaitan tiang hari',
      'திருமணத் தேதி · நாள் தூண் உறவுகள்',
    ),
    guide: t(
      '可自选一个公历日期，对照双方日柱。排运方向分别选择，不按性别预设。',
      'Choose a Gregorian date to compare both day pillars. Choose each direction separately. No direction is inferred from gender.',
      'Pilih tarikh Masihi untuk membandingkan kedua-dua tiang hari. Pilih arah masing-masing tanpa andaian jantina.',
      'இருவரின் நாள் தூண்களை ஒப்பிட கிரிகோரியன் தேதியைத் தேர்ந்தெடுக்கவும். பாலினத்தால் திசை நிர்ணயிக்கப்படாது. இருவருக்கும் தனித்தனியே தேர்ந்தெடுக்கவும்.',
    ),
    limit: t(
      '只查所选日与两人日柱的干合、支合、冲、刑、害。传统文化参考，不评婚期吉凶，不预测婚姻结果。',
      'Only stem and branch pairs, clashes, punishment and harm links to each natal day are shown. These traditional observations do not rate wedding dates or predict a marriage.',
      'Hanya gabungan batang dan cabang, pertembungan, Xing dan Hai dengan hari lahir masing-masing diperiksa. Pemerhatian tradisi ini tidak menilai tarikh atau meramal perkahwinan.',
      'இருவரின் நாள் தூண்களுடன் தண்டு, கிளை இணைவு, மோதல், சிங், ஹாய் மட்டும் பார்க்கப்படும். இந்த மரபு ஒப்பீடு திருமண நாளை மதிப்பிடவோ மணவாழ்வைக் கணிக்கவோ செய்யாது.',
    ),
    approximate: t(
      '按出生公历月份加起运月龄估算，交运月份保留不确定性。仅列八步。',
      'Add each starting age in months to the birth month. Transition months remain uncertain. Eight decades are shown.',
      'Tambah umur permulaan dalam bulan kepada bulan lahir. Bulan peralihan tidak pasti. Lapan dekad dipaparkan.',
      'தொடக்க வயதின் மாதங்களைப் பிறந்த மாதத்துடன் கூட்டுகிறோம். மாற்ற மாதம் உறுதியற்றது. எட்டுக் கட்டங்கள் காட்டப்படும்.',
    ),
    overlap: t(
      '交运月，暂不定运柱',
      'Transition month · decade uncertain',
      'Bulan peralihan · dekad belum pasti',
      'மாற்ற மாதம் · கட்டம் உறுதியில்லை',
    ),
    outside: t(
      '所选月不在八步运内',
      'Outside the eight displayed decades',
      'Di luar lapan dekad yang dipaparkan',
      'காட்டிய எட்டுக் கட்டங்களுக்கு வெளியே',
    ),
    clear: t('清除日期', 'Clear date', 'Kosongkan tarikh', 'தேதியை நீக்கு'),
    prev: t('上一个', 'Previous', 'Sebelumnya', 'முந்தையது'),
    next: t('下一个', 'Next', 'Seterusnya', 'அடுத்தது'),
    date: t(
      '对照日期（选填）',
      'Comparison date (optional)',
      'Tarikh perbandingan (pilihan)',
      'ஒப்பீட்டுத் தேதி (விருப்பம்)',
    ),
  };
}

// Both names are two-character stem/branch pairs from cycleName.
export function chineseDayLink(natal: string, reference: string, match: PairLink) {
  const stems = natal[0] + '和' + reference[0];
  const branches = natal[1] + '和' + reference[1];
  switch (match) {
    case 'stem':
      return stems + '相合（天干五合）';
    case 'combine':
      return branches + '相合（地支六合）';
    case 'clash':
      return branches + '在十二地支中相对（地支六冲）';
    case 'harm':
      return branches + '在传统上叫“相害”（地支六害）';
    case 'punish':
      return natal[1] === reference[1] ? '两个' + natal[1] + '有“自刑”的说法' : branches + '有“相刑”的说法';
  }
}
