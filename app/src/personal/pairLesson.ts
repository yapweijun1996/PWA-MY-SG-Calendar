import type { Locale } from '../data/repository';
import { stems, branches, tr } from './common';
import { baziLabels } from './baziLabels';
import { known } from './baziStrengthRules';
import { branchRelations, stemCombination } from './baziRelationsRules';
import { insightLabels } from './pairInsightLabels';
import { pairLabels } from './pairLabels';
import type { PairLink } from './pairRules';
import { stemRelation, type Pillar } from './protocol';
import type { ReadingLesson } from './readingLesson';
import { elementLine } from './timelineCalendarLabels';

type Cast = Extract<Pillar, { stem: number }>;
function wording(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const text = baziLabels(locale);
  const names = pairLabels(locale);
  const focus = insightLabels(locale).fields;
  const join = (parts: string[]) => parts.join(locale === 'zh-Hans' ? '' : ' ');
  const element = (index: number) => text.elements[Math.floor(index / 2)]!;
  const stem = (s: number) => join([stems[s]!, element(s)]);
  return { t, text, names, focus, join, element, stem, locale };
}
type Words = ReturnType<typeof wording>;

function firstLetters(a: Cast, b: Cast, link: boolean, w: Words) {
  const { t, join, stem, element } = w;
  const x = stems[a.stem]!,
    y = stems[b.stem]!;
  const relation = stemRelation(a.stem, b.stem);
  const line =
    relation < 2
      ? t(
          `${x}和${y}同属${element(a.stem)}`,
          `${x} and ${y} are both ${element(a.stem)}`,
          `${x} dan ${y} kedua-duanya ${element(a.stem)}`,
          `${x}, ${y} இரண்டும் ${element(a.stem)}`,
        )
      : elementLine(w.locale, relation, stem(a.stem), stem(b.stem));
  const mate = Array.from(stems).findIndex((_, index) => stemCombination(a.stem, index) !== null);
  const partner = stems[mate]!;
  const rule = link
    ? t(
        `${x}配${y}，正是五合中的一组。两字相合不等于五行已经改变。`,
        `${x} and ${y} form one of the five pairs. This does not establish a change of element.`,
        `${x} dan ${y} ialah satu daripada lima pasangan. Ini tidak membuktikan perubahan unsur.`,
        `${x}, ${y} ஐந்து இணைகளில் ஒன்று. இதனால் மூலகம் மாறியதாகக் கொள்ள முடியாது.`,
      )
    : t(
        `五合表里与${x}配对的是${partner}，这里另一字是${y}，所以没有天干五合。`,
        `In the five-pair list ${x} goes with ${partner}. The other letter here is ${y}, so there is no stem pair.`,
        `Senarai lima pasangan memadankan ${x} dengan ${partner}. Di sini huruf kedua ialah ${y}, jadi tiada gabungan batang.`,
        `ஐந்து இணைகளில் ${x} உடன் சேர்வது ${partner}. இங்குள்ள மற்ற எழுத்து ${y} என்பதால் தண்டு இணைவு இல்லை.`,
      );
  return {
    label: t('天干', 'Stems', 'Batang', 'தண்டுகள்'),
    explanation: t(
      '先看每柱的第一个字，叫天干。五行的生、克讲的是支持或制约，五合查的是五组特定的字。两种读法要分开。',
      'A stem is the first character. How the elements support or restrain one another is a different question from whether two stems form one of five named pairs.',
      'Batang ialah aksara pertama. Unsur boleh menyokong atau mengawal satu sama lain. Gabungan batang pula merujuk kepada lima pasangan tertentu.',
      'முதல் எழுத்து தண்டு. மூலகங்கள் ஒன்றை ஒன்று வளர்ப்பதும் கட்டுப்படுத்துவதும் ஒரு கணக்கு. ஐந்து குறிப்பிட்ட தண்டு இணைகள் வேறு கணக்கு.',
    ),
    example: join([line + t('。', '.', '.', '.'), rule]),
  };
}

