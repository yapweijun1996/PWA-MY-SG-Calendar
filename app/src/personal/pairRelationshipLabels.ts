import type { Locale } from '../data/repository';
import { tr } from './common';

export function relationshipLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '表达关心、协调时间与尊重界限',
      'Care, timing and boundaries',
      'Perhatian, masa dan batas',
      'அக்கறை, நேரம், எல்லைகள்',
    ),
    intro: t(
      '这是双方的沟通练习。只比较已经填写的回答，未作答的部分保留空白。',
      'A communication exercise using your own answers. Unanswered questions remain open.',
      'Latihan komunikasi berdasarkan jawapan anda. Soalan yang belum dijawab kekal kosong.',
      'உங்கள் பதில்களுக்கான உரையாடல் பயிற்சி. பதில் தராதவை காலியாகவே இருக்கும்.',
    ),
    chosen: t(
      '计划有变时的选择',
      'Choice if plans change',
      'Pilihan jika rancangan berubah',
      'திட்டம் மாறினால் எடுத்த தேர்வு',
    ),
    noDay: t('日柱未定', 'Day pillar unknown', 'Tiang hari belum pasti', 'நாள் தூண் தெரியவில்லை'),
    blank: t(
      '未作答。如果计划有变，你会先做什么？',
      'No answer yet. If plans change, what would you do first?',
      'Belum dijawab. Jika rancangan berubah, apa tindakan pertama anda?',
      'பதில் இல்லை. திட்டம் மாறினால் முதலில் என்ன செய்வீர்கள்?',
    ),
    habits: {
      ideas: t(
        '先想别的办法，能留条后路。一下给太多选项，对方也许不知道从哪儿选。',
        'Alternatives keep options open. Too many at once can make choosing hard.',
        'Pilihan lain boleh membantu. Terlalu banyak pilihan sekali gus boleh menyukarkan keputusan.',
        'மாற்று வழி உதவும். ஒரே நேரத்தில் பல வழிகளைச் சொன்னால் தேர்வு கடினமாகலாம்.',
      ),
      express: t(
        '先说出感受，能说明自己在意什么。也请留点时间听对方说。',
        'Naming a feeling shows what matters. Leave room for the other person to speak too.',
        'Meluahkan perasaan menjelaskan perkara penting. Beri ruang juga kepada seorang lagi.',
        'உணர்வைச் சொன்னால் எது முக்கியம் என்று புரியும். மற்றவருக்கும் பேச இடம் கொடுங்கள்.',
      ),
      care: t(
        '先问对方需要什么，也可以主动说说自己的需要。',
        'Ask what would help the other person and explain your needs too.',
        'Tanya apa yang diperlukan oleh seorang lagi dan nyatakan keperluan sendiri.',
        'மற்றவருக்கு என்ன தேவை எனக் கேட்டு உங்கள் தேவையையும் கூறுங்கள்.',
      ),
      time: t(
        '先把时间定下来，双方都好安排。若对方还在想，先问这个时间能不能改。',
        'A clear time helps both people plan. Check whether it can move if one of you needs longer.',
        'Masa yang jelas membantu perancangan. Tanya sama ada masa boleh diubah jika perlu.',
        'நேரம் குறித்தால் திட்டமிடலாம். கூடுதல் நேரம் தேவைப்பட்டால் மாற்ற முடியுமா என்று கேளுங்கள்.',
      ),
      listen: t(
        '听完再说能给对方开口的空间。简单回应也能让人知道你在听。',
        'Listening first gives the other person space. A brief reply can show you are following.',
        'Mendengar dahulu memberi ruang. Jawapan ringkas menunjukkan anda sedang mendengar.',
        'முதலில் கேட்பது மற்றவர் பேச இடமளிக்கும். சுருக்கமான பதில் நீங்கள் கவனிப்பதைக் காட்டலாம்.',
      ),
    },
    giving: t('可以这样做', 'Try this', 'Cuba cara ini', 'இதை முயலலாம்'),
    gestures: {
      ideas: t(
        '先问对方是否想听建议，再给一两个选择。',
        'Ask if suggestions would help, then offer one or two options.',
        'Tanya sama ada cadangan diperlukan, kemudian beri satu atau dua pilihan.',
        'யோசனைகள் வேண்டுமா எனக் கேட்டுவிட்டு ஓரிரு வழிகளைக் கூறுங்கள்.',
      ),
      express: t(
        '只说自己的感受，给对方机会说出不同的想法。',
        'Describe your own feelings and leave room for a different view.',
        'Ceritakan perasaan sendiri dan beri ruang untuk pandangan berbeza.',
        'உங்கள் உணர்வைச் சொல்லி வேறு கருத்துக்கும் இடம் கொடுங்கள்.',
      ),
      care: t(
        '先问哪种帮助合适，再说自己能做什么。',
        'Ask what help would suit, then say what you can offer.',
        'Tanya bantuan yang sesuai, kemudian nyatakan apa yang mampu dibuat.',
        'எந்த உதவி பொருந்தும் என்று கேட்டுப் பிறகு உங்களால் முடிவதைச் சொல்லுங்கள்.',
      ),
      time: t(
        '确认双方什么时候方便，也允许对方稍后再答。',
        'Check when both are free and allow time for a reply.',
        'Semak bila kedua-duanya lapang dan beri masa untuk menjawab.',
        'எப்போது வசதி எனக் கேட்டு பதில் தர நேரமளியுங்கள்.',
      ),
      listen: t(
        '用自己的话复述重点，请对方指出哪里没听准。',
        'Sum up in your own words and ask what you missed.',
        'Ulang isi utama dengan kata sendiri dan tanya apa yang terlepas.',
        'முக்கியக் கருத்தை உங்கள் சொற்களில் கூறி என்ன விடுபட்டது எனக் கேளுங்கள்.',
      ),
    },
    names: {
      care: t('表达关心', 'Care', 'Perhatian', 'அக்கறை'),
      change: t('协调时间', 'Timing', 'Masa', 'நேரம்'),
      repair: t('尊重界限', 'Boundaries', 'Batas', 'எல்லைகள்'),
    },
    headings: {
      care: t(
        '怎样的关心对你有用？',
        'What kind of care would help you?',
        'Perhatian apa yang membantu anda?',
        'எந்த வகையான அக்கறை உங்களுக்கு உதவும்?',
      ),
      change: t(
        '如果彼此方便的时间不同，可以怎么商量？',
        'If different times suit each person, how could you discuss that?',
        'Jika masa yang sesuai berbeza, bagaimana mahu berbincang?',
        'வசதியான நேரங்கள் மாறுபட்டால் எப்படிப் பேசலாம்?',
      ),
      repair: t(
        '哪些话题你希望先征得同意再谈？',
        'Which topics should someone ask permission to discuss?',
        'Topik mana yang perlu diminta izin sebelum dibincangkan?',
        'எந்தத் தலைப்புகளைப் பேசும் முன் அனுமதி கேட்க வேண்டும்?',
      ),
    },
    careBasis: t(
      '按对方这次选的需要，试试下面的说法。',
      'Try these words for each person’s chosen need',
      'Cuba ikut keperluan yang dipilih',
      'தேர்ந்த தேவைக்கேற்ப சொல்லிப் பாருங்கள்',
    ),
    both: t('两人都可以试', 'Either of you could try', 'Kedua-duanya boleh cuba', 'இருவரும் முயலலாம்'),
    to: [
      t('对男方说', 'Ask him', 'Tanya lelaki', 'அவரிடம் கேளுங்கள்'),
      t('对女方说', 'Ask her', 'Tanya wanita', 'அவளிடம் கேளுங்கள்'),
    ],
    care: {
      listen: t(
        '你想从哪里说起？我先听你说。',
        'Where would you like to start? I can listen first.',
        'Awak nak mula dari mana? Saya dengar dahulu.',
        'எங்கிருந்து தொடங்க விரும்புகிறீர்கள்? முதலில் கேட்கிறேன்.',
      ),
      time: t(
        '你希望我专心陪你聊一会儿吗？',
        'Would you like some time to talk without interruptions?',
        'Nak berbual seketika tanpa gangguan?',
        'இடையூறு இல்லாமல் சிறிது பேச விரும்புகிறீர்களா?',
      ),
      clarity: t(
        '哪一点需要说得更具体？',
        'What would you like me to clarify?',
        'Apa yang awak mahu saya jelaskan?',
        'எதைத் தெளிவுபடுத்த வேண்டும்?',
      ),
      space: t(
        '你想先自己待一会儿吗？',
        'Would you prefer some time alone first?',
        'Awak mahu bersendirian seketika dahulu?',
        'முதலில் சிறிது நேரம் தனியாக இருக்க விரும்புகிறீர்களா?',
      ),
      help: t(
        '哪一步需要我帮忙？',
        'Which step could I help with?',
        'Langkah mana yang boleh saya bantu?',
        'எந்தப் படியில் உதவலாம்?',
      ),
      unknown: t(
        '你希望得到哪种支持？',
        'What support would help?',
        'Sokongan apa yang membantu?',
        'என்ன ஆதரவு உதவும்?',
      ),
    },
    careOpen: t(
      '未作答的部分，先听本人怎么说。',
      'For any unanswered part, ask the person directly.',
      'Bagi jawapan kosong, tanya orangnya sendiri.',
      'பதில் இல்லாத இடத்தில் அவரிடமே கேளுங்கள்.',
    ),
    routines: {
      ideas: t(
        '各提一个方便的时间，也允许暂时不定。',
        'Suggest a time each or leave it open.',
        'Cadangkan satu masa setiap orang atau biarkan terbuka.',
        'ஆளுக்கு ஒரு நேரம் கூறலாம் அல்லது பிறகு முடிவு செய்யலாம்.',
      ),
      express: t(
        '说说怎样的时间安排会让自己感到有压力。',
        'Explain what kind of timing would feel rushed.',
        'Nyatakan masa yang akan membuat anda rasa tergesa-gesa.',
        'எந்த நேரம் அவசரமாகத் தோன்றும் எனக் கூறுங்கள்.',
      ),
      care: t(
        '问问对方需要多久考虑。',
        'Ask how much time would help.',
        'Tanya berapa lama untuk berfikir.',
        'யோசிக்க எவ்வளவு நேரம் வேண்டும் எனக் கேளுங்கள்.',
      ),
      time: t(
        '区分不能改的时间和可以商量的时间。',
        'Separate fixed times from flexible ones.',
        'Bezakan masa tetap dan masa yang boleh diubah.',
        'மாற்ற முடியாத நேரத்தையும் மாற்றக்கூடிய நேரத்தையும் பிரித்துப் பாருங்கள்.',
      ),
      listen: t(
        '先听彼此的顾虑，再问是否愿意定个时间。',
        'Hear any concerns before asking whether to set a time.',
        'Dengar kebimbangan dahulu sebelum bertanya sama ada mahu menetapkan masa.',
        'முதலில் தயக்கங்களைக் கேட்டுப் பிறகு நேரம் குறிக்க விருப்பமா எனக் கேளுங்கள்.',
      ),
      unknown: t('什么时候对你比较方便？', 'When would suit you?', 'Bila masa yang sesuai?', 'எப்போது வசதி?'),
    },
    trial: t(
      '再确认一下，哪些时间只是建议，哪些双方都答应了。',
      'Check which times are suggestions and which both have agreed to.',
      'Semak masa yang baru dicadangkan dan yang dipersetujui bersama.',
      'எந்த நேரம் பரிந்துரை, எது இருவரின் ஒப்புதல் பெற்றது எனப் பாருங்கள்.',
    ),
    repair: {
      union: t(
        '即使看法相近，也可以各自决定想谈多少。',
        'Similar views can come with different preferences about how much to share.',
        'Walaupun pandangan serupa, setiap orang boleh memilih sejauh mana mahu berkongsi.',
        'கருத்து ஒத்தாலும் எவ்வளவு பகிர வேண்டும் என ஒவ்வொருவரும் முடிவு செய்யலாம்.',
      ),
      mixed: t(
        '愿意谈某个话题，和愿意回答每个细节，可以分开确认。',
        'Check willingness to discuss a topic separately from willingness to share details.',
        'Bezakan kesediaan berbincang dengan kesediaan berkongsi butiran.',
        'தலைப்பைப் பேசவும் விவரங்களைப் பகிரவும் தனித்தனியே சம்மதம் கேளுங்கள்.',
      ),
      clash: t(
        '如果界限不同，先听清楚对方不想谈的部分。',
        'If limits differ, listen to what each person wants to leave out.',
        'Jika batas berbeza, dengar perkara yang ingin diketepikan.',
        'எல்லைகள் மாறினால் எவற்றைத் தவிர்க்க விரும்புகிறார்கள் எனக் கேளுங்கள்.',
      ),
      harm: t(
        '先问对方是否愿意谈，别把沉默当作同意。',
        'Ask whether the topic is welcome. Silence alone gives no consent.',
        'Tanya dahulu sama ada topik sesuai. Diam bukan tanda setuju.',
        'பேச விருப்பமா என்று கேளுங்கள். அமைதி சம்மதமல்ல.',
      ),
      punish: t(
        '可以约好，只要一方想停，就先换个话题。',
        'Consider changing topics if either person wants to stop.',
        'Boleh tukar topik jika sesiapa ingin berhenti.',
        'ஒருவர் நிறுத்த விரும்பினால் தலைப்பை மாற்றலாம்.',
      ),
      neutral: t(
        '每个人的界限不同，可以问哪些话题暂时不谈。',
        'Ask which topics to leave aside for now.',
        'Tanya topik mana yang mahu diketepikan dahulu.',
        'இப்போது எவற்றைப் பேச வேண்டாம் என்று கேளுங்கள்.',
      ),
      missing: t(
        '日柱未定。这道问题可以自行考虑，不作命盘解读。',
        'Day data is missing. Consider this question independently of the chart.',
        'Tiang hari belum pasti. Pertimbangkan soalan ini tanpa tafsiran carta.',
        'நாள் தூண் தெரியவில்லை. ஜாதக விளக்கமின்றி இந்தக் கேள்வியை யோசிக்கலாம்.',
      ),
    },
    apology: t(
      '这个话题你愿意聊吗？我们也可以先跳过。',
      'Would you like to discuss this? We can skip it too.',
      'Awak nak bincang hal ini? Kita boleh langkau juga.',
      'இதைப் பேச விருப்பமா? தவிர்க்கவும் முடியும்.',
    ),
    prompt: t('日柱提供话题', 'Day pillars as a prompt', 'Topik daripada tiang hari', 'நாள் தூண் தலைப்பு'),
  };
}
