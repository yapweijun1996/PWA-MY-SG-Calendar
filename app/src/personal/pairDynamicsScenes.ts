import type { Locale } from '../data/repository';

type Scene = readonly [strength: string, misunderstanding: string, repair: string];

// Keys are pairs of response IDs in alphabetical order, independent of gender or locale.
export const rainPlans: Record<string, Record<Locale, Scene>> = {
  'ideas-ideas': {
    'zh-Hans': [
      '两人都选了先想其他办法，可以各提一种。',
      '选项再多，也未必清楚各自最想保留什么。',
      '哪一点对你最重要，哪些可以调整？',
    ],
    en: [
      'Each chose to look for alternatives. Offer one each.',
      'More options alone may leave priorities unclear.',
      'What matters most to you, and what could change?',
    ],
    ms: [
      'Kedua-duanya memilih untuk mencari cara lain. Beri satu cadangan setiap orang.',
      'Banyak pilihan belum tentu menjelaskan keutamaan.',
      'Apa yang penting bagi awak dan apa yang boleh diubah?',
    ],
    ta: [
      'இருவரும் மாற்று வழி தேடத் தேர்ந்தீர்கள். ஆளுக்கு ஒரு வழி கூறலாம்.',
      'பல வழிகள் இருந்தும் முன்னுரிமை தெளிவாகாமல் போகலாம்.',
      'எது முக்கியம், எதை மாற்றலாம்?',
    ],
  },
  'express-ideas': {
    'zh-Hans': [
      '一方先说感受，一方先想办法。感受可以帮助筛选办法。',
      '太快提出替代方案，可能漏听对方在意的部分。',
      '要不要先说说你的感受，再看哪种办法更适合？',
    ],
    en: [
      'One chose feelings first, the other alternatives. Feelings can guide the choice.',
      'Offering solutions too soon may miss what matters.',
      'Would you like to share how you feel before considering options?',
    ],
    ms: [
      'Seorang memilih untuk meluahkan perasaan, seorang lagi mencari cara lain. Perasaan boleh memandu pilihan.',
      'Cadangan yang terlalu cepat boleh terlepas perkara penting.',
      'Nak cerita perasaan dahulu sebelum menilai pilihan?',
    ],
    ta: [
      'ஒருவர் உணர்வைச் சொல்லவும் ஒருவர் மாற்று வழி தேடவும் தேர்ந்தனர். உணர்வுகள் தேர்வுக்கு உதவும்.',
      'அவசரமாக வழி சொன்னால் முக்கியமானதைத் தவறவிடலாம்.',
      'வழிகளைப் பார்க்கும் முன் உணர்வைப் பகிர விருப்பமா?',
    ],
  },
  'care-ideas': {
    'zh-Hans': [
      '可以先了解需要，再按需要找办法。',
      '有办法可用，不等于对方需要这种帮助。',
      '你希望先谈谈需要什么，还是先听几个选择？',
    ],
    en: [
      'Ask what is needed to help narrow the options.',
      'An available solution may not meet the actual need.',
      'Would you prefer to explain what you need or hear a few options first?',
    ],
    ms: [
      'Kenal pasti keperluan untuk menapis pilihan.',
      'Cara yang tersedia mungkin tidak memenuhi keperluan.',
      'Nak cerita apa yang perlu atau dengar pilihan dahulu?',
    ],
    ta: [
      'தேவையை அறிந்தால் வழிகளைத் தேர்வது எளிது.',
      'கிடைக்கும் வழி தேவைக்கு ஏற்றதாக இல்லாமல் போகலாம்.',
      'தேவையைச் சொல்ல விருப்பமா, சில வழிகளை முதலில் கேட்க விருப்பமா?',
    ],
  },
  'ideas-time': {
    'zh-Hans': [
      '一方想保留选择，另一方想确认时间。可以先弄清时间限制，再列办法。',
      '先确认时间和马上做决定是两件事。',
      '什么时候需要答复？在那之前可以再想想别的办法吗？',
    ],
    en: [
      'One chose alternatives and one chose timing. Check any time limits before exploring options.',
      'Checking the timing need not mean deciding immediately.',
      'When do you need an answer? Could we consider alternatives until then?',
    ],
    ms: [
      'Seorang memilih cara lain, seorang lagi menyemak masa. Semak had masa dahulu.',
      'Menyemak masa tidak semestinya perlu membuat keputusan segera.',
      'Bila jawapan diperlukan? Boleh kita fikirkan pilihan lain sehingga itu?',
    ],
    ta: [
      'ஒருவர் மாற்று வழியையும் ஒருவர் நேரத்தையும் தேர்ந்தனர். முதலில் நேர வரம்பை அறியலாம்.',
      'நேரம் கேட்பதால் உடனே முடிவெடுக்க வேண்டியதில்லை.',
      'எப்போது பதில் வேண்டும்? அதுவரை வேறு வழிகளை யோசிக்கலாமா?',
    ],
  },
  'ideas-listen': {
    'zh-Hans': [
      '一个人提出选择，另一个人可以先听完，再说哪一点最有用。',
      '认真听不代表接受每个提议。',
      '哪些想法值得继续谈，哪些可以先放下？',
    ],
    en: [
      'One can offer options while the other listens and considers what helps.',
      'Listening closely does not imply accepting every idea.',
      'Which ideas are worth exploring and which could we set aside?',
    ],
    ms: [
      'Seorang boleh memberi pilihan, seorang lagi mendengar dan menilai apa yang membantu.',
      'Mendengar dengan teliti bukan bererti menerima semua idea.',
      'Idea mana yang patut dibincang dan mana yang boleh diketepikan?',
    ],
    ta: [
      'ஒருவர் வழிகளைக் கூறலாம். மற்றவர் கேட்டுப் பயனுள்ளதைச் சொல்லலாம்.',
      'கவனமாகக் கேட்பது ஒவ்வொரு கருத்தையும் ஏற்றதைக் குறிக்காது.',
      'எவற்றை மேலும் பேசலாம், எவற்றை ஒதுக்கலாம்?',
    ],
  },
  'express-express': {
    'zh-Hans': [
      '两人都选择先说感受。可以轮流说，也给对方回应的时间。',
      '急着说自己的感受，容易漏听另一方的话。',
      '我先听你说完，再说我的感受，好吗？',
    ],
    en: [
      'Both chose to share feelings. Take turns and leave time to respond.',
      'Rushing to explain your feelings can make it harder to hear the other person.',
      'May I hear you out before I share how I feel?',
    ],
    ms: [
      'Kedua-duanya memilih untuk meluahkan perasaan. Bergilir dan beri masa untuk respons.',
      'Jika tergesa-gesa meluah, kata-kata orang lain mungkin terlepas.',
      'Boleh saya dengar sampai habis sebelum berkongsi perasaan saya?',
    ],
    ta: [
      'இருவரும் உணர்வைச் சொல்லத் தேர்ந்தீர்கள். மாறி மாறிப் பேச நேரம் தரலாம்.',
      'அவசரமாகப் பேசினால் மற்றவர் சொல்வதைக் கவனிக்கத் தவறலாம்.',
      'நீங்கள் சொல்லி முடித்ததும் நான் என் உணர்வைப் பகிரலாமா?',
    ],
  },
  'care-express': {
    'zh-Hans': [
      '一方想说感受，另一方想了解需要。可以先听，再问要不要帮忙。',
      '说出感受未必是在求助。',
      '你希望我先听听，还是具体帮点什么？',
    ],
    en: [
      'One chose feelings, the other needs. Listen before offering help.',
      'Sharing a feeling may not be a request for help.',
      'Would you like me to listen or help in some specific way?',
    ],
    ms: [
      'Seorang mahu meluahkan perasaan, seorang lagi memahami keperluan. Dengar sebelum menawarkan bantuan.',
      'Meluahkan perasaan belum tentu meminta bantuan.',
      'Nak saya dengar dahulu atau bantu dengan cara tertentu?',
    ],
    ta: [
      'ஒருவர் உணர்வைச் சொல்லவும் ஒருவர் தேவையை அறியவும் விரும்பினர். உதவும் முன் கேட்கலாம்.',
      'உணர்வைப் பகிர்வது உதவி கேட்பதாக இருக்க வேண்டியதில்லை.',
      'நான் கேட்க வேண்டுமா அல்லது ஏதாவது உதவ வேண்டுமா?',
    ],
  },
  'express-time': {
    'zh-Hans': [
      '情绪和时间可以分开谈。先确认有没有时限，再给感受留点空间。',
      '只问时间，未必听得出这次变化对彼此有多重要。',
      '你想先说说感受吗？有需要马上确认的时间吗？',
    ],
    en: [
      'Separate feelings from timing. Establish any time limit and make room for feelings.',
      'Focusing only on timing may obscure how much a change matters.',
      'Would you like to talk about feelings first? Does any timing need checking now?',
    ],
    ms: [
      'Asingkan perasaan dan masa. Semak had masa dan beri ruang untuk perasaan.',
      'Jika hanya menumpukan masa, kesan perubahan mungkin terlepas.',
      'Nak cerita perasaan dahulu? Ada masa yang perlu disemak sekarang?',
    ],
    ta: [
      'நேர வரம்பை அறிந்து உணர்வுகளைப் பேசவும் இடம் தரலாம்.',
      'நேரத்தை மட்டும் பார்த்தால் மாற்றத்தின் தாக்கம் தெரியாமல் போகலாம்.',
      'உணர்வை முதலில் பேச விருப்பமா? உடனே உறுதி செய்ய வேண்டிய நேரம் உண்டா?',
    ],
  },
  'express-listen': {
    'zh-Hans': [
      '一方愿意说感受，一方选择先听。可以听完后复述重点。',
      '安静倾听和及时回应，给人的感受可能不同。',
      '你希望我听完再回应，还是边听边确认？',
    ],
    en: [
      'One chose to share and the other to listen. Try reflecting the main point back.',
      'Silence and brief responses can feel different to the speaker.',
      'Would you like a response at the end or brief checks as you go?',
    ],
    ms: [
      'Seorang memilih untuk berkongsi perasaan dan seorang lagi mendengar. Cuba ulang isi utama.',
      'Diam dan respons ringkas boleh memberi kesan berbeza.',
      'Mahu saya jawab selepas awak habis bercakap atau semak sambil mendengar?',
    ],
    ta: [
      'ஒருவர் உணர்வைப் பகிரவும் ஒருவர் கேட்கவும் தேர்ந்தனர். முக்கியமானதைத் திரும்பச் சொல்லலாம்.',
      'அமைதியாகக் கேட்பதும் சுருக்கமாகப் பதில் தருவதும் வெவ்வேறாக உணரப்படலாம்.',
      'இடையே கேட்டுத் தெளிவுபடுத்தவா, முடிவில் பதில் தரவா?',
    ],
  },
  'care-care': {
    'zh-Hans': [
      '两人都选了先问对方的需要。也可以各说一个自己的需要。',
      '如果只问对方，自己的想法就不容易被听见。',
      '我们各说说最需要什么，好吗？',
    ],
    en: [
      'Both chose to ask what the other needs. Each can name a need too.',
      'Asking only about others can leave your own needs unheard.',
      'Could we each say what would help most?',
    ],
    ms: [
      'Kedua-duanya mahu bertanya tentang keperluan orang lain. Nyatakan juga keperluan sendiri.',
      'Jika hanya bertanya, kehendak sendiri mungkin kurang jelas.',
      'Boleh kita masing-masing nyatakan apa yang paling diperlukan?',
    ],
    ta: [
      'இருவரும் மற்றவரின் தேவையைக் கேட்கத் தேர்ந்தனர். உங்கள் தேவையையும் கூறலாம்.',
      'கேள்வி மட்டும் கேட்டால் சொந்தத் தேவை தெரியாமல் போகலாம்.',
      'ஒவ்வொருவரும் என்ன தேவை என்று சொல்லலாமா?',
    ],
  },
  'care-time': {
    'zh-Hans': [
      '一方想知道需要，一方想确认时间。可以先问什么时候方便回应。',
      '有时间回应，未必有余力帮忙。',
      '什么时候方便听我说？哪些事是你愿意帮的？',
    ],
    en: [
      'One chose needs and one timing. Check when a response is convenient.',
      'Having time to respond may not mean having capacity to help.',
      'When could you listen? What would you feel comfortable helping with?',
    ],
    ms: [
      'Seorang memilih keperluan dan seorang lagi masa. Tanya bila sesuai memberi respons.',
      'Ada masa untuk menjawab belum tentu mampu membantu.',
      'Bila sesuai untuk mendengar? Apa yang awak sudi bantu?',
    ],
    ta: [
      'ஒருவர் தேவையையும் ஒருவர் நேரத்தையும் தேர்ந்தனர். எப்போது பதில் தர வசதி எனக் கேளுங்கள்.',
      'பதில் சொல்ல நேரம் இருந்தாலும் உதவ இயலாமல் போகலாம்.',
      'எப்போது கேட்க வசதி? எதில் உதவ விருப்பம்?',
    ],
  },
  'care-listen': {
    'zh-Hans': [
      '先听对方说，再核对真正需要的支持。',
      '听懂处境，仍需问清对方是否希望得到帮助。',
      '你希望我继续听，还是现在就谈谈需要什么？',
    ],
    en: [
      'Listen first, then check what support would help.',
      'Understanding a concern leaves open whether help is welcome.',
      'Would you like me to keep listening or ask about your needs now?',
    ],
    ms: [
      'Dengar dahulu, kemudian semak sokongan yang diperlukan.',
      'Walaupun faham keadaannya, tanya juga sama ada bantuan diingini.',
      'Nak saya terus mendengar atau tanya keperluan awak sekarang?',
    ],
    ta: [
      'முதலில் கேட்டுவிட்டு எந்த ஆதரவு உதவும் என அறியுங்கள்.',
      'நிலைமை புரிந்தாலும் உதவி வேண்டுமா எனக் கேட்கலாம்.',
      'தொடர்ந்து கேட்கவா, இப்போது தேவை பற்றிப் பேசவா?',
    ],
  },
  'time-time': {
    'zh-Hans': [
      '两人都选择先确认时间，可以各说哪些时间能调整。',
      '同样重视时间，可调整的范围仍可能不同。',
      '哪些时间必须保留，哪些可以再商量？',
    ],
    en: [
      'Both chose timing. Compare which times are flexible.',
      'Even if timing matters to both, flexibility may differ.',
      'Which times are fixed and which are open to discussion?',
    ],
    ms: [
      'Kedua-duanya memilih masa. Bandingkan masa yang boleh diubah.',
      'Walaupun masa penting bagi kedua-duanya, kelonggaran mungkin berbeza.',
      'Masa mana yang tetap dan mana yang boleh dibincangkan?',
    ],
    ta: [
      'இருவரும் நேரத்தைத் தேர்ந்தனர். மாற்றக்கூடிய நேரங்களை ஒப்பிடுங்கள்.',
      'நேரம் இருவருக்கும் முக்கியமானாலும் அதை மாற்றும் வாய்ப்பு மாறலாம்.',
      'எந்த நேரம் உறுதி, எதைப் பேசித் தீர்மானிக்கலாம்?',
    ],
  },
  'listen-time': {
    'zh-Hans': [
      '可以先听听各自的考虑，再确认最迟何时需要答复。',
      '留时间思考，和默认对方已经同意，意思不同。',
      '你还想考虑多久？什么时候方便确认？',
    ],
    en: [
      'Hear each person’s concerns and check when an answer is needed.',
      'Time to think should not be mistaken for agreement.',
      'How long would you like to think? When could you confirm?',
    ],
    ms: [
      'Dengar pertimbangan masing-masing dan semak bila jawapan diperlukan.',
      'Masa untuk berfikir bukan tanda setuju.',
      'Berapa lama awak mahu fikir? Bila boleh beri kepastian?',
    ],
    ta: [
      'இருவரின் கருத்தையும் கேட்டு எப்போது பதில் வேண்டும் எனப் பாருங்கள்.',
      'யோசிக்க நேரம் தேவைப்படுவது சம்மதமல்ல.',
      'எவ்வளவு நேரம் யோசிக்க விரும்புகிறீர்கள்? எப்போது உறுதி செய்யலாம்?',
    ],
  },
  'listen-listen': {
    'zh-Hans': [
      '两人都选择先听，可以由愿意开口的人先说。',
      '如果都在等对方开口，安静可能被误解成没想法。',
      '谁愿意先说，另一位听完再补充，好吗？',
    ],
    en: [
      'Both chose to listen. Whoever feels ready can begin.',
      'If both wait for the other to speak, silence may be mistaken for having no view.',
      'Who would like to go first while the other listens and adds thoughts afterwards?',
    ],
    ms: [
      'Kedua-duanya memilih untuk mendengar. Sesiapa yang bersedia boleh mula.',
      'Jika kedua-duanya menunggu, diam boleh disalah anggap sebagai tiada pendapat.',
      'Siapa mahu mula dahulu sementara seorang lagi mendengar dan menambah kemudian?',
    ],
    ta: [
      'இருவரும் முதலில் கேட்கத் தேர்ந்தனர். தயாராக இருப்பவர் தொடங்கலாம்.',
      'இருவரும் காத்திருந்தால் அமைதியைக் கருத்தின்மை என்று தவறாகப் புரிந்துகொள்ளலாம்.',
      'யார் முதலில் பேச விரும்புகிறீர்கள்? மற்றவர் கேட்ட பிறகு சேர்த்துச் சொல்லலாமா?',
    ],
  },
};
