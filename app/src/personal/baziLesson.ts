import type { Locale } from '../data/repository';
import type { BaZiInsight } from './baziInsight';
import { roleThemes } from './baziInsightWork';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import { dayunLabels } from './dayunLabels';
import type { ReadingLesson } from './readingLesson';
import { elementLine } from './timelineCalendarLabels';

export function baziLesson(chart: BaZiInsight, locale: Locale): ReadingLesson {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const l = baziLabels(locale);
  const a = stems[chart.day.stem]!;
  const b = branches[chart.day.branch]!;
  const pair = a + b;
  const element = l.elements[chart.day.element]!;
  const main = chart.monthMain ?? chart.dayMain;
  const lead = stems[main.stem]!;
  const inside = branches[main.branch]!;
  const mainElement = l.elements[Math.floor(main.stem / 2)]!;
  // Prefer an explicit stem. With only a verified day, use its main hidden
  // stem and label the change of source rather than inventing another pillar.
  const row = chart.visible[0] ?? chart.dayMain;
  const symbol = stems[row.stem]!;
  const source =
    row.index === 2
      ? t(
          `日支${b}中藏的${symbol}`,
          `${symbol} inside day branch ${b}`,
          `${symbol} dalam cabang hari ${b}`,
          `நாள் கிளை ${b} இல் உள்ள ${symbol}`,
        )
      : l.names[row.index] + (locale === 'zh-Hans' ? '的' : ' · ') + symbol;
  const god = l.gods[row.god]!;
  const theme = roleThemes(locale)[row.god]!;
  const relation = elementLine(locale, row.god, element, l.elements[Math.floor(row.stem / 2)]!);
  const polarity = dayunLabels(locale).polarity[row.god % 2];
  const root = chart.hidden.find((p) => p.family === 0);
  const mark = root ? l.names[root.index] : '';
  const answer = chart.day.stem % 2 === 0 ? 0 : 1;
  return {
    title: t(
      '跟着这张八字盘学',
      'Learn from these pillars',
      'Belajar melalui carta ini',
      'இந்த ஜாதகத்தைக் கொண்டு கற்கலாம்',
    ),
    topics: [
      {
        label: l.master,
        explanation: t(
          '每柱有两个字，前面是天干，后面是地支。日柱的天干叫日主，其他天干都和它比较。',
          'Each pillar starts with a stem and ends with a branch. The day stem is the day master, the reference for other stems.',
          'Setiap tiang bermula dengan batang dan diikuti cabang. Batang hari ialah tuan hari, asas perbandingan batang lain.',
          'ஒவ்வொரு தூணிலும் முதலில் தண்டு, அடுத்து கிளை. நாள் தூணின் தண்டே நாள் அதிபதி. மற்ற தண்டுகளை அதனுடன் ஒப்பிடுவோம்.',
        ),
        example: t(
          `日柱是${pair}。${a}是日主，属${element}。${b}是日支。`,
          `In ${pair}, ${a} is the day master (${element}) and ${b} is the day branch.`,
          `Dalam ${pair}, ${a} ialah tuan hari (${element}) dan ${b} ialah cabang hari.`,
          `${pair} இல் ${a} நாள் அதிபதி (${element}). ${b} நாள் கிளை.`,
        ),
      },
      {
        label: chart.monthMain
          ? t('月令', 'Month branch', 'Cabang bulan', 'மாதக் கிளை')
          : t('藏干', 'Hidden stems', 'Batang tersembunyi', 'மறைத் தண்டுகள்'),
        explanation: chart.monthMain
          ? t(
              '月柱的第二个字叫月支，也称月令，能看出节气所在的时令。地支里藏着的天干中，排在首位的叫本气。',
              'The month branch is the second symbol of the month pillar. It marks the season. The first hidden stem in a branch is its principal stem.',
              'Aksara kedua tiang bulan ialah cabang bulan yang menandakan musim. Batang tersembunyi pertama dalam cabang ialah batang utamanya.',
              'மாதத் தூணின் இரண்டாம் குறியான மாதக் கிளை பருவத்தைக் காட்டும். கிளையில் மறைந்துள்ள தண்டுகளில் முதலாவது முதன்மைத் தண்டு.',
            )
          : t(
              '每个地支都藏有天干，叫藏干。月柱未定，先用日支认出排在首位的本气。',
              'Branches contain hidden stems. With the month unresolved, look for the first, or principal, stem in the day branch.',
              'Cabang mengandungi batang tersembunyi. Bulan belum pasti, jadi cari batang utama yang pertama dalam cabang hari.',
              'கிளைகளில் மறைத் தண்டுகள் உள்ளன. மாதம் உறுதியாகாததால் நாள் கிளையின் முதல் தண்டான முதன்மைத் தண்டைப் பார்ப்போம்.',
            ),
        example: t(
          `${l.names[main.index]}的地支是${inside}，本气是${lead}${mainElement}。`,
          `${l.names[main.index]} · ${inside} has ${lead} (${mainElement}) as its principal stem.`,
          `${l.names[main.index]} · Batang utama ${inside} ialah ${lead} (${mainElement}).`,
          `${l.names[main.index]} · ${inside} இன் முதன்மைத் தண்டு ${lead} (${mainElement}).`,
        ),
      },
      {
        label: l.relation,
        explanation: t(
          '十神是十种关系的名字。先看两干的五行相同、相生还是相克，再看阴阳是否相同。生指滋养，克指制约。',
          'The Ten Gods name ten relationships. Compare the elements first. They may match, nourish or restrain each other. Then compare yin and yang.',
          'Sepuluh dewa menamakan sepuluh hubungan. Bandingkan unsur yang sama, menjana atau mengawal satu sama lain. Kemudian bandingkan yin dan yang.',
          'பத்து தெய்வங்கள் என்பது பத்து தொடர்புகளின் பெயர்கள். தனிமங்கள் ஒன்றா, வளர்க்கின்றனவா, கட்டுப்படுத்துகின்றனவா எனப் பார்த்து, பிறகு யின், யாங் தன்மையை ஒப்பிடுவோம்.',
        ),
        example: t(
          `拿${source}和日主${a}比，${relation}，${polarity}，所以叫${god}。这里可以从${theme}来理解。`,
          `${source} compared with ${a} · ${relation} · ${polarity}. This gives ${god}, traditionally linked to ${theme}.`,
          `${source} berbanding ${a} · ${relation} · ${polarity}. Hasilnya ${god}, dikaitkan dengan ${theme}.`,
          `${source}, ${a} உடன் ஒப்பீடு · ${relation} · ${polarity}. இதன் பெயர் ${god}. மரபு கூறும் கருத்து ${theme}.`,
        ),
      },
      {
        label: t('根气', 'Roots', 'Akar', 'வேர்கள்'),
        explanation: t(
          '在地支里找到和日主五行相同的藏干，就叫有根。只看天干上同一个字出现几次，不能判断根气。',
          'A root is a hidden stem sharing the day master’s element. Repeating a visible stem does not establish a root.',
          'Akar ialah batang tersembunyi yang sama unsur dengan tuan hari. Batang nyata yang berulang belum membuktikan adanya akar.',
          'நாள் அதிபதியின் தனிமமே மறைத் தண்டிலும் இருந்தால் அது வேர். வெளிப்படும் தண்டு மீண்டும் வந்தால் மட்டும் வேர் இருப்பதாகாது.',
        ),
        example: root
          ? t(
              `${mark}的${branches[root.branch]}里藏着${stems[root.stem]}，和日主${a}同属${element}，这里就是一处根。`,
              `${mark} · ${branches[root.branch]} contains ${stems[root.stem]}. Both this stem and ${a} are ${element}, so this is a root.`,
              `${mark} · ${branches[root.branch]} mengandungi ${stems[root.stem]}. Unsurnya ${element}, sama dengan ${a}. Inilah satu akar.`,
              `${mark} · ${branches[root.branch]} இல் ${stems[root.stem]} உள்ளது. அதுவும் ${a} போல ${element}. இது ஒரு வேர்.`,
            )
          : t(
              `日主${a}属${element}。已确认的地支里，没找到属${element}的藏干。单凭这一点还不能断强弱。`,
              `The known branches contain no hidden ${element} stem for ${a}. This alone cannot establish strength.`,
              `Cabang yang diketahui tiada batang tersembunyi berunsur ${element} bagi ${a}. Ini sahaja tidak menentukan kekuatan.`,
              `${a} க்கான ${element} மறைத் தண்டு தெரிந்த கிளைகளில் இல்லை. இதை மட்டும் கொண்டு வலிமையைத் தீர்மானிக்க முடியாது.`,
            ),
      },
    ],
    quiz: {
      question: t(
        `日柱是${pair}，哪个字是日主？`,
        `Which character in ${pair} is the day master?`,
        `Dalam ${pair}, yang manakah tuan hari?`,
        `${pair} இல் நாள் அதிபதி எது?`,
      ),
      choices: answer === 0 ? [a, b] : [b, a],
      answer,
      why: t(
        `日主取日柱的第一个字，所以是${a}。${b}是第二个字，叫日支。`,
        `The day master is the first character, ${a}. The second, ${b}, is the day branch.`,
        `Tuan hari ialah aksara pertama, ${a}. Aksara kedua, ${b}, ialah cabang hari.`,
        `முதல் குறி ${a} தான் நாள் அதிபதி. இரண்டாம் குறி ${b} நாள் கிளை.`,
      ),
    },
  };
}
