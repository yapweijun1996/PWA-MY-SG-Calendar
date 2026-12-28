import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { punishmentGroups } from './baziRelationsRules';
import { known } from './baziStrengthRules';
import { branches, stems, tr } from './common';
import { linkKind } from './pairInsightFacts';
import { pairLabels } from './pairLabels';
import { comparePillars, type PairLink } from './pairRules';
import { selectionQuestion } from './pairSelectionScenes';
import { stemRelation, type Pillar } from './protocol';
import { elementLine } from './timelineCalendarLabels';

import { pairSignal } from './pairSignal';

type Resolved = Extract<Pillar, { stem: number }>;
type Selection = {
  signal?: string;
  contrast?: boolean;
  takeaway: string;
  reason: string;
  example: string;
  check: string;
  scope: string;
  positions: [string, string];
};

export function selectionPositions(locale: Locale): readonly string[] {
  return [
    tr(locale, '成长习惯', 'Early habits', 'Tabiat awal', 'வளர்ந்த விதம்'),
    tr(locale, '日常安排', 'Daily routines', 'Rutin harian', 'அன்றாட நடைமுறை'),
    tr(locale, '互动方式', 'Interaction', 'Cara berinteraksi', 'பழகும் விதம்'),
    tr(locale, '长远计划', 'Future plans', 'Rancangan masa depan', 'எதிர்காலத் திட்டம்'),
  ];
}