function lastLetters(a: Cast, b: Cast, links: PairLink[], w: Words) {
  const { t, names, join } = w;
  const x = branches[a.branch]!,
    y = branches[b.branch]!;
  const hits = links.filter((id) => id !== 'stem');
  const mate = Array.from(branches).findIndex((_, i) => branchRelations(a.branch, i).includes('combine'));
  const label = t('地支', 'Branches', 'Cabang', 'கிளைகள்');
  const definitions = {
    combine: t(
      '六合是十二地支中固定的六对，这里有相互呼应的意思。',
      'A pairing is one of six named pairs, a symbol of connection.',
      'Gabungan ialah satu daripada enam pasangan yang melambangkan keserasian.',
      'ஆறு கிளை இணைகளில் ஒன்று. இது இணக்கத்தின் குறியீடு.',
    ),
    clash: t(
      '六冲指两支在十二支中正好相对，传统上用来观察差异。',
      'A clash means the branches sit opposite each other in the cycle of twelve. It suggests a contrast.',
      'Pertembungan bermakna kedua-duanya bertentangan dalam kitaran dua belas. Ia menandakan perbezaan.',
      'பன்னிரண்டு கிளை வட்டத்தில் எதிரெதிரே இருப்பவை மோதல் எனப்படும். இது வேறுபாட்டைக் குறிக்கிறது.',
    ),
    punish: t(
      '刑提示可能互相牵制，单凭这两个位置不能判定三刑齐全。',
      'Xing can suggest constraints. Two positions alone cannot establish a three-way pattern.',
      'Xing boleh menandakan kekangan. Dua kedudukan sahaja tidak membuktikan pola tiga cabang.',
      'சிங் என்பது கட்டுப்பாட்டின் குறி. இரு இடங்கள் மட்டும் மூன்று கிளை அமைப்பை நிரூபிக்காது.',
    ),
    harm: t(
      '害在这里指不易察觉的牵制，不能据此断定谁会伤害谁。',
      'Harm is the traditional name for a less visible tension. It predicts no injury.',
      'Hai menandakan kekangan yang kurang jelas. Ia tidak meramalkan kecederaan.',
      'ஹாய் என்பது மறைமுக அழுத்தத்தின் பெயர். இதனால் ஒருவர் மற்றவரைக் காயப்படுத்துவார் என்று சொல்ல முடியாது.',
    ),
  };
  return {
    label,
    explanation: t(
      '再看每柱的第二个字，叫地支。这里分别查六合、六冲、刑、害。同一对字可以同时符合两条规则。',
      'The second character is the branch. We check pairing, clash, Xing and harm separately. More than one rule can apply.',
      'Aksara kedua ialah cabang. Gabungan, pertembungan, Xing dan Hai diperiksa berasingan. Beberapa aturan boleh berlaku serentak.',
      'இரண்டாம் எழுத்து கிளை. இணைவு, மோதல், சிங், ஹாய் ஆகியவற்றைத் தனித்தனியாகப் பார்க்கிறோம். ஒரே இணைக்கு பல விதிகள் பொருந்தலாம்.',
    ),
    example: hits.length
      ? x +
        ' × ' +
        y +
        ' · ' +
        hits.map((id) => names.links[id]).join(' / ') +
        '　' +
        join(hits.map((id) => definitions[id]))
      : t(
          `${x}和${y}在这四类里都没配上。以六合为例，和${x}相合的是${branches[mate]}。这个结果只限于这两个地支。`,
          `${x} and ${y} do not meet any of these four rules. For example, the branch paired with ${x} is ${branches[mate]}. This applies only to these two branches.`,
          `${x} dan ${y} tidak memenuhi keempat-empat aturan. Contohnya, pasangan ${x} ialah ${branches[mate]}. Hasil ini terhad kepada dua cabang ini.`,
          `${x}, ${y} நான்கு விதிகளிலும் இணையாகவில்லை. எடுத்துக்காட்டாக ${x} உடன் இணைவது ${branches[mate]}. இது இந்த இரு கிளைகளுக்கு மட்டுமே பொருந்தும்.`,
        ),
  };
}

