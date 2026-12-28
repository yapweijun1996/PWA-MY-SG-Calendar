import type { Locale } from '../data/repository';
import { branches, stems, tr } from './common';
import { linkKind, type PairFacts } from './pairInsightFacts';
import { baziLabels } from './baziLabels';
import { pairSignal } from './pairSignal';
import { selectionQuestion } from './pairSelectionScenes';
import { insightLabels } from './pairInsightLabels';

// Use the same counterexample as the detailed report. A repeated pairing
// contributes no independent evidence, even if it appears in a new position.
function secondView({ first, repeated }: PairFacts, locale: Locale) {
  if (!first || repeated) return null;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { left, right, links } = first;
  const kind = linkKind(links);
  const scene = selectionQuestion(left.index, right.index, locale, kind === 'tension' || kind === 'mixed');
  if (!scene) return null;
  const { names } = baziLabels(locale);
  const glyph = ({ value }: typeof left) => stems[value.stem]! + branches[value.branch]!;
  const a = names[left.index]!,
    b = names[right.index]!;
  const label =
    left.index === right.index
      ? t(`再看双方${a}，`, `Both ${a} signs · `, `Kedua-dua tanda ${a} · `, `இருவரின் ${a} குறிகளில் `)
      : t(
          `再看男方${a}和女方${b}，`,
          `His ${a} and her ${b} · `,
          `${a} lelaki dan ${b} wanita · `,
          `ஆணின் ${a}, பெண்ணின் ${b} · `,
        );
  const signal = pairSignal(locale, glyph(left), glyph(right), links);
  return { kind, scene, evidence: label + signal };
}

