import type { Locale } from '../data/repository';
import { tr } from './common';

export function topicLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('生活里的四个话题', 'Four conversations', 'Empat topik perbualan', 'பேச நான்கு தலைப்புகள்'),
    intro: t(
      '盘里的字用来选话题。下面的对话练习不预测感情或财运。',
      'The chart suggests topics. These exercises predict neither love nor wealth.',
      'Carta memberi idea untuk berbual. Latihan ini tidak meramal cinta atau rezeki.',
      'ஜாதகம் பேசுவதற்கான தலைப்புகளைத் தருகிறது. இவை காதலையோ செல்வத்தையோ கணிக்கும் பயிற்சிகள் அல்ல.',
    ),
    basis: t('盘里怎么看', 'Chart reference', 'Rujukan carta', 'ஜாதகக் குறிப்பு'),
    ask: t('轮流问对方', 'Take turns asking', 'Bergilir-gilir bertanya', 'மாறி மாறிக் கேளுங்கள்'),
    general: t(
      '资料不足，先聊个日常问题。',
      'Some details are unknown. Try a general prompt.',
      'Maklumat belum lengkap. Cuba soalan umum.',
      'சில விவரங்கள் இல்லை. பொதுவாகப் பேசலாம்.',
    ),
    unknown: t('未定', 'Unknown', 'Belum pasti', 'தெரியவில்லை'),
    noMatch: t('没查到合、冲、刑、害', 'No listed link', 'Tiada kaitan tersenarai', 'பட்டியலில் இணைப்பு இல்லை'),
    noWealth: t(
      '已知明干未见财星',
      'No wealth label in known stems',
      'Tiada label kekayaan pada batang yang diketahui',
      'தெரிந்த தண்டுகளில் செல்வக் குறி இல்லை',
    ),
    dayBranch: t('日支', 'Day branch', 'Cabang hari', 'நாள் கிளை'),
    noneChecked: t('没有可查的明干', 'No stems to check', 'Tiada batang untuk disemak', 'பார்க்கத் தண்டுகள் இல்லை'),
    love: {
      name: t('感情', 'Love', 'Kasih', 'காதல்'),
      note: t(
        '这里只看日柱的第二个字，叫日支。传统称它为夫妻宫。合不保证默契，冲、刑、害也不代表会吵架。',
        'The day branch is the second character of the day pillar, traditionally called the partner palace. A link cannot establish harmony or conflict.',
        'Cabang hari ialah aksara kedua tiang hari, juga disebut istana pasangan. Kaitannya tidak menentukan kerukunan atau konflik.',
        'நாள் தூணின் இரண்டாம் எழுத்து நாள் கிளை. மரபில் இது துணை இடம். இணைப்பைப் பார்த்து ஒற்றுமையையோ சண்டையையோ தீர்மானிக்க முடியாது.',
      ),
      celebrate: [
        t(
          '表达好感的方式和接收关心的偏好可以分开谈。',
          'How you express interest may differ from how you like to receive care.',
          'Cara menunjukkan minat mungkin berbeza daripada cara menerima perhatian.',
          'விருப்பத்தைக் காட்டும் விதமும் அக்கறையைப் பெற விரும்பும் விதமும் மாறலாம்.',
        ),
        t(
          '什么样的关心会让你觉得自在？',
          'What kind of attention would feel comfortable to you?',
          'Perhatian bagaimana yang membuat awak selesa?',
          'எப்படிக் காட்டும் அக்கறை உங்களுக்கு இயல்பாக இருக்கும்?',
        ),
      ],
      change: [
        t(
          '希望多联系，和需要个人空间，可以同时存在。',
          'Wanting contact and needing personal space can coexist.',
          'Mahu berhubung dan memerlukan ruang sendiri boleh wujud serentak.',
          'தொடர்பு கொள்ளவும் தனியாக இருக்கவும் விருப்பம் ஒரே நேரத்தில் இருக்கலாம்.',
        ),
        t(
          '如果想进一步认识，你希望多久联系一次？',
          'If you wanted to get to know someone better, how often would you like to be in touch?',
          'Jika mahu lebih mengenali seseorang, berapa kerap awak mahu berhubung?',
          'ஒருவரை மேலும் அறிய விரும்பினால் எவ்வளவு அடிக்கடி தொடர்பு கொள்ள விரும்புவீர்கள்?',
        ),
      ],
      follow: t(
        '说说自己的偏好，也听听对方觉得怎样才合适。',
        'Share your preference and ask what would suit the other person.',
        'Kongsi pilihan sendiri dan tanya apa yang sesuai untuk seorang lagi.',
        'உங்கள் விருப்பத்தைச் சொல்லி மற்றவருக்கு எது பொருந்தும் எனக் கேளுங்கள்.',
      ),
    },
    money: {
      name: t('金钱', 'Money', 'Wang', 'பணம்'),
      note: t(
        '把日主和自己年、月、时柱开头的字对照，找出“正财”和“偏财”，合称“财星”。有没有这些字，都看不出收入或谁该管钱。',
        'Each day master is compared with the three visible year, month and hour stems for Direct or Indirect Wealth. These labels say nothing about income or who handles money.',
        'Tuan hari dibandingkan dengan tiga batang nyata tahun, bulan dan jam untuk Kekayaan langsung atau tidak langsung. Label ini tidak menentukan pendapatan atau siapa mengurus wang.',
        'நாள் அதிபதியை ஆண்டு, மாதம், மணி ஆகிய மூன்று வெளித் தண்டுகளுடன் ஒப்பிட்டு நேரடி அல்லது மறைமுகச் செல்வக் குறிகளைப் பார்க்கிறோம். இதில் வருமானமோ பணத்தை யார் கவனிப்பது என்பதோ தெரியாது.',
      ),
      joint: [
        t(
          '涉及金钱时，可以先厘清各自的决定权。',
          'When money is involved, consider who gets to decide.',
          'Jika melibatkan wang, bincang siapa yang berhak membuat keputusan.',
          'பணம் தொடர்பான விஷயங்களில் முடிவு எடுக்கும் உரிமையைப் பேசலாம்.',
        ),
        t(
          '哪些决定你想自己做，哪些愿意先听听别人的意见？',
          'Which decisions would you make alone, and where would you welcome another view?',
          'Keputusan mana yang mahu dibuat sendiri dan bila pandangan lain dialu-alukan?',
          'எதைத் தனியாக முடிவு செய்வீர்கள், எதில் மற்றவர் கருத்தை வரவேற்பீர்கள்?',
        ),
      ],
      gift: [
        t(
          '对金钱的看法和私人财务细节，可以分开谈。',
          'You can discuss attitudes to money while keeping personal figures private.',
          'Pandangan tentang wang boleh dibincang tanpa berkongsi angka peribadi.',
          'தனிப்பட்ட தொகைகளைக் கூறாமல் பணம் பற்றிய கருத்தைப் பகிரலாம்.',
        ),
        t(
          '谈到钱，哪些话题你愿意聊，哪些想保留？',
          'What about money would you discuss, and what would you keep private?',
          'Tentang wang, apa yang sudi dikongsi dan apa yang ingin dirahsiakan?',
          'பணம் குறித்து எதைப் பேச விரும்புகிறீர்கள், எதைத் தனிப்பட்டதாக வைக்க விரும்புகிறீர்கள்?',
        ),
      ],
      follow: t(
        '先确认双方愿意谈到什么程度，不必透露金额。',
        'Check how much each person wants to discuss. No figures are needed.',
        'Tanya sejauh mana masing-masing mahu berbincang. Tiada jumlah diperlukan.',
        'எவ்வளவு பேச விருப்பம் என அறியுங்கள். தொகை சொல்லத் தேவையில்லை.',
      ),
    },
    family: {
      name: t('家庭', 'Family', 'Keluarga', 'குடும்பம்'),
      note: t(
        '月柱用来引出成长习惯这个话题，不能据此推断家庭经历。',
        'Month pillars introduce habits from childhood. They cannot establish a family history.',
        'Tiang bulan membuka topik kebiasaan semasa membesar. Sejarah keluarga tidak boleh disimpulkan daripadanya.',
        'மாதத் தூண்கள் வளர்ந்தபோதைய பழக்கங்களைப் பேச உதவும். குடும்ப அனுபவங்களை இவற்றால் அறிய முடியாது.',
      ),
      host: [
        t(
          '小时候熟悉的做法，长大后未必想保留。',
          'Familiar childhood habits may or may not suit you now.',
          'Kebiasaan semasa kecil mungkin sesuai atau tidak pada masa kini.',
          'சிறுவயதில் பழகிய வழிகள் இப்போது பொருந்தாமல் போகலாம்.',
        ),
        t(
          '有没有一种从小熟悉的习惯，是你现在也喜欢的？',
          'Is there a habit from childhood that you still enjoy?',
          'Ada tabiat sejak kecil yang masih awak sukai?',
          'சிறுவயது முதல் இன்னும் விரும்பும் பழக்கம் ஏதாவது உண்டா?',
        ),
      ],
      visits: [
        t(
          '可以把家人的期待和自己的想法分开看。',
          'Consider family expectations separately from personal preferences.',
          'Bezakan harapan keluarga daripada pilihan sendiri.',
          'குடும்ப எதிர்பார்ப்பையும் சொந்த விருப்பத்தையும் தனியாகப் பார்க்கலாம்.',
        ),
        t(
          '如果家人的想法和你不同，你希望怎样作决定？',
          'If family members disagreed with you, how would you want to decide?',
          'Jika keluarga berlainan pendapat, bagaimana awak mahu membuat keputusan?',
          'குடும்பத்தினர் கருத்து மாறினால் எப்படி முடிவு எடுக்க விரும்புவீர்கள்?',
        ),
      ],
      follow: t(
        '只谈愿意分享的部分，也可以跳过这个话题。',
        'Share only what feels comfortable. You may skip this topic.',
        'Kongsi setakat yang selesa. Topik ini boleh dilangkau.',
        'விருப்பமானதை மட்டும் பகிருங்கள். தலைப்பைத் தவிர்க்கவும் முடியும்.',
      ),
    },
    communication: {
      name: t('沟通', 'Talking', 'Komunikasi', 'உரையாடல்'),
      note: t(
        '日主是日柱的第一个字。五行相同、生或克，都不能决定谁说了算。',
        'The day master is the first character of the day pillar. Its element relationship never decides who has the last word.',
        'Tuan hari ialah aksara pertama tiang hari. Hubungan unsur tidak menentukan siapa berkuasa.',
        'நாள் தூணின் முதல் எழுத்து நாள் அதிபதி. தனிமங்களின் உறவு யாருக்கு முடிவெடுக்கும் உரிமை என்று நிர்ணயிக்காது.',
      ),
      listen: [
        t(
          '倾听和给建议是两种回应方式。',
          'Listening and offering suggestions are different ways to respond.',
          'Mendengar dan memberi cadangan ialah dua cara memberi respons.',
          'கேட்பதும் யோசனை சொல்வதும் இரு பதில் முறைகள்.',
        ),
        t(
          '你想让我先听你说完，还是跟你一起想办法？',
          'Would you like me to listen for a while or work through it with you?',
          'Awak mahu saya dengar dulu atau sama-sama cari jalan?',
          'இப்போது நான் கேட்கட்டுமா, அல்லது இருவரும் சேர்ந்து வழி தேடலாமா?',
        ),
      ],
      pause: [
        t(
          '有时先停一停，能让人有时间想清楚。',
          'A pause can give someone time to think.',
          'Berhenti seketika boleh memberi masa untuk berfikir.',
          'சிறு இடைவெளி யோசிக்க நேரம் தரலாம்.',
        ),
        t(
          '如果想先暂停，你希望怎么说，什么时候再决定要不要继续？',
          'If you wanted a pause, how would you ask and when would you decide whether to continue?',
          'Jika mahu berehat, bagaimana awak akan minta dan bila mahu putuskan sama ada untuk meneruskan?',
          'இடைவெளி வேண்டுமெனில் எப்படிக் கேட்பீர்கள், தொடர வேண்டுமா என எப்போது முடிவு செய்வீர்கள்?',
        ),
      ],
      follow: t(
        '换个角色再问一次，听听对方的答案和自己哪里不同。',
        'Swap roles and notice what changes in the answer.',
        'Tukar peranan dan dengar perbezaan jawapan.',
        'பாத்திரங்களை மாற்றி மறுபடியும் கேட்டுப் பதிலில் உள்ள வேறுபாட்டைக் கவனியுங்கள்.',
      ),
    },
  } as const;
}
