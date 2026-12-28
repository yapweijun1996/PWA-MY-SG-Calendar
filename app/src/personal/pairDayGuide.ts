import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { stems, tr } from './common';
import { dayunLabels } from './dayunLabels';
import type { PairFacts } from './pairInsightFacts';
import { readingLabels as pairTerms } from './pairReadingLabels';
import { elementLine } from './timelineCalendarLabels';

export function pairDayGuide({ sides, day }: PairFacts, locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const [a, b] = sides,
    role = a?.otherGod;
  if (!day || !a || !b || role == null || b.otherGod == null) return null;
  const { elements } = baziLabels(locale);
  const terms = pairTerms(locale);
  const x = stems[a.day.stem]!,
    y = stems[b.day.stem]!;
  const one = elements[a.day.element]!,
    two = elements[b.day.element]!;
  const suffix = locale === 'zh-Hans' ? '' : ' ';
  const relation =
    role < 2
      ? t(
          `${x}和${y}都属${one}`,
          `${x} and ${y} are both ${one}`,
          `${x} dan ${y} kedua-duanya ${one}`,
          `${x}, ${y} இரண்டும் ${one}`,
        )
      : elementLine(locale, role, x + suffix + one, y + suffix + two);
  const polarity = dayunLabels(locale).polarity[role % 2]!;
  const family = Math.floor(role / 2);
  const plain =
    family === 0 ? terms.sameNote : family === 1 || family === 4 ? terms.generateNote : terms.controlNote;
  const [source, target] = family === 2 ? [one, two] : [two, one];
  const linkedControl =
    (family === 2 || family === 3) && (day.links.includes('stem') || day.links.includes('combine'));
  const meaning = linkedControl
    ? t(
        `「合」看两个字能否配对，「克」看日干所属的五行，两者互不抵消。从${source}看${target}，谈的是怎样调配资源。从${target}看${source}，谈的是要承担什么责任。不能据此判断谁支配谁。`,
        'Pairing compares signs. Control compares the elements of the day stems. Neither cancels the other. Consider resources and responsibilities, without assigning authority.',
        'Gabungan membandingkan aksara. Kawalan membandingkan unsur batang hari. Kedua-duanya tidak saling membatalkan. Bincangkan sumber dan tanggungjawab tanpa menentukan siapa yang berkuasa.',
        'இணைவு எழுத்துகளை ஒப்பிடுகிறது. கட்டுப்பாடு நாள் தண்டுகளின் தனிமங்களை ஒப்பிடுகிறது. ஒன்று மற்றதை நீக்காது. வளங்களையும் பொறுப்புகளையும் பற்றிப் பேசலாம். இது யாருக்கும் அதிகாரம் தருவதில்லை.',
      )
    : locale === 'zh-Hans' && (family === 2 || family === 3)
      ? `这里的“克”指一种五行制约另一种。从${source}看${target}，传统上讲的是怎样调配资源。从${target}看${source}，讲的则是要承担什么责任。不能据此判断现实中谁支配谁。`
      : plain;
  const labels = t(
    '出生日的两个字叫日柱，前一个是日干，后一个是日支。先比较两人日干的五行和阴阳。',
    'The first sign of a birth day is the stem, the second the branch. Compare the stems by element and yin or yang.',
    'Aksara pertama tiang hari ialah batang, yang kedua ialah cabang. Bandingkan unsur dan yin atau yang kedua-dua batang.',
    'நாள் தூணின் முதல் எழுத்து தண்டு, இரண்டாவது கிளை. இருவரின் தண்டுகளையும் தனிமம், யின் அல்லது யாங் அடிப்படையில் ஒப்பிடுகிறோம்.',
  );
  const method = t(
    '「十神」给这种对照取了十个名字。换一个人为起点，名称也可能改变。它们不能用来给人定性。',
    'The Ten Gods are ten names for these comparisons. Changing the starting person can change the name. These labels cannot establish anyone’s character.',
    'Sepuluh Dewa ialah sepuluh nama untuk perbandingan ini. Nama boleh berubah mengikut orang yang dijadikan rujukan. Ia tidak menentukan sifat seseorang.',
    'இந்த ஒப்பீட்டின் பத்துப் பெயர்களே பத்துத் தெய்வங்கள். யாரை அடிப்படையாகக் கொள்கிறோம் என்பதால் பெயர் மாறலாம். இவை குணத்தைத் தீர்மானிப்பதில்லை.',
  );
  return { labels, calculation: relation + ' · ' + polarity, meaning, method };
}