export function pairLesson(
  a: Pillar,
  b: Pillar,
  row: number,
  col: number,
  links: PairLink[] | null,
  locale: Locale,
): ReadingLesson {
  const w = wording(locale);
  const { t, names, focus, text } = w;
  const pillar = t('柱位', 'Pillars', 'Tiang', 'தூண்கள்');
  const title = t(
    '这两柱怎么看？',
    'How to read these pillars',
    'Cara membaca dua tiang ini',
    'இந்தத் தூண்களைப் படிப்பது எப்படி?',
  );
  const explain = t(
    '年、月、日、时各用两个字记录，叫一柱。选不同的柱，看的生活侧面也不同。',
    'Year, month, day and birth hour each have a pair of characters called a pillar. The position changes the theme.',
    'Tahun, bulan, hari dan jam lahir masing-masing mempunyai dua aksara yang dipanggil tiang. Kedudukan mengubah tema.',
    'பிறந்த ஆண்டு, மாதம், நாள், நேரம் ஒவ்வொன்றையும் குறிக்கும் இரு எழுத்துகள் ஒரு தூண். அதன் இடத்தைப் பொறுத்து கருத்து மாறும்.',
  );
  const side = (n: number, i: number, p: Pillar) =>
    [names.people[n], text.names[i], known(p) ? stems[p.stem]! + branches[p.branch]! : '—'].join(' ');
  const label = (n: number, i: number, p: Pillar) => side(n, i, p) + ' · ' + focus[i];
  const example = label(0, row, a) + '\n' + label(1, col, b);
  const position = { label: pillar, explanation: explain, example };
  if (!known(a) || !known(b) || !links)
    return {
      title,
      topics: [
        position,
        {
          label: t('资料未定', 'Unknown', 'Belum pasti', 'தெரியவில்லை'),
          explanation: t(
            '某一柱没有确定下来，不能当成两柱没有联系。',
            'A missing pillar prevents a comparison. It does not establish that a link is absent.',
            'Tiang yang belum pasti menghalang perbandingan. Ini tidak bererti tiada hubungan.',
            'தூண் தெரியாவிட்டால் ஒப்பிட முடியாது. தொடர்பு இல்லை என்று பொருளல்ல.',
          ),
          example: t(
            '选择两边都有字的柱再试。',
            'Try a position with both pillars available.',
            'Pilih dua tiang yang mempunyai aksara.',
            'இரு பக்கமும் எழுத்துகள் உள்ள தூண்களைத் தேர்ந்தெடுக்கவும்.',
          ),
        },
      ],
    };
  const first = firstLetters(a, b, links.includes('stem'), w);
  const second = lastLetters(a, b, links, w);
  const useBranch = col === 2;
  const mark = useBranch ? b : a;
  const key = useBranch ? second.label : first.label;
  const target = useBranch ? side(1, col, b) : side(0, row, a);
  const start = stems[mark.stem]!,
    end = branches[mark.branch]!;
  return {
    title,
    topics: [position, first, second],
    quiz: {
      question: t(
        `${target}，哪一个字是${key}？`,
        `${target} · Which character is the ${useBranch ? 'branch' : 'stem'}?`,
        `${target} · Aksara manakah ${useBranch ? 'cabang' : 'batang'}?`,
        `${target} · எந்த எழுத்து ${useBranch ? 'கிளை' : 'தண்டு'}?`,
      ),
      choices: [start, end],
      answer: useBranch ? 1 : 0,
      why: t(
        `第一个字「${start}」是天干，第二个字「${end}」是地支。`,
        `The first character ${start} is the stem. The second, ${end}, is the branch.`,
        `Aksara pertama ${start} ialah batang. Aksara kedua ${end} ialah cabang.`,
        `முதல் எழுத்து ${start} தண்டு. இரண்டாம் எழுத்து ${end} கிளை.`,
      ),
    },
  };
}
