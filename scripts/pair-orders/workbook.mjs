// Keep this printable exercise independent of order data and personal charts.
const weeks = {
  'zh-Hans': [
    {
      title: '先听，再回应',
      intro: '找十分钟，轮流讲一件最近的小事。',
      steps: [
        '先问对方想让我听，还是一起想办法。',
        '讲的人说两分钟，听的人用一句话复述。',
        '请对方纠正听漏的地方，再交换角色。',
      ],
      say: '你想说的是，临时改计划让你很赶，我听对了吗？',
      reflection: '哪句话让你觉得自己被听懂了？',
    },
    {
      title: '把家务和休息一起排进去',
      intro: '挑一个忙碌的晚上，试着换一次分工。',
      steps: [
        '各写一件家务，包括记得补买东西这类小事。',
        '商量谁来准备、动手和收尾。',
        '各留一段休息时间，约好迟到时怎么换手。',
      ],
      say: '我买菜也洗碗，你做饭，吃完一起散步好吗？',
      reflection: '哪一步比想象中费时，下次怎么分？',
    },
    {
      title: '先商量，再答复家人',
      intro: '假设家人临时约你们周末吃饭。',
      steps: [
        '各说一个想保留的安排，可以不解释理由。',
        '找一个两人都方便的时间，也可以这次先不去。',
        '收到邀请的人练习回复，留出商量的时间。',
      ],
      say: '谢谢你约我们，等我们对一下时间，明晚再回复好吗？',
      reflection: '怎样回复，既照顾家人又给彼此留了选择？',
    },
    {
      title: '停一停，再把话接上',
      intro: '选一件两人都愿意再谈的小分歧。',
      steps: [
        '各说一件发生过的事和自己的感受。',
        '谁需要暂停都可以，商量何时再谈。',
        '再见面时各提一个小改动，选一个试一周。',
      ],
      say: '我刚才打断了你。你愿意继续说，还是晚点再聊？',
      reflection: '哪一个小改动让你更愿意继续谈？',
    },
  ],
  en: [
    {
      title: 'Listen before answering',
      intro: 'Take ten minutes to share a small moment.',
      steps: [
        'Ask whether to listen or help find a solution.',
        'Listen for two minutes. Summarize in one sentence.',
        'Invite a correction, then switch roles.',
      ],
      say: 'Did the change of plans leave you feeling rushed?',
      reflection: 'What helped you feel heard?',
    },
    {
      title: 'Make time for chores and rest',
      intro: 'Try a different split on one busy evening.',
      steps: [
        'Each name a chore, including tasks like checking supplies.',
        'Agree who plans, does and finishes each job.',
        'Protect a break each. Plan for delays.',
      ],
      say: 'I could shop and wash up. Could you cook?',
      reflection: 'What took longer than expected?',
    },
    {
      title: 'Check before committing',
      intro: 'Imagine a family invitation for this weekend.',
      steps: [
        'Each name one plan to keep. Reasons are optional.',
        'Find a time together or decline this time.',
        'Ask whoever received the invitation to rehearse replying.',
      ],
      say: 'Thanks for inviting us. Can we check and reply tomorrow?',
      reflection: 'Which reply gave you both a choice?',
    },
    {
      title: 'Return to the conversation',
      intro: 'Choose a small disagreement you both want to revisit.',
      steps: [
        'Each describe one event and how you felt.',
        'Either can pause. Agree when to return.',
        'When ready, each suggest a change. Try one together.',
      ],
      say: 'I interrupted you. Shall we continue now or later?',
      reflection: 'What made it easier to reconnect?',
    },
  ],
  ms: [
    {
      title: 'Dengar dahulu',
      intro: 'Luangkan sepuluh minit untuk berkongsi cerita harian.',
      steps: [
        'Tanya sama ada pasangan mahu didengari atau dibantu.',
        'Dengar selama dua minit. Ringkaskan dalam satu ayat.',
        'Minta pasangan betulkan jika tersilap, kemudian tukar peranan.',
      ],
      say: 'Awak rasa tergesa-gesa apabila rancangan berubah, betul?',
      reflection: 'Ayat mana membuat awak rasa difahami?',
    },
    {
      title: 'Kongsi tugas dan masa rehat',
      intro: 'Cuba pembahagian tugas baharu pada satu malam yang sibuk.',
      steps: [
        'Sebut satu tugas setiap seorang, termasuk menyemak bekalan.',
        'Tentukan siapa merancang, melakukan dan mengemas.',
        'Sediakan masa rehat masing-masing dan pelan jika terlewat.',
      ],
      say: 'Saya beli barang dan basuh pinggan. Boleh awak masak?',
      reflection: 'Tugas mana mengambil masa lebih lama daripada jangkaan?',
    },
    {
      title: 'Bincang sebelum berjanji',
      intro: 'Bayangkan keluarga mengajak makan bersama hujung minggu ini.',
      steps: [
        'Nyatakan satu rancangan yang ingin dikekalkan tanpa perlu memberi sebab.',
        'Cari masa yang sesuai atau tolak jemputan kali ini.',
        'Penerima jemputan boleh berlatih menjawab.',
      ],
      say: 'Terima kasih kerana menjemput kami. Boleh kami semak dan jawab esok?',
      reflection: 'Jawapan mana memberi pilihan kepada anda berdua?',
    },
    {
      title: 'Sambung perbualan',
      intro: 'Pilih satu perselisihan kecil yang rela dibincangkan bersama.',
      steps: [
        'Ceritakan satu kejadian dan perasaan masing-masing.',
        'Sesiapa pun boleh berhenti seketika. Tetapkan masa untuk menyambung.',
        'Apabila bersedia, beri satu cadangan seorang. Cuba satu bersama.',
      ],
      say: 'Maaf saya mencelah. Awak mahu sambung sekarang atau nanti?',
      reflection: 'Apa yang memudahkan anda berbual semula?',
    },
  ],
  ta: [
    {
      title: 'முதலில் கேட்போம்',
      intro: 'சிறிய அனுபவத்தைப் பகிர பத்து நிமிடம் ஒதுக்குங்கள்.',
      steps: [
        'கேட்டால் போதுமா, உதவி வேண்டுமா எனக் கேளுங்கள்.',
        'இரண்டு நிமிடம் கேட்டு ஒரு வரியில் சுருக்குங்கள்.',
        'திருத்த வாய்ப்பு தந்து முறை மாறுங்கள்.',
      ],
      say: 'திட்டம் மாறியதால் அவசரமாக இருந்ததா?',
      reflection: 'எந்த வார்த்தை உங்களைப் புரிந்துகொண்டதாக உணர வைத்தது?',
    },
    {
      title: 'வேலையும் ஓய்வும்',
      intro: 'பரபரப்பான ஓர் இரவில் வேலைகளை மாற்றிப் பாருங்கள்.',
      steps: [
        'பொருள் இருப்பைப் பார்ப்பது உட்பட ஆளுக்கு ஒரு வேலையைச் சொல்லுங்கள்.',
        'திட்டமிடுவது, செய்வது, சுத்தம் செய்வது யார் என முடிவெடுங்கள்.',
        'ஓய்வுக்கும் தாமதத்திற்கும் நேரம் ஒதுக்குங்கள்.',
      ],
      say: 'நான் பொருள் வாங்கிப் பாத்திரம் கழுவுகிறேன். நீ சமைக்கிறாயா?',
      reflection: 'எது எதிர்பார்த்ததைவிட அதிக நேரம் எடுத்தது?',
    },
    {
      title: 'பேசிவிட்டுப் பதிலளிப்போம்',
      intro: 'வார இறுதி விருந்துக்கு உறவினர் அழைப்பதாகக் கற்பனை செய்யுங்கள்.',
      steps: [
        'மாற்ற விரும்பாத ஒரு திட்டத்தைச் சொல்லுங்கள். காரணம் தேவையில்லை.',
        'பொதுவான நேரம் தேர்ந்தெடுங்கள் அல்லது மறுக்கலாம்.',
        'அழைப்பைப் பெற்றவர் பதிலைச் சொல்லிப் பார்க்கலாம்.',
      ],
      say: 'அழைப்புக்கு நன்றி. பேசிவிட்டு நாளை பதில் சொல்லலாமா?',
      reflection: 'எந்தப் பதில் இருவருக்கும் தேர்வு கொடுத்தது?',
    },
    {
      title: 'மீண்டும் பேசுவோம்',
      intro: 'இருவரும் பேச விரும்பும் சிறு கருத்து வேறுபாட்டைத் தேர்ந்தெடுங்கள்.',
      steps: [
        'நடந்ததையும் உங்கள் உணர்வையும் பகிருங்கள்.',
        'யாரும் இடைவேளை கேட்கலாம். மீண்டும் பேச நேரம் குறியுங்கள்.',
        'ஆளுக்கு ஒரு மாற்றம் சொல்லி ஒன்றை முயலுங்கள்.',
      ],
      say: 'நான் குறுக்கிட்டுவிட்டேன். இப்போது தொடரலாமா, பிறகு பேசலாமா?',
      reflection: 'மீண்டும் பேச எது உதவியது?',
    },
  ],
};

export function workbook(locale) {
  if (typeof locale !== 'string' || !Object.hasOwn(weeks, locale))
    throw new RangeError('Unsupported workbook locale');
  return weeks[locale].map((week) => ({ ...week, steps: [...week.steps] }));
}
