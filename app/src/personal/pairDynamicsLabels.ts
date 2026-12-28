import type { Locale } from '../data/repository';
import { tr } from './common';

export function dynamicsLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '沟通练习 · 计划有变',
      'Exercise · A change of plans',
      'Latihan · Perubahan rancangan',
      'பயிற்சி · திட்டம் மாறும்போது',
    ),
    scene: t(
      '如果计划有变，你会先做什么？可以各自选择，也可以留空。',
      'If plans change, what would you do first? Each person may choose or leave it blank.',
      'Jika rancangan berubah, apa tindakan pertama anda? Masing-masing boleh memilih atau membiarkannya kosong.',
      'திட்டம் மாறினால் முதலில் என்ன செய்வீர்கள்? ஒவ்வொருவரும் தேர்ந்தெடுக்கலாம் அல்லது காலியாக விடலாம்.',
    ),
    note: t(
      '双方选择后才会对照做法。这里记录你们的回答，与命盘解读分开。',
      'Compare your choices once both of you answer. This exercise is separate from the chart.',
      'Bandingkan pilihan selepas kedua-duanya menjawab. Latihan ini berasingan daripada carta.',
      'இருவரும் பதில் அளித்த பின் ஒப்பிடலாம். இந்தப் பயிற்சி பிறப்புக் கட்டத்திலிருந்து தனியானது.',
    ),
    picked: t('自己选的', 'Your choice', 'Pilihan sendiri', 'சொந்தத் தேர்வு'),
    absent: t('未作答', 'Not answered', 'Belum dijawab', 'பதில் இல்லை'),
    choose: t('请选择', 'Choose', 'Pilih', 'தேர்வு செய்'),
    missing: t(
      '两人都选好后，再看你们的做法有什么不同。',
      'Choose a response each to compare approaches.',
      'Pilih satu jawapan setiap orang untuk membandingkan pendekatan.',
      'வழிகளை ஒப்பிட இருவரும் தலா ஒரு பதிலைத் தேர்ந்தெடுக்கவும்.',
    ),
    reset: t('清除回答', 'Clear answers', 'Padam jawapan', 'பதில்களை அழி'),
    strengths: t(
      '两种做法怎么配合',
      'How these approaches could work together',
      'Cara menggabungkan dua pendekatan',
      'ஒருவருக்கொருவர் எப்படி உதவலாம்',
    ),
    same: t(
      '做法一样时可以怎么配合',
      'Trying the same approach',
      'Mencuba cara yang sama',
      'ஒரே வழியை முயல்வது',
    ),
    why: t(
      '哪里可能有分歧',
      'Where a disagreement can start',
      'Bagaimana salah faham bermula',
      'கருத்து வேறுபாடு ஏன் வரலாம்',
    ),
    try: t('可以这样问', 'Try asking', 'Cuba tanya', 'இப்படிக் கேட்கலாம்'),
    names: {
      ideas: t('先想其他办法', 'Find alternatives', 'Cari cara lain', 'வேறு வழி தேடுவது'),
      express: t('先说自己的感受', 'Share feelings', 'Luahkan perasaan', 'உணர்வைச் சொல்வது'),
      care: t('先看对方需要什么', 'Check their needs', 'Tanya keperluan', 'தேவையைக் கேட்பது'),
      time: t('先确认时间', 'Check the timing', 'Semak masa', 'நேரம் அறிவது'),
      listen: t('先听对方怎么说', 'Listen first', 'Dengar dahulu', 'முதலில் கேட்பது'),
    },
    voices: {
      ideas: t(
        '你想先听听还有什么办法吗？',
        'Would you like to hear a few alternatives first?',
        'Nak dengar cadangan lain dahulu?',
        'முதலில் வேறு வழிகளைக் கேட்க விருப்பமா?',
      ),
      express: t(
        '我可以先说说自己的感受吗？',
        'May I start by saying how I feel?',
        'Boleh saya ceritakan perasaan saya dahulu?',
        'முதலில் என் உணர்வைச் சொல்லலாமா?',
      ),
      care: t(
        '你现在最需要什么？',
        'What would help you most right now?',
        'Apa yang paling awak perlukan sekarang?',
        'இப்போது உங்களுக்கு மிகவும் தேவையானது என்ன?',
      ),
      time: t(
        '有哪个时间不能改吗？',
        'Is there a time we need to keep?',
        'Ada masa yang tak boleh diubah?',
        'மாற்ற முடியாத நேரம் ஏதேனும் உள்ளதா?',
      ),
      listen: t(
        '你想怎么办？我先听你说。',
        'What would you like to do? I’m listening.',
        'Awak rasa macam mana? Saya dengar dulu.',
        'நீ என்ன செய்ய விரும்புகிறாய்? நான் கேட்கிறேன்.',
      ),
    },
  };
}
