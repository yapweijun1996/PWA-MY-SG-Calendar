import type { Locale } from '../data/repository';
import { tr } from './common';

export const pairPurposes = ['open', 'introduce', 'unattached', 'consider', 'together'] as const;
export type PairPurpose = (typeof pairPurposes)[number];

export function pairPurpose(locale: Locale, purpose: PairPurpose) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const options: Record<PairPurpose, string> = {
    open: t('不设前提', 'No assumptions', 'Tanpa andaian', 'பொதுவாக'),
    introduce: t('帮人牵线', 'Introduce two people', 'Kenalkan dua orang', 'அறிமுகம் செய்ய'),
    unattached: t('还没在一起', 'Not dating yet', 'Belum bercinta', 'இன்னும் உறவில் இல்லை'),
    consider: t('考虑交往', 'Considering dating', 'Menimbang hubungan', 'உறவை யோசிக்கிறோம்'),
    together: t('已在一起', 'Already together', 'Sudah berpasangan', 'உறவில் உள்ளோம்'),
  };
  // The selected purpose changes the conversation prompt only. In the open
  // view the caller can use the chart-specific prompt when it is available.
  const prompts = {
    open: {
      title: t('两个人配不配？', 'Are they a good match?', 'Adakah mereka serasi?', 'இருவரும் பொருந்துவார்களா?'),
      answer: t(
        '光凭八字看不出两个人是否合适。',
        'BaZi alone cannot tell whether two people are compatible.',
        'BaZi sahaja tidak dapat menentukan keserasian dua orang.',
        'பா ஸி மட்டும் வைத்து இருவரும் பொருந்துவார்களா என்று சொல்ல முடியாது.',
      ),
      question: null,
      advice: null,
    },
    introduce: {
      title: t(
        '要不要介绍两人认识？',
        'Should I introduce them?',
        'Patutkah saya kenalkan mereka?',
        'இருவரையும் அறிமுகப்படுத்தலாமா?',
      ),
      answer: t(
        '先问两人愿不愿意，八字无法代答。',
        'BaZi cannot tell whether either person wants an introduction. Ask each privately.',
        'BaZi tidak menunjukkan sama ada mereka mahu berkenalan. Tanya setiap orang secara berasingan.',
        'அறிமுகம் வேண்டுமா என பா ஸி சொல்லாது. இருவரிடமும் தனித்தனியாகக் கேளுங்கள்.',
      ),
      question: t(
        '你愿意让我介绍你们认识吗？',
        'Would you like me to introduce you two?',
        'Awak mahu saya kenalkan kamu berdua?',
        'உங்கள் இருவரையும் நான் அறிமுகப்படுத்தலாமா?',
      ),
      advice: t(
        '两人都明确同意后再牵线。只转达本人允许分享的资料。',
        'Wait for both to say yes. Share only what each person allows.',
        'Tunggu persetujuan kedua-duanya. Kongsi hanya maklumat yang diizinkan oleh pemiliknya.',
        'இருவரும் சம்மதித்த பின் அறிமுகப்படுத்துங்கள். ஒவ்வொருவரும் அனுமதித்த விவரங்களை மட்டும் பகிருங்கள்.',
      ),
    },
    unattached: {
      title: t(
        '对方愿意进一步认识吗？',
        'Would they like to get to know me?',
        'Adakah dia mahu berkenalan?',
        'அவருக்கும் பழக விருப்பமா?',
      ),
      answer: t(
        '不妨先邀对方聊聊，八字猜不到心意。',
        'BaZi cannot tell you how someone feels. You can ask if they would like to talk.',
        'BaZi tidak dapat membaca hati seseorang. Cuba tanya sama ada dia mahu berbual.',
        'மற்றவரின் மனதை பா ஸி மூலம் அறிய முடியாது. பேச விருப்பமா என்று கேட்கலாம்.',
      ),
      question: t(
        '你愿意和我多聊聊，互相了解一下吗？',
        'Would you like to chat and get to know each other?',
        'Awak mahu berbual supaya kita boleh saling mengenali?',
        'ஒருவரையொருவர் அறிந்துகொள்ளச் சற்றுப் பேச விருப்பமா?',
      ),
      advice: t(
        '问一次就好。如果对方犹豫或没回应，先留点空间，不追问。',
        'Ask once. If they hesitate or do not reply, give them space.',
        'Tanya sekali sahaja. Jika dia teragak-agak atau tidak menjawab, beri dia ruang.',
        'ஒருமுறை கேளுங்கள். தயங்கினாலோ பதில் தராவிட்டாலோ மீண்டும் கேட்டு வற்புறுத்த வேண்டாம்.',
      ),
    },
    consider: {
      title: t(
        '要不要开始交往？',
        'Should we start dating?',
        'Patutkah kami mula bercinta?',
        'காதல் உறவைத் தொடங்கலாமா?',
      ),
      answer: t(
        '先确认彼此都愿意，八字不能替你决定。',
        'Dating is a choice for both people. BaZi cannot decide for you.',
        'Kedua-duanya perlu rela untuk bercinta. BaZi tidak boleh membuat keputusan bagi pihak anda.',
        'காதல் உறவைத் தொடங்க இருவரின் விருப்பமும் தேவை. பா ஸி அதை முடிவு செய்யாது.',
      ),
      question: t(
        '你愿意和我交往吗？',
        'Would you like to start dating me?',
        'Awak mahu mula bercinta dengan saya?',
        'என்னுடன் காதல் உறவைத் தொடங்க விருப்பமா?',
      ),
      advice: t(
        '各自说说“交往”对自己意味着什么。两人都愿意，再商量下一步。',
        'Ask what dating means to each of you. Discuss a next step only if both want to.',
        'Bincang maksud bercinta bagi masing-masing. Jika kedua-duanya mahu, barulah bincang langkah seterusnya.',
        'காதல் உறவு என்றால் என்ன என்று இருவரும் பகிருங்கள். இருவருக்கும் விருப்பமிருந்தால் அடுத்த படியைப் பேசுங்கள்.',
      ),
    },
    together: {
      title: t(
        '怎样相处更自在？',
        'What helps us feel at ease?',
        'Bagaimana untuk lebih selesa bersama?',
        'இருவருக்கும் எது இயல்பாக இருக்கும்?',
      ),
      answer: t(
        '先聊聊喜欢怎样被关心，八字无法代答。',
        'BaZi cannot tell what each of you needs. Start with how you like to receive care.',
        'BaZi tidak menentukan keperluan masing-masing. Bincang bentuk perhatian yang disukai.',
        'ஒவ்வொருவருக்கும் என்ன தேவை என்று பா ஸி சொல்லாது. எப்படிப்பட்ட அக்கறை பிடிக்கும் என்று பேசலாம்.',
      ),
      question: t(
        '你希望我怎么表达关心？',
        'How would you like me to show I care?',
        'Bagaimana awak mahu saya tunjukkan perhatian?',
        'நான் எப்படி அக்கறை காட்ட விரும்புகிறீர்கள்?',
      ),
      advice: t(
        '各说一种喜欢的方式，再问对方愿不愿意试。觉得不合适，随时可以改。',
        'Each suggest one thing you would welcome. Ask before trying it and change it if needed.',
        'Masing-masing cadangkan satu cara yang disukai. Minta persetujuan sebelum mencuba dan ubah jika perlu.',
        'ஒவ்வொருவரும் பிடித்த ஒரு வழியைச் சொல்லுங்கள். சம்மதம் கேட்டுப் பிறகு முயலுங்கள். தேவைப்பட்டால் மாற்றலாம்.',
      ),
    },
  };
  return {
    options,
    label: t('查看目的', 'Purpose', 'Tujuan', 'நோக்கம்'),
    ...prompts[purpose],
    topic: t('从哪看起', 'Where to start', 'Mula di sini', 'எங்கே தொடங்கலாம்'),
    ask: t('可以这样问', 'Try asking', 'Cuba tanya', 'இப்படிக் கேட்கலாம்'),
    basis: t('排盘依据', 'Chart basis', 'Asas carta', 'ஜாதக அடிப்படை'),
    simple: t('简约', 'Simple', 'Ringkas', 'எளியது'),
    advanced: t('高级', 'Advanced', 'Lanjutan', 'விரிவானது'),
    depth: t('解读深度', 'Reading depth', 'Tahap huraian', 'விளக்க நிலை'),
  };
}
