import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { pairLabels } from './pairLabels';
import { tr } from './common';

export function radarLabels(locale: Locale) {
  const { names, elements, gaps } = baziLabels(locale);
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    names,
    elements,
    people: pairLabels(locale).people,
    unknown: gaps.context,
    title: t('双人五行对照', 'Five elements for two', 'Lima unsur berdua', 'இருவரின் ஐந்து தனிமங்கள்'),
    source: t('计数依据', 'Count by', 'Kiraan mengikut', 'எண்ணும் முறை'),
    visible: t('明干', 'Visible stems', 'Batang nyata', 'வெளித் தண்டுகள்'),
    hidden: t('藏干', 'Hidden stems', 'Batang tersembunyi', 'மறைத் தண்டுகள்'),
    rule: {
      visible: t(
        '每柱只数第一个字（天干），计 1 次。',
        'Count the first character of each pillar once.',
        'Kira aksara pertama setiap tiang sekali.',
        'ஒவ்வொரு தூணின் முதல் எழுத்தை மட்டும் ஒருமுறை எண்ணவும்.',
      ),
      hidden: t(
        '改数第二个字（地支）里藏的 1–3 个天干，各计 1 次。',
        'Use the second character instead. Count its 1–3 hidden stems once each.',
        'Gantikan dengan 1–3 batang dalam aksara kedua. Kira setiap satu sekali.',
        'அதற்குப் பதிலாக இரண்டாம் எழுத்தில் மறைந்துள்ள 1–3 தண்டுகளையும் தலா ஒருமுறை எண்ணவும்.',
      ),
    },
    scale: t(
      '每条轴显示一种五行出现几次。中心为 0，每往外一圈加 1，最多 4 次。',
      'Each axis counts one element. Start at 0 in the centre and add 1 per ring, up to 4.',
      'Setiap paksi mengira kemunculan satu unsur. Mulakan pada 0 di tengah dan tambah 1 setiap gelang hingga 4.',
      'ஒவ்வொரு அச்சும் ஒரு தனிமம் வரும் முறைகளைக் காட்டும். மையத்தில் 0. ஒவ்வொரு வளையத்துக்கும் 1 கூடி 4 வரை செல்லும்.',
    ),
    coverageHelp: t(
      '4/4 表示年、月、日、时四柱都已计入。',
      '4/4 means all four pillars were counted (year, month, day and hour).',
      '4/4 bermakna keempat-empat tiang dikira (tahun, bulan, hari dan jam).',
      '4/4 என்றால் ஆண்டு, மாதம், நாள், மணி ஆகிய நான்கு தூண்களும் கணக்கில் உள்ளன.',
    ),
    limit: t(
      '次数不代表旺衰，图形面积和重叠多少也不能判断两人合不合。',
      'Counts do not measure strength. Area and overlap do not rate the relationship.',
      'Kiraan tidak mengukur kekuatan. Luas dan pertindihan bentuk tidak menilai keserasian pasangan.',
      'எண்ணிக்கை வலிமையைக் குறிக்காது. பரப்பளவும் ஒன்றுடன் ஒன்று படியும் அளவும் உறவின் பொருத்தத்தை அளவிடாது.',
    ),
    printed: t(
      '每柱只数第一个字，每轴显示一种五行的次数。4/4 表示四柱都已计入。面积和重叠程度不代表感情好坏。',
      'Each axis counts one element from the first character of each pillar. 4/4 means all pillars counted. Area and overlap do not rate the relationship.',
      'Setiap paksi mengira satu unsur daripada aksara pertama setiap tiang. 4/4 bererti semua tiang dikira. Luas dan pertindihan tidak menilai keserasian.',
      'ஒவ்வொரு அச்சும் தூண்களின் முதல் எழுத்தில் ஒரு தனிமம் வரும் எண்ணிக்கை. 4/4 என்றால் எல்லாத் தூண்களும் கணக்கில் உள்ளன. பரப்பளவும் படிவும் பொருத்தத்தைக் குறிக்காது.',
    ),
    times: (n: number) =>
      t(n + ' 次', n + (n === 1 ? ' occurrence' : ' occurrences'), n + ' kali', n + ' முறை'),
    coverage: t('已计柱数', 'Pillars counted', 'Tiang dikira', 'எண்ணிய தூண்கள்'),
    partial: t(
      '只数已知柱。— 表示无资料。未计入',
      'Known pillars only. A dash means no data. Excluded',
      'Hanya tiang diketahui dikira. Tanda sengkang bermaksud tiada data. Dikecualikan',
      'தெரிந்த தூண்கள் மட்டும். கோடு என்றால் தகவல் இல்லை. விடுபட்டவை',
    ),
    select: t(
      '点选五行，查看每次来自哪一柱',
      'Select an element to see the pillars',
      'Pilih unsur untuk melihat tiang',
      'தூண்களைக் காணத் தனிமத்தைத் தேர்ந்தெடுக்கவும்',
    ),
    none: t(
      '按当前方式，已知柱中未出现',
      'No occurrence in known pillars in this mode',
      'Tiada dalam tiang yang diketahui',
      'தெரிந்த தூண்களில் இல்லை',
    ),
  };
}
