import type { Locale } from '../data/repository';
import { branchRelations, stemCombination } from './baziRelationsRules';
import { branches, stems, tr } from './common';
import { linkKind } from './pairInsightFacts';
import type { compareCharts } from './pairRules';
import { selectionPositions } from './pairSelection';
import { selectionQuestion } from './pairSelectionScenes';
import { pairSignal } from './pairSignal';

type BoardData = { pillars: [string[], string[]]; grid: ReturnType<typeof compareCharts>['grid'] };

function resolve({ pillars, grid }: BoardData, row: number, col: number) {
  const left = pillars[0][row],
    right = pillars[1][col],
    links = grid[row]?.[col];
  if (!links || left?.length !== 2 || right?.length !== 2) return null;
  const a = stems.indexOf(left[0]!),
    b = stems.indexOf(right[0]!);
  const x = branches.indexOf(left[1]!),
    y = branches.indexOf(right[1]!);
  if (Math.min(a, b, x, y) < 0) return null;
  // A second position must be verified too, even when the selected cell is current.
  const expected = branchRelations(x, y);
  const paired = stemCombination(a, b) !== null;
  if (
    links.includes('stem') !== paired ||
    expected.length + Number(paired) !== links.length ||
    !expected.every((link) => links.includes(link))
  )
    return null;
  const evidence = [
    ...(paired ? [[a, b].sort().join('-')] : []),
    ...(expected.length ? ['branch-' + [x, y].sort().join('-')] : []),
  ];
  return { left, right, links, kind: linkKind(links), evidence, row };
}

type Cell = NonNullable<ReturnType<typeof resolve>>;

function otherPosition(data: BoardData, current: Cell, col: number) {
  // Prefer fresh evidence with a different reading. The order breaks ties only.
  const candidates = [2, 1, 3, 0]
    .filter((i) => i !== current.row && i !== col)
    .map((i) => resolve(data, i, i))
    .filter((cell): cell is Cell => !!cell && cell.links.length > 0);
  const fresh = candidates.filter((cell) => cell.evidence.some((key) => !current.evidence.includes(key)));
  return fresh.find((cell) => cell.kind !== current.kind) ?? fresh[0] ?? candidates[0];
}