function evidence(a: Resolved, b: Resolved, links: PairLink[], locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const names = pairLabels(locale).links;
  const elements = baziLabels(locale).elements;
  const gap = locale === 'zh-Hans' ? '' : ' ';
  const x = stems[a.stem]!,
    y = stems[b.stem]!,
    one = elements[a.element]!,
    two = elements[b.element]!;
  const relation =
    a.element === b.element
      ? t(
          x + '和' + y + '同属' + one,
          x + ' and ' + y + ' are both ' + one,
          x + ' dan ' + y + ' sama-sama berunsur ' + one,
          x + ', ' + y + ' இரண்டும் ' + one,
        )
      : elementLine(locale, stemRelation(a.stem, b.stem), x + gap + one, y + gap + two);
  const first = t(
    '看前一个字，' + relation + '。',
    'First characters · ' + relation + '.',
    'Aksara pertama · ' + relation + '.',
    'முதல் எழுத்துகள் · ' + relation + '.',
  );
  const note = [first];
  if (links.includes('stem'))
    note.push(
      t(
        '这两个字也列在' + names.stem + '中。五行的制约与字的配对可以同时成立。',
        names.stem + ' · These signs pair even though one element controls the other.',
        names.stem + ' · Aksara ini berpasangan walaupun satu unsur mengawal yang lain.',
        names.stem + ' · ஒரு தனிமம் மற்றதைக் கட்டுப்படுத்தினாலும் இந்த எழுத்துகள் இணைகின்றன.',
      ),
    );
  else if (!links.length)
    note.push(
      t(
        '这是五行的关系，两字并不在五合表中。',
        'This describes the elements. These characters are not one of the five stem pairs.',
        'Ini hubungan unsur. Aksara ini bukan satu daripada lima pasangan batang.',
        'இது தனிமங்களின் உறவு. இந்த எழுத்துகள் ஐந்து தண்டு இணைகளில் இடம்பெறவில்லை.',
      ),
    );
  const l = branches[a.branch]!,
    r = branches[b.branch]!;
  const pair = locale === 'zh-Hans' ? l + '与' + r : l + ' × ' + r;
  const hits = links.filter((id) => id !== 'stem');
  if (!hits.length) {
    note.push(
      t(
        '再看后一个字，' + pair + '没有构成合、冲、刑、害。',
        'Second characters · ' + pair + ' show no listed branch pair, clash, Xing or harm.',
        'Aksara kedua · ' + pair + ' tiada gabungan cabang, pertembungan, Xing atau Hai.',
        'இரண்டாம் எழுத்துகள் · ' + pair + ' இடையே கிளை இணைவு, மோதல், சிங் அல்லது ஹாய் இல்லை.',
      ),
    );
    return note.join(gap);
  }
  const labels = hits.map((id) => names[id]).join(locale === 'zh-Hans' ? '、' : ' / ');
  note.push(
    t(
      '再看后一个字，' + pair + '这组有' + labels + '。',
      'Second characters · ' + pair + ' · ' + labels + '.',
      'Aksara kedua · ' + pair + ' · ' + labels + '.',
      'இரண்டாம் எழுத்துகள் · ' + pair + ' · ' + labels + '.',
    ),
  );
  if (hits.includes('clash'))
    note.push(
      t(
        '「冲」指它们在十二地支中正好相对。',
        'A clash means opposite positions in the cycle of twelve.',
        'Pertembungan bermaksud kedudukan bertentangan dalam kitaran dua belas cabang.',
        'பன்னிரண்டு கிளைகளில் எதிரெதிரே இருப்பது மோதல் எனப்படுகிறது.',
      ),
    );
  if (hits.includes('combine'))
    note.push(
      t(
        '「六合」指它们是传统列出的六对地支之一。',
        'These branches form one of six traditional pairs.',
        'Dua cabang ini ialah satu daripada enam pasangan tradisional.',
        'இவை மரபில் கூறப்படும் ஆறு கிளை இணைகளில் ஒன்று.',
      ),
    );
  if (hits.includes('punish')) {
    const group =
      a.branch === b.branch
        ? undefined
        : punishmentGroups.find((g) => g.includes(a.branch) && g.includes(b.branch));
    if (group) {
      const trio = group.map((i) => branches[i]).join('');
      const other = branches[group.find((i) => i !== a.branch && i !== b.branch)!]!;
      note.push(
        t(
          '「刑」的线索来自' + trio + '这一组。这格只有其中两字，未见' + other + '，不能说三刑齐全。',
          'The Xing link comes from ' +
            trio +
            '. This cell lacks ' +
            other +
            ', so it cannot establish the full group of three.',
          'Petunjuk Xing datang daripada ' +
            trio +
            '. Sel ini tiada ' +
            other +
            ', maka kumpulan tiga cabang belum lengkap di sini.',
          'சிங் குறி ' +
            trio +
            ' தொகுதியைச் சார்ந்தது. இந்தக் கட்டத்தில் ' +
            other +
            ' இல்லை. மூன்றும் சேர்ந்ததாகக் கொள்ள முடியாது.',
        ),
      );
    } else
      note.push(
        a.branch === b.branch
          ? t(
              '两个' + l + '在传统表里称为「自刑」，可用来反思对自己的要求。',
              'Two occurrences of ' +
                l +
                ' are called self-Xing. Consider expectations you set for yourself.',
              'Dua ' + l + ' disebut Xing kendiri. Teliti tuntutan terhadap diri sendiri.',
              l + ' இருமுறை வருவது சுய சிங் எனப்படுகிறது. உங்களிடமுள்ள எதிர்பார்ப்புகளைப் பாருங்கள்.',
            )
          : t(
              '子卯相刑单看这一对，讨论的是彼此的要求。',
              'The Zi–Mao Xing rule concerns this pair alone. Consider mutual expectations.',
              'Aturan Xing Zi–Mao hanya melibatkan pasangan ini. Perhatikan jangkaan bersama.',
              'ஸி–மாவ் சிங் இந்த இணைக்கு மட்டும் உரியது. பரஸ்பர எதிர்பார்ப்புகளைக் கவனியுங்கள்.',
            ),
      );
  }
  if (hits.includes('harm'))
    note.push(
      t(
        '「害」借指未说开的牵制，不能推断谁会伤害谁。',
        'Harm names a subtle constraint. It predicts no injury.',
        'Hai merujuk kepada kekangan tersirat. Ia tidak meramalkan kecederaan.',
        'ஹாய் மறைமுகத் தடையைக் குறிக்கிறது. யாரும் புண்படுவார்கள் எனக் கணிக்காது.',
      ),
    );
  return note.join(gap);
}