// The two directions yield six possible pairs of roles. A question is a prompt
// for discussion, never an observation about what either person does.
export function pairFirstLook(facts: PairFacts, locale: Locale) {
  const { day, sides, comparison } = facts;
  const left = sides[0]?.otherGod;
  const right = sides[1]?.otherGod;
  if (!day || left == null || right == null || comparison.summary === 'missing') return null;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { focus } = insightLabels(locale);
  const topics = [
    {
      title: t(
        '听取意见，也保留自己决定的空间',
        'Advice and personal choice',
        'Pandangan dan pilihan sendiri',
        'ஆலோசனையும் சொந்த முடிவும்',
      ),
      question: t(
        '怎样听取别人的意见，又保留自己的决定权？',
        'How can you consider another view and still make your own decision?',
        'Bagaimana anda boleh mendengar pandangan lain sambil membuat keputusan sendiri?',
        'பிறர் கருத்தைக் கேட்டும் சொந்த முடிவை எப்படி எடுக்கலாம்?',
      ),
      example: t(
        '你习惯先听听别人的想法，还是先形成自己的判断？',
        'Do you prefer to hear other views first or form your own opinion first?',
        'Anda lebih suka mendengar pandangan orang dahulu atau membentuk pendapat sendiri?',
        'முதலில் பிறர் கருத்தைக் கேட்பீர்களா, உங்கள் கருத்தை முதலில் உருவாக்குவீர்களா?',
      ),
      advice: t(
        '给意见前，先问对方想听建议，还是想自己想一想。',
        'Before offering advice, ask whether it would help or whether time to think would be better.',
        'Sebelum memberi nasihat, tanya sama ada cadangan atau masa untuk berfikir lebih membantu.',
        'ஆலோசனை சொல்லும் முன் யோசிக்க நேரம் வேண்டுமா அல்லது ஆலோசனை வேண்டுமா எனக் கேளுங்கள்.',
      ),
    },
    {
      title: t(
        '愿意分享多少，想保留多少个人空间',
        'Openness and personal space',
        'Keterbukaan dan ruang peribadi',
        'பகிர்வும் தனி இடமும்',
      ),
      question: t(
        '哪些话题愿意主动聊，哪些更希望由自己决定何时再说？',
        'What feels easy to share, and what would you rather discuss in your own time?',
        'Apa yang mudah dikongsi dan apa yang anda mahu bincangkan apabila bersedia?',
        'எதை இயல்பாகப் பகிர்வீர்கள், எதை உங்கள் நேரத்தில் பேச விரும்புவீர்கள்?',
      ),
      example: t(
        '聊到个人感受时，你喜欢别人主动问，还是等你自己说？',
        'When it comes to feelings, would you prefer someone to ask or to let you bring them up?',
        'Tentang perasaan, anda lebih suka orang bertanya atau menunggu anda bercerita sendiri?',
        'உணர்வுகளைப் பற்றி மற்றவர் கேட்பது பிடிக்குமா, நீங்களாகப் பேசும்வரை காத்திருப்பது பிடிக்குமா?',
      ),
      advice: t(
        '想多了解一点时，先问对方是否方便继续聊，允许对方暂时不答。',
        'Before asking for more detail, check whether it is a good time and leave room to decline.',
        'Sebelum bertanya lebih lanjut, pastikan masanya sesuai dan beri ruang untuk tidak menjawab.',
        'மேலும் கேட்கும் முன் பேச வசதியா எனக் கேட்டு பதில் தராமலும் இருக்க இடமளியுங்கள்.',
      ),
    },
    {
      title: t(
        '关心的方式和思考的空间',
        'Care and time to think',
        'Perhatian dan ruang berfikir',
        'அக்கறையும் சிந்திக்க நேரமும்',
      ),
      question: t(
        '怎样的回应能让人感觉受到关心，也有时间想清楚？',
        'What kind of response feels supportive while leaving time to think?',
        'Apakah respons yang menunjukkan perhatian sambil memberi ruang untuk berfikir?',
        'எப்படிப் பதிலளித்தால் அக்கறையும் சிந்திக்க நேரமும் கிடைக்கும்?',
      ),
      example: t(
        '还没想清楚时，你想边说边理顺，还是先安静想一想？',
        'Would you rather think aloud or have quiet time to sort out your thoughts?',
        'Anda lebih suka menyusun fikiran sambil bercakap atau berfikir sendiri dahulu?',
        'பேசிக்கொண்டே எண்ணங்களைத் தெளிவுபடுத்த விரும்புகிறீர்களா, முதலில் அமைதியாக யோசிக்க விரும்புகிறீர்களா?',
      ),
      advice: t(
        '先问现在想不想聊，别把一时沉默当成明确的答复。',
        'Check whether now is a good time to talk before drawing conclusions from silence.',
        'Tanya dahulu sama ada sekarang sesuai untuk berbual. Jangan anggap diam sebagai jawapan yang pasti.',
        'இப்போது பேச வசதியா எனக் கேளுங்கள். மௌனத்தை உறுதியான பதிலாக எடுத்துக்கொள்ள வேண்டாம்.',
      ),
    },
    {
      title: t(
        '说出不同意见，也让人感到被听见',
        'Speaking up and feeling heard',
        'Menyuarakan pandangan dan didengari',
        'கருத்தைச் சொல்வதும் கேட்கப்படுவதும்',
      ),
      question: t(
        '如果看法不同，怎样确认彼此都听懂了？',
        'If views differ, how could you tell whether each person felt heard?',
        'Jika pendapat berbeza, bagaimana hendak memastikan kedua-duanya rasa didengari?',
        'கருத்துகள் மாறினால் இருவரின் கருத்தும் புரிந்ததா என எப்படித் தெரியும்?',
      ),
      example: t(
        '听到不同意见时，怎样的回应会让你愿意继续说？',
        'When someone sees things differently, what response helps you keep talking?',
        'Apabila pandangan berbeza, respons apa yang membuat anda selesa untuk terus bercakap?',
        'மற்றவர் வேறுபட்ட கருத்தைச் சொன்னால் எந்தப் பதில் தொடர்ந்து பேச உதவும்?',
      ),
      advice: t(
        '表达不同意见前，先用自己的话复述重点，问问有没有理解错。',
        'Before disagreeing, put the key point in your own words and ask whether you understood it.',
        'Sebelum menyatakan perbezaan pendapat, ulang isi utama dengan kata sendiri dan semak pemahaman anda.',
        'வேறு கருத்தைச் சொல்லும் முன் முக்கியக் கருத்தை உங்கள் சொற்களில் சொல்லிச் சரியாகப் புரிந்தீர்களா எனக் கேளுங்கள்.',
      ),
    },
    {
      title: t(
        '遇到变化，先弄清能调整什么',
        'What can change and who can decide',
        'Apa yang boleh diubah dan siapa boleh memutuskan',
        'எதை மாற்றலாம், யார் முடிவு செய்யலாம்',
      ),
      question: t(
        '什么可以灵活调整，什么需要先问过有关的人？',
        'What can be adjusted freely, and what calls for checking with others first?',
        'Apa yang boleh diubah sendiri dan apa yang perlu ditanya kepada pihak terlibat dahulu?',
        'எதைத் தனியாக மாற்றலாம், எதற்கு முதலில் சம்பந்தப்பட்டவர்களிடம் கேட்க வேண்டும்?',
      ),
      example: t(
        '遇到变化时，哪些事你想先商量？',
        'If plans change, what would you like to talk over first?',
        'Apabila keadaan berubah, apa yang anda mahu bincangkan dahulu?',
        'திட்டம் மாறினால் எதை முதலில் பேச விரும்புகிறீர்கள்?',
      ),
      advice: t(
        '先说清自己能调整的部分，再问哪些决定需要另行确认。',
        'Name what you can adjust yourself, then ask which decisions need confirmation.',
        'Nyatakan perkara yang boleh anda ubah sendiri, kemudian tanya keputusan mana yang perlu disahkan.',
        'நீங்கள் மாற்றக்கூடியதை முதலில் சொல்லி எதற்கு உறுதிப்படுத்த வேண்டும் எனக் கேளுங்கள்.',
      ),
    },
    {
      title: t(
        '答应之前，先说清能做到什么',
        'Willingness and a clear commitment',
        'Kesediaan dan persetujuan yang jelas',
        'விருப்பமும் உறுதியான சம்மதமும்',
      ),
      question: t(
        '愿意尝试和明确答应，你会怎样分清？',
        'How do you distinguish willingness to try from a definite commitment?',
        'Bagaimana anda membezakan kesediaan mencuba daripada janji yang pasti?',
        'முயல விரும்புவதையும் உறுதி தருவதையும் எப்படி வேறுபடுத்துவீர்கள்?',
      ),
      example: t(
        '对你来说，怎样的答复才算明确答应？',
        'What kind of reply counts as a clear commitment to you?',
        'Jawapan yang bagaimana anda anggap sebagai janji yang jelas?',
        'எப்படிப்பட்ட பதிலை உறுதியான வாக்காகக் கருதுவீர்கள்?',
      ),
      advice: t(
        '把愿意尝试的和确定能做到的分开说，再确认双方的理解是否一致。',
        'Separate what you would try from what you can reliably do, then check that both are understood.',
        'Bezakan perkara yang sedia dicuba daripada yang pasti dapat dilakukan dan semak sama ada kedua-duanya difahami.',
        'முயல விரும்புவதையும் உறுதியாகச் செய்ய முடிவதையும் தனியே சொல்லிப் புரிந்ததா எனக் கேளுங்கள்.',
      ),
    },
  ] as const;
  const { title, question, example, advice } = topics[Math.min(left, right)]!;
  const stem = day.links.includes('stem');
  const branch = day.links.includes('combine');
  const a = day.left.value,
    b = day.right.value;
  const x = stems[a.stem],
    y = stems[b.stem],
    u = branches[a.branch],
    v = branches[b.branch];
  const pairing =
    stem && branch
      ? t(
          `出生日的前一个字（${x}与${y}）和后一个字（${u}与${v}）都相合。`,
          `The first characters (${x}, ${y}) and the second (${u}, ${v}) each pair up.`,
          `Aksara pertama (${x}, ${y}) dan kedua (${u}, ${v}) masing-masing berpasangan.`,
          `முதல் எழுத்துகளும் (${x}, ${y}) இரண்டாம் எழுத்துகளும் (${u}, ${v}) இணைகின்றன.`,
        )
      : stem
        ? t(
            `出生日的前一个字（${x}与${y}）相合。`,
            `The first characters (${x}, ${y}) form a pair.`,
            `Aksara pertama (${x}, ${y}) berpasangan.`,
            `முதல் எழுத்துகள் (${x}, ${y}) இணைகின்றன.`,
          )
        : t(
            `出生日的后一个字（${u}与${v}）相合。`,
            `The second characters (${u}, ${v}) form a pair.`,
            `Aksara kedua (${u}, ${v}) berpasangan.`,
            `இரண்டாம் எழுத்துகள் (${u}, ${v}) இணைகின்றன.`,
          );
  const context = secondView(facts, locale);
  const sep = locale === 'zh-Hans' ? '' : ' ';
  const comparesHours = Boolean(
    comparison.summary === 'tension' &&
    day.links.includes('clash') &&
    comparison.grid[3]?.[3]?.includes('combine'),
  );
  const mixedHour = comparesHours && linkKind(comparison.grid[3]![3]!) === 'mixed';
  const dayLead = mixedHour
    ? t(
        '出生日相冲，出生时段既合又有牵制。',
        'The days clash. The hours show both a match and tension.',
        'Hari bertentangan. Waktu lahir menunjukkan padanan dan ketegangan.',
        'நாள்கள் எதிரெதிரே உள்ளன. நேரத்தில் இணைவும் முரணும் உள்ளன.',
      )
    : comparesHours
      ? t(
          '出生日相冲，出生时段却有相合。',
          'The days clash, while the hour signs pair.',
          'Hari bertentangan, tetapi tanda waktu lahir berpasangan.',
          'நாள் குறிகள் எதிரெதிரே உள்ளன. நேரக் குறிகள் இணைகின்றன.',
        )
      : {
          union:
            stem && branch
              ? t(
                  '出生日有两处相合。',
                  'Both day signs pair up.',
                  'Kedua-dua tanda hari berpadanan.',
                  'இரு நாள் குறிகளும் இணைகின்றன.',
                )
              : t(
                  '出生日有一处相合。',
                  'One set of day signs pairs up.',
                  'Satu pasangan tanda hari berpadanan.',
                  'ஒரு ஜோடி நாள் குறிகள் இணைகின்றன.',
                ),
          mixed: t(
            '出生日既有相合，也有牵制。',
            'The days show a pairing and tension.',
            'Hari menunjukkan padanan dan ketegangan.',
            'நாள் குறிகளில் இணைவும் முரணும் உள்ளன.',
          ),
          tension: day.links.includes('clash')
            ? t(
                '出生日的两个地支位置相对。',
                'The day branches sit opposite each other.',
                'Cabang hari bertentangan.',
                'நாள் கிளைகள் எதிரெதிராக உள்ளன.',
              )
            : t(
                '出生日提示可以核对彼此的期待。',
                'The days suggest comparing expectations.',
                'Tanda hari mengajak anda menyemak harapan.',
                'நாள் குறிகள் எதிர்பார்ப்புகளை ஒப்பிடத் தூண்டுகின்றன.',
              ),
          neutral: t(
            '出生日未见明显的合或冲。',
            'The days show no listed pairing or clash.',
            'Tiada padanan atau pertembungan pada hari lahir.',
            'நாள் குறிகளில் இணைவும் மோதலும் இல்லை.',
          ),
        }[comparison.summary];
  const lead =
    context && comparison.summary === 'union' && context.kind !== 'bond'
      ? t(
          '出生日虽合，换个位置看也有差异。',
          'The days pair, but other signs point to differences.',
          'Hari sepadan, tetapi tanda lain menunjukkan perbezaan.',
          'நாள்கள் இணைந்தாலும் வேறு இடத்தில் வேறுபாடும் உண்டு.',
        )
      : dayLead;
  const dayAnswer = {
    neutral: t(
      '两个出生日没有明显的配对。凭这一点判断不了两人合不合。',
      'No listed link stands out between the days. That alone cannot tell you how well two people get along.',
      'Tiada padanan yang tersenarai antara hari lahir. Ini sahaja tidak menentukan keserasian.',
      'பிறந்த நாட்களுக்குப் பட்டியலில் தொடர்பு இல்லை. இதை மட்டும் வைத்துப் பொருத்தம் சொல்ல முடியாது.',
    ),
    union: t(
      '按传统排法，两个出生日有相合的地方。实际合不合拍，还要看两人怎么相处。',
      'The birth days match in the traditional chart. How the two people get along depends on their actual interactions.',
      'Hari lahir ini sepadan mengikut carta tradisional. Keserasian sebenar bergantung pada cara mereka berinteraksi.',
      'மரபுப்படி பிறந்த நாட்களில் இணைவு உள்ளது. உண்மையான பொருத்தம் இருவரும் எப்படிப் பழகுகிறார்கள் என்பதைப் பொறுத்தது.',
    ),
    mixed: t(
      '同一组字里，既有相合的地方，也有提醒留意差异的地方。不能只凭一面下结论。',
      'The same signs suggest both a match and a reason to explore differences. Neither alone decides compatibility.',
      'Aksara yang sama menunjukkan padanan dan mengajak kita menyemak perbezaan. Jangan putuskan keserasian daripada satu sudut sahaja.',
      'ஒரே குறிகளில் இணைவும் வேறுபாட்டை ஆராயும் வாய்ப்பும் உள்ளன. ஒன்றை மட்டும் வைத்து முடிவு செய்ய முடியாது.',
    ),
    tension: comparesHours
      ? t(
          '出生日和出生时段给出的线索不同。只挑一个看，容易误判。',
          'The days and hours point in different directions. Either one alone gives an incomplete picture.',
          'Hari dan waktu lahir memberi petunjuk berbeza. Melihat satu sahaja tidak memberikan gambaran penuh.',
          'நாளும் நேரமும் வெவ்வேறு குறிப்புகள் தருகின்றன. ஒன்றை மட்டும் பார்த்தால் முழுப் படம் கிடைக்காது.',
        )
      : t(
          '这组字提醒人留意差异。两个人是否合适，还得看遇到分歧时怎么谈。',
          'These signs invite a look at differences. How the two people discuss them matters more for real compatibility.',
          'Aksara ini mengajak kita meneliti perbezaan. Cara mereka membincangkannya lebih penting untuk keserasian sebenar.',
          'இந்தக் குறிகள் வேறுபாடுகளை ஆராயத் தூண்டுகின்றன. இருவரும் அவற்றை எப்படிப் பேசுகிறார்கள் என்பதைக் கவனியுங்கள்.',
        ),
  }[comparison.summary];
  const dayFinding = {
    neutral: t(
      '只比出生日的两组字，没有查到常见的相合或冲突。这不能说明两个人不合。',
      'The birth days show none of the listed links. That says nothing about whether you are compatible.',
      'Hari lahir tidak menunjukkan kaitan yang disenaraikan. Ini tidak bermakna anda tidak serasi.',
      'பிறந்த நாட்களில் பட்டியலிட்ட இணைவு இல்லை. இதனால் பொருத்தம் இல்லை எனக் கூற முடியாது.',
    ),
    union: t(
      pairing + '想法是否一致，还得问彼此。',
      pairing + ' Only each person can say if their views match.',
      pairing + ' Tanya sama ada pandangan masing-masing sepadan.',
      pairing + ' எதில் உடன்படுகிறீர்கள் எனக் கேளுங்கள்.',
    ),
    mixed: t(
      pairing + '也有牵制，不代表有分歧。',
      pairing + ' The second characters may also signal tension.',
      pairing + ' Aksara kedua turut menunjukkan kemungkinan ketegangan.',
      pairing + ' இரண்டாம் எழுத்துகளில் முரண் குறியும் உள்ளது.',
    ),
    tension: day.links.includes('clash')
      ? comparesHours
        ? t(
            `按传统排法，出生日的「${u}」和「${v}」位置相对，出生时段的一组字却相合。`,
            `The day signs ${u} and ${v} sit opposite each other in the traditional cycle. The hour signs form a pair.`,
            `Tanda hari ${u} dan ${v} bertentangan dalam kitaran tradisional. Tanda waktu lahir pula berpasangan.`,
            `மரபுச் சுழற்சியில் நாள் குறிகள் ${u}, ${v} எதிரெதிரே உள்ளன. பிறந்த நேரக் குறிகள் இணைகின்றன.`,
          )
        : t(
            `出生日的「${u}」和「${v}」位置相对，传统上叫「冲」。这不表示两人会吵架。`,
            `The day signs ${u} and ${v} sit opposite each other. This “clash” does not predict arguments.`,
            `Tanda hari ${u} dan ${v} bertentangan. Ini dipanggil pertembungan, tetapi tidak meramalkan pertengkaran.`,
            `நாள் குறிகள் ${u}, ${v} எதிரெதிரே உள்ளன. இந்த “மோதல்” சண்டை வருமெனக் குறிப்பதில்லை.`,
          )
      : t(
          `传统上会用出生日的「${u}」和「${v}」提醒人核对期待。这不代表已经有分歧。`,
          `The day signs ${u} and ${v} invite a check on expectations. They do not establish disagreement.`,
          `Tanda hari ${u} dan ${v} mengajak kita menyemak jangkaan. Ini tidak membuktikan ada perselisihan.`,
          `நாள் குறிகள் ${u}, ${v} எதிர்பார்ப்புகள் பற்றிக் கேட்க உதவலாம். இதனால் கருத்து வேறுபாடு இருப்பதாகக் கூற முடியாது.`,
        ),
  }[comparison.summary];
  const answer = context ? lead + sep + context.scene.takeaway : dayAnswer;
  // Keep both the day and the second position visible. When a mixed hour
  // appears we must not selectively describe its pairing and omit its tension.
  const dayEvidence =
    stem || branch
      ? comparison.summary === 'mixed'
        ? dayFinding
        : pairing
      : day.links.includes('clash')
        ? t(
            `出生日的${u}与${v}正好相对。`,
            `The day signs ${u} and ${v} are opposite.`,
            `Tanda hari ${u} dan ${v} bertentangan.`,
            `நாள் குறிகள் ${u}, ${v} எதிரெதிரே உள்ளன.`,
          )
        : dayFinding;
  const finding = context ? dayEvidence + sep + context.evidence : dayFinding;
  return {
    context,
    mixedHour,
    title,
    question,
    example,
    advice,
    answer,
    lead,
    finding,
    comparesHours,
    angles: [focus[left]!, focus[right]!],
  };
}