function meaning(locale: Locale, cell: Cell, other: Cell | undefined, col: number) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { row, kind } = cell;
  if (row === 0 && col === 0 && kind === 'none' && other?.row === 2) {
    if (other.kind === 'bond')
      return t(
        '出生日的相合不能说明两家习惯相同。比如同样看重关心，有人喜欢常被问候，有人更喜欢有需要时再开口。',
        'A day pairing tells us little about family habits. Care might mean frequent check-ins to one person and room to ask for help to another.',
        'Padanan hari tidak membuktikan kebiasaan keluarga sama. Ada yang suka kerap ditanya khabar, ada yang mahu meminta bantuan sendiri apabila perlu.',
        'நாள் இணைவால் குடும்பப் பழக்கங்கள் ஒன்றெனக் கூற முடியாது. ஒருவர் அடிக்கடி நலம் விசாரிப்பதை விரும்பலாம். மற்றவர் தேவைப்படும்போது உதவி கேட்க விரும்பலாம்.',
      );
    if (other.kind === 'tension')
      return t(
        '不能把出生日的差异归因于家庭。比如不习惯当场表态，可能只是需要时间想一想。可以问本人希望当面谈，还是想好再回复。',
        'The day contrast cannot be traced to upbringing. A pause might simply mean someone needs time. Ask whether they prefer to talk now or reply later.',
        'Perbezaan tanda hari tidak boleh dikaitkan terus dengan didikan. Seseorang mungkin perlu masa berfikir. Tanya sama ada mahu berbincang sekarang atau menjawab kemudian.',
        'நாள் வேறுபாட்டுக்குக் குடும்ப வளர்ப்பே காரணம் எனக் கூற முடியாது. சிந்திக்க நேரம் தேவைப்படலாம். இப்போதே பேச விருப்பமா அல்லது பிறகு பதில் தர விருப்பமா எனக் கேளுங்கள்.',
      );
  }
  if (row !== col || !other || kind === 'none')
    return selectionQuestion(row, col, locale, kind === 'tension' || kind === 'mixed')!.check;
  if (other.evidence.every((key) => cell.evidence.includes(key))) {
    return t(
      '这里又出现了同一组字。换了话题，依据还是同一处，不能算成两次印证。',
      'The same signs recur under a different topic. They offer no independent confirmation.',
      'Aksara yang sama muncul dalam topik lain. Ini bukan bukti kedua yang berasingan.',
      'வேறொரு தலைப்பில் அதே எழுத்துகள் மீண்டும் வருகின்றன. இவை தனித்தனி ஆதாரங்கள் அல்ல.',
    );
  }
  const axes = [row, other.row].sort().join('');
  const mixed = kind === 'mixed' || other.kind === 'mixed';
  const together = kind === 'bond' && other.kind === 'bond';
  switch (axes) {
    case '23': {
      const day = row === 2 ? cell : other;
      if (day.kind === 'bond' && !together)
        return t(
          '即使聊得投契，也要分开看两件事：想走向哪里、希望多快走到。方向相同，时间未必相同。',
          'Even if conversation flows, agreeing on a destination and agreeing on when to get there are separate questions.',
          'Walaupun seronok berbual, matlamat yang sama belum tentu bermakna tempoh yang sama.',
          'உரையாடல் இயல்பாக அமைந்தாலும் ஒரே இலக்கை அடைய இருவரும் விரும்பும் காலம் மாறலாம்.',
        );
      if (day.kind === 'tension')
        return t(
          '如果一个人想早点谈未来，另一个想慢一点，先分清是开口的时机不同，还是想要的未来不同。前者可以约个双方都舒服的时间再谈。',
          'If one person wants to talk sooner, distinguish timing from the goal itself. A later conversation may resolve a timing difference.',
          'Jika seorang mahu berbincang lebih awal, bezakan masa berbincang daripada matlamat. Jika hanya soal masa, cari waktu yang selesa untuk kedua-duanya.',
          'ஒருவர் முன்பே பேச விரும்பினால், பேசும் நேரம் மாறுகிறதா அல்லது இலக்கே மாறுகிறதா எனப் பாருங்கள். நேரம் மட்டுமே சிக்கலெனில் பிறகு பேசலாம்.',
        );
      return t(
        '愿意谈未来和愿意作承诺是两回事。只有双方都说清楚愿意做到哪一步，才知道打算有多少重叠。',
        'Talking about the future and making a commitment are different. Compare what each person is willing to commit to.',
        'Berbincang tentang masa depan berbeza daripada berjanji. Bandingkan komitmen yang rela dibuat oleh setiap orang.',
        'எதிர்காலம் பற்றிப் பேசுவதும் உறுதி அளிப்பதும் வேறு. இருவரும் எதைச் செய்யத் தயாராக உள்ளனர் என்பதை ஒப்பிடுங்கள்.',
      );
    }
    case '12':
      return together
        ? t(
            '两处都有配对。放到生活里，可以看各自方便联系的时间，是否也正好是对方希望收到回应的时间。',
            'Both positions show a pairing. Compare when each person is available with when the other would welcome a reply.',
            'Kedua-dua kedudukan berpasangan. Bandingkan waktu lapang masing-masing dengan waktu pihak lain mengharapkan balasan.',
            'இரு இடங்களிலும் இணைவு உள்ளது. ஒருவர் பதில் தரக்கூடிய நேரமும் மற்றவர் எதிர்பார்க்கும் நேரமும் பொருந்துகிறதா எனப் பாருங்கள்.',
          )
        : t(
            '如果回复比预期晚，先看那段时间是否方便。没空回复和希望少联系，需要本人给出不同的答案。',
            'If a reply comes later than expected, check availability first. Being busy and wanting less contact are different explanations.',
            'Jika balasan lambat, semak dahulu sama ada orang itu lapang. Sibuk dan mahu kurang berhubung berbeza.',
            'பதில் தாமதமானால் முதலில் நேரமிருந்ததா என அறியுங்கள். நேரமின்மையும் தொடர்பைக் குறைக்க விரும்புவதும் வேறு.',
          );
    case '02':
      return t(
        '从小听惯的说话方式，未必是现在喜欢的。比如有人习惯直接表达，却希望别人提意见时先问一句是否方便。',
        'A familiar style may differ from a preferred one. Someone who speaks directly may still like to be asked before receiving advice.',
        'Cara bercakap yang biasa didengar mungkin berbeza daripada pilihan kini. Orang yang berterus terang mungkin mahu ditanya dahulu sebelum dinasihati.',
        'பழகிய பேச்சுமுறையும் விரும்பும் முறையும் மாறலாம். நேரடியாகப் பேசுபவரும் அறிவுரை சொல்லும் முன் அனுமதி கேட்பதை விரும்பலாம்.',
      );
    case '01':
      return t(
        '把从小习惯的做法和现在自己会选的做法分开看。比如家里一向提前安排，自己有选择时，还会提前多久决定？',
        'Compare family routines with personal choices. If plans were made early at home, how much notice would each person choose today?',
        'Bandingkan kebiasaan keluarga dengan pilihan sendiri. Jika keluarga merancang awal, berapa awal setiap orang mahu membuat keputusan sekarang?',
        'குடும்ப வழக்கத்தையும் இன்றைய விருப்பத்தையும் ஒப்பிடுங்கள். வீட்டில் முன்கூட்டியே திட்டமிட்டிருந்தால் இன்று எவ்வளவு முன்பு முடிவெடுக்க விரும்புகிறீர்கள்?',
      );
    case '03':
      return t(
        '成长经历只能说明什么做法比较熟悉。谈到未来，愿意保留的习惯才有参考价值，想改变的部分也值得听。',
        'Upbringing tells you what feels familiar. For future plans, compare what each person wants to keep and what they would change.',
        'Didikan memberi gambaran tentang kebiasaan. Untuk masa depan, bandingkan amalan yang ingin diteruskan dan diubah oleh setiap orang.',
        'வளர்ப்பு எது பழக்கமானது என்பதைக் காட்டும். இனி எவற்றைத் தொடரவும் மாற்றவும் விரும்புகிறார்கள் என ஒப்பிடுங்கள்.',
      );
    default:
      return mixed
        ? t(
            '如果都认同一个方向，可以再看平时有没有条件持续做到。愿意投入多少时间，和实际能腾出多少时间，可能有差距。',
            'Even with a shared aim, compare the time each person wants to give with what their routine actually allows.',
            'Walaupun matlamat sama, bandingkan masa yang ingin diluangkan dengan masa yang benar-benar ada.',
            'இலக்கு ஒன்றாக இருந்தாலும் ஒதுக்க விரும்பும் நேரத்தையும் நடைமுறையில் கிடைக்கும் நேரத்தையும் ஒப்பிடுங்கள்.',
          )
        : selectionQuestion(1, 3, locale, !together)!.check;
  }
}

export function pairBoardReading(
  locale: Locale,
  { row, col }: { row: number; col: number },
  data: BoardData,
) {
  const cell = resolve(data, row, col);
  if (!cell) return null;
  const other = otherPosition(data, cell, col);
  const signal = (value: Cell) => pairSignal(locale, value.left, value.right, value.links);
  return {
    headline: signal(cell),
    explanation: meaning(locale, cell, other, col),
    comparison: other ? selectionPositions(locale)[other.row] + ' · ' + signal(other) : '',
  };
}
