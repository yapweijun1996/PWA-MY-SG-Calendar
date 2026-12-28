import type { Locale } from '../data/repository';
import { tr } from './common';
import type { PairPurpose } from './pairPurpose';
import type { pairSelection } from './pairSelection';

export function pairBoard(
  locale: Locale,
  purpose: PairPurpose,
  row: number,
  col: number,
  reading: ReturnType<typeof pairSelection>,
) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  // pairSelection withholds its prompt for missing or unverified cells. A
  // verified cell with no named link still permits an open conversation.
  if (!reading.example)
    return {
      left: reading.takeaway,
      right: reading.check,
      conclusion: reading.reason,
    };

  // Each position offers two angles anyone can answer. Use one from each
  // selected axis, including when a dial or table selection is off-diagonal.
  const angles = [
    [
      t(
        '从小熟悉的习惯，哪些还想保留？',
        'Which early habits would you keep?',
        'Tabiat sejak kecil mana yang mahu dikekalkan?',
        'எந்தச் சிறுவயதுப் பழக்கத்தைத் தொடர விருப்பம்?',
      ),
      t(
        '哪些事你想按自己的方式做？',
        'What would you do your own way?',
        'Apa yang mahu dibuat mengikut cara sendiri?',
        'எதை உங்கள் வழியில் செய்ய விரும்புகிறீர்கள்?',
      ),
    ],
    [
      t(
        '提前多久知道安排，你会更从容？',
        'How much notice would help?',
        'Berapa awal anda mahu dimaklumkan?',
        'எவ்வளவு முன்னதாகத் தெரிந்தால் வசதி?',
      ),
      t(
        '如果时间有变，怎样调整更方便？',
        'If the time changes, what would help?',
        'Jika masa berubah, apa yang memudahkan anda?',
        'நேரம் மாறினால் எது வசதியாக இருக்கும்?',
      ),
    ],
    [
      t(
        '多久联系一次，你觉得自在？',
        'How often would you like to be in touch?',
        'Berapa kerap anda mahu berhubung?',
        'எவ்வளவு அடிக்கடி பேச விரும்புகிறீர்கள்?',
      ),
      t(
        '忙的时候，你希望别人怎样联系你？',
        'How should someone reach you when you are busy?',
        'Ketika sibuk, bagaimana anda mahu dihubungi?',
        'வேலை அதிகமாகும்போது எப்படித் தொடர்பு கொள்ளலாம்?',
      ),
    ],
    [
      t(
        '谈到未来，你最看重什么？',
        'What matters most to you for the future?',
        'Apa yang paling penting bagi masa depan anda?',
        'எதிர்காலத்தில் எது உங்களுக்கு முக்கியம்?',
      ),
      t(
        '哪些打算有时间要求，哪些可以慢慢来？',
        'Which plans need a date and which can wait?',
        'Rancangan mana perlu tarikh dan mana boleh menunggu?',
        'எந்தத் திட்டங்களுக்குக் காலக்கெடு தேவை, எவை காத்திருக்கலாம்?',
      ),
    ],
  ] as const;
  const left = angles[row]![0];
  const right = angles[col]![1];
  const interaction = row === 2 && col === 2;
  switch (purpose) {
    case 'introduce':
      return {
        left: interaction
          ? t(
              '愿意让我介绍你们认识吗？',
              'May I introduce you two?',
              'Boleh saya kenalkan kamu berdua?',
              'உங்கள் இருவரையும் அறிமுகப்படுத்தலாமா?',
            )
          : left,
        right: interaction
          ? reading.contrast
            ? t(
                '若愿意认识，哪些资料先别转给对方？',
                'If you agree, what should I keep private?',
                'Jika setuju, apa yang perlu saya rahsiakan?',
                'சம்மதித்தால் எதைப் பகிர வேண்டாம்?',
              )
            : t(
                '如果愿意，你希望怎样认识对方？',
                'If so, how would you like to meet?',
                'Jika ya, bagaimana anda mahu berkenalan?',
                'சம்மதமெனில் எப்படி அறிமுகமாக விருப்பம்?',
              )
          : right,
        conclusion: t(
          '先分别征得同意，再介绍两人认识。',
          'Ask each person privately before making an introduction.',
          'Minta izin setiap orang secara berasingan dahulu.',
          'முதலில் இருவரிடமும் தனித்தனியாக அனுமதி கேளுங்கள்.',
        ),
      };
    case 'unattached':
      return {
        left: interaction
          ? t(
              '你愿意多聊聊吗？',
              'Would you like to talk more?',
              'Mahukah anda berbual lagi?',
              'மேலும் பேச விருப்பமா?',
            )
          : left,
        right: interaction
          ? reading.contrast
            ? t(
                '什么时候联系会打扰到你？',
                'When would a message interrupt you?',
                'Bila mesej akan mengganggu anda?',
                'எப்போது செய்தி வந்தால் இடையூறாக இருக்கும்?',
              )
            : t(
                '如果想聊，你想从什么话题开始？',
                'If so, what would you like to talk about?',
                'Jika ya, topik apa yang anda suka?',
                'அப்படியானால், எதைப் பற்றிப் பேசலாம்?',
              )
          : right,
        conclusion: t(
          '先问对方是否愿意聊，也可以不回答。',
          'Check that both want to talk. Either can pass.',
          'Tanya dahulu. Kedua-duanya boleh memilih untuk tidak menjawab.',
          'பேச விருப்பமா எனக் கேளுங்கள். பதில் சொல்லாமலும் இருக்கலாம்.',
        ),
      };
    case 'consider':
      return {
        left: interaction
          ? t(
              '对你来说，交往意味着什么？',
              'What would dating mean to you?',
              'Apa makna bercinta bagi anda?',
              'காதல் உறவு என்றால் உங்களுக்கு என்ன பொருள்?',
            )
          : left,
        right: interaction
          ? reading.contrast
            ? t(
                '哪些事你想先谈清楚，再决定？',
                'What needs clarifying before you decide?',
                'Apa yang perlu dijelaskan sebelum membuat keputusan?',
                'முடிவுக்கு முன் எதைத் தெளிவுபடுத்த வேண்டும்?',
              )
            : t(
                '决定是否交往前，你还想了解什么？',
                'What would you like to know before deciding?',
                'Apa lagi yang anda mahu tahu sebelum membuat keputusan?',
                'முடிவெடுக்கும் முன் இன்னும் என்ன அறிய விரும்புகிறீர்கள்?',
              )
          : right,
        conclusion: t(
          '各自说说想法，两人都愿意再往前走。',
          'Hear both views. Only go ahead if both want to.',
          'Dengar kedua-dua pandangan. Teruskan hanya jika kedua-duanya rela.',
          'இருவர் கருத்தையும் கேளுங்கள். இருவரும் விரும்பினால் தொடருங்கள்.',
        ),
      };
    case 'together':
      return {
        left: interaction
          ? t(
              '你喜欢怎样被关心？',
              'How do you like to receive care?',
              'Perhatian bagaimana yang anda suka?',
              'எப்படிப்பட்ட அக்கறை பிடிக்கும்?',
            )
          : left,
        right: interaction
          ? reading.contrast
            ? t(
                '意见不同时，希望对方先听还是一起想办法？',
                'When you disagree, would you prefer listening or solutions first?',
                'Jika tidak sependapat, mahu didengar atau mencari jalan dahulu?',
                'கருத்து வேறுபட்டால் முதலில் கேட்க வேண்டுமா, தீர்வு தேட வேண்டுமா?',
              )
            : t(
                '什么时候你更想自己待一会儿？',
                'When would you prefer time alone?',
                'Bila anda lebih suka bersendirian?',
                'எப்போது தனியாக இருக்க விரும்புகிறீர்கள்?',
              )
          : right,
        conclusion: t(
          '各说一种偏好，先听听对方觉得合不合适。',
          'Share a preference each and check what suits both.',
          'Kongsi pilihan masing-masing dan tanya apa yang sesuai.',
          'விருப்பங்களைப் பகிர்ந்து இருவருக்கும் எது வசதி எனக் கேளுங்கள்.',
        ),
      };
    case 'open':
      return { left, right, conclusion: reading.takeaway };
  }
}