export function pairSelection(
  a: Pillar,
  b: Pillar,
  row: number,
  col: number,
  links: PairLink[] | null,
  locale: Locale,
): Selection {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const fields = selectionPositions(locale);
  const positions: [string, string] = [fields[row] ?? '—', fields[col] ?? '—'];
  const actual = comparePillars(a, b);
  const kind = linkKind(actual ?? []);
  const contrast = kind === 'tension' || kind === 'mixed';
  const question = selectionQuestion(row, col, locale, contrast);
  // A stale cell must not attach another comparison's reading to this pair.
  if (
    !question ||
    !known(a) ||
    !known(b) ||
    !links ||
    !actual ||
    actual.length !== links.length ||
    !actual.every((id) => links.includes(id))
  ) {
    const p = pairLabels(locale),
      bazi = baziLabels(locale);
    const missing = [a, b].flatMap((value, i) =>
      known(value)
        ? []
        : [
            p.people[i] +
              ' · ' +
              bazi.reason('unavailable' in value ? value : { unavailable: 'context' }, i === 0 ? row : col),
          ],
    );
    return {
      positions,
      takeaway: t(
        '暂时无法比较这两个位置。',
        'These positions cannot yet be compared.',
        'Dua kedudukan ini belum dapat dibandingkan.',
        'இந்த இரு இடங்களையும் இப்போது ஒப்பிட முடியாது.',
      ),
      reason:
        missing.join(' ') ||
        t(
          '这格的对照结果无法核实。',
          'This cell could not be verified.',
          'Hasil sel ini tidak dapat disahkan.',
          'இந்தக் கட்டத்தைச் சரிபார்க்க முடியவில்லை.',
        ),
      example: '',
      check: t(
        '请核对出生资料，或先选两边都有字的位置。',
        'Check the birth details or choose two known pillars.',
        'Semak butiran kelahiran atau pilih dua tiang yang diketahui.',
        'பிறப்பு விவரங்களைச் சரிபார்க்கவும் அல்லது தெரிந்த இரண்டு தூண்களைத் தேரவும்.',
      ),
      scope: t(
        '资料未定和查过后没找到配对是两回事。',
        'Missing information does not mean no link was found.',
        'Maklumat belum pasti tidak bermakna tiada kaitan.',
        'தரவு இல்லாததால் தொடர்பில்லை எனக் கொள்ள முடியாது.',
      ),
    };
  }
  const reason = [evidence(a, b, actual, locale), interpret(actual, locale)].join(
    locale === 'zh-Hans' ? '' : ' ',
  );
  const scope = !actual.length
    ? t(
        '只看这两柱，不能说两个人不合。没有本人回答，就先保留未知。',
        'No listed link does not imply incompatibility. Leave unanswered preferences open.',
        'Tiada kaitan tersenarai tidak bermakna tidak serasi. Jangan andaikan pilihan yang belum dinyatakan.',
        'பட்டியலில் இணைவு இல்லாததால் பொருத்தமில்லை எனக் கொள்ள முடியாது. சொல்லாத விருப்பத்தை ஊகிக்க வேண்டாம்.',
      )
    : actual.length > 1
      ? t(
          '同一组字的几种读法不能重复计数。没有本人回答，不能代替任何一方表态。',
          'Several readings of one pair carry no extra weight. They cannot speak for either person.',
          'Beberapa tafsiran bagi satu pasangan tidak menambah beratnya. Jangan andaikan pendirian sesiapa.',
          'ஒரே இணையின் பல வாசிப்புகளுக்குக் கூடுதல் எடை இல்லை. யாருடைய கருத்தையும் ஊகிக்க வேண்டாம்.',
        )
      : t(
          '这格只提供讨论角度。未说出口的想法，不能从盘面推断。',
          'This cell suggests a topic. It cannot reveal unspoken preferences.',
          'Sel ini memberi topik perbincangan. Ia tidak mendedahkan pilihan yang belum dinyatakan.',
          'இது ஒரு பேசுபொருள் மட்டுமே. சொல்லாத விருப்பத்தை இதிலிருந்து அறிய முடியாது.',
        );
  const code = (v: Resolved) => stems[v.stem]! + branches[v.branch]!;
  return {
    positions,
    reason,
    ...question,
    scope,
    contrast,
    signal: pairSignal(locale, code(a), code(b), actual),
  };
}

function interpret(links: PairLink[], locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const pattern = linkKind(links);
  if (pattern === 'none')
    return t(
      '这两柱没有落在所查的几种配对里，不能从这里推断双方想法是否相近。',
      'This comparison has no named link. It says nothing about whether preferences match.',
      'Tiada kaitan tersenarai di sini. Persamaan pilihan tidak dapat disimpulkan.',
      'இங்கு பட்டியலிட்ட தொடர்பு இல்லை. விருப்பங்கள் ஒத்துள்ளனவா என்பதை இதனால் அறிய முடியாது.',
    );
  if (pattern === 'mixed')
    return t(
      '合与牵制同时出现。传统上会分开看哪些想法相近，哪些条件可能不同。',
      'Pairing and tension coexist. The tradition distinguishes possible common ground from differences in conditions.',
      'Gabungan dan kekangan wujud bersama. Tafsiran tradisional membezakan kemungkinan persamaan daripada perbezaan syarat.',
      'இணைவும் தடையும் சேர்ந்துள்ளன. மரபில் பொதுவான விருப்பங்களையும் மாறக்கூடிய நிபந்தனைகளையும் தனித்தனியே பார்க்கிறார்கள்.',
    );
  if (pattern === 'bond')
    return t(
      '相合提示可以找共同点，是否真的相近要听双方的回答。',
      'A pairing suggests looking for common ground. Only the people involved can confirm it.',
      'Gabungan memberi ruang untuk mencari persamaan. Hanya jawapan kedua-dua pihak boleh mengesahkannya.',
      'இணைவு ஒற்றுமையை ஆராய வழிகாட்டுகிறது. இருவரின் பதில்களே அதை உறுதிப்படுத்த முடியும்.',
    );
  if (links.includes('clash'))
    return links.includes('punish')
      ? t(
          '「冲」看节奏和先后次序，「刑」看各自的标准。两者都不能证明现实中有分歧。',
          'A clash draws attention to timing and priorities. Xing concerns personal standards. Neither proves a disagreement.',
          'Pertembungan menyentuh rentak dan keutamaan, Xing pula ukuran masing-masing. Kedua-duanya tidak membuktikan perselisihan.',
          'மோதல் வேகத்தையும் முன்னுரிமையையும் குறிக்கிறது. சிங் தனித்தனி அளவுகோல்களைக் குறிக்கிறது. இவை கருத்து வேறுபாட்டை நிரூபிக்காது.',
        )
      : t(
          '传统上从「冲」看节奏和先后次序，实际是否不同需要另问。',
          'A clash draws attention to timing and priorities. Ask whether they actually differ.',
          'Pertembungan menyentuh rentak dan keutamaan. Tanya sama ada terdapat perbezaan sebenar.',
          'மோதல் வேகத்தையும் முன்னுரிமையையும் குறிக்கிறது. உண்மையில் வேறுபாடு உள்ளதா எனக் கேட்டறியுங்கள்.',
        );
  if (links.includes('harm'))
    return t(
      '这个角度提醒人区分自己期待的回应和对方实际表达的意愿。',
      'Distinguish an expected response from what the other person actually says they want.',
      'Bezakan balasan yang diharapkan daripada kehendak yang dinyatakan sendiri oleh orang lain.',
      'நீங்கள் எதிர்பார்க்கும் பதிலையும் மற்றவர் சொன்ன விருப்பத்தையும் பிரித்துப் பாருங்கள்.',
    );
  return t(
    '传统上从「刑」看个人标准。双方的标准是否相近，要分别听本人怎么说。',
    'Xing draws attention to personal standards. Ask each person before comparing them.',
    'Xing menyentuh ukuran peribadi. Tanya setiap orang sebelum membandingkannya.',
    'சிங் தனிப்பட்ட அளவுகோல்களைக் குறிக்கிறது. ஒப்பிடும் முன் இருவரிடமும் கேளுங்கள்.',
  );
}
