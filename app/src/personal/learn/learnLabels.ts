import type { StageId, Text } from './contract';

const text = (zh: string, en: string, ms: string): Text => ({ 'zh-Hans': zh, en, ms });

export const languageLabels = text('中文', 'English', 'BM');

export const stageLabels = {
  child: text('孩子', 'Child', 'Kanak-kanak'),
  adult: text('成年人', 'Adult', 'Dewasa'),
  elder: text('长辈', 'Older adult', 'Warga emas'),
} satisfies Record<StageId, Text>;

export const learnLabels = {
  language: text('课程语言', 'Lesson language', 'Bahasa pelajaran'),
  progress: text('课程进度', 'Lesson progress', 'Kemajuan pelajaran'),
  back: text('上一步', 'Back', 'Kembali'),
  next: text('下一步', 'Next', 'Seterusnya'),
  choose: text('先选一个人', 'Pick a person', 'Pilih seorang'),
  intro: text(
    '八字，就是把出生的年、月、日、时，各写成两个字。先跟着一个人的盘玩一遍。',
    'BaZi writes your birth year, month, day and hour as two characters each. Follow one person’s chart first.',
    'BaZi menulis tahun, bulan, hari dan jam lahir dengan dua aksara setiap satu. Mula dengan carta seorang dahulu.',
  ),
  generates: text('生', 'generates', 'menjana'),
  controls: text('克', 'controls', 'mengawal'),
  sameAs: text('和「我」同属', 'Same element as “Me”:', 'Unsur sama dengan “Saya”:'),
  inLife: text(
    '在生活里，这个主题像这样',
    'What this theme looks like in life',
    'Contoh tema ini dalam kehidupan',
  ),
  inChart: text('在这张盘里', 'In this chart', 'Dalam carta ini'),
  think: text('想一想', 'Something to think about', 'Fikirkan sejenak'),
  shareChart: text(
    '五个主题各占多少',
    'How the five themes share the chart',
    'Bahagian lima tema dalam carta',
  ),
  own: text('用我的出生日期', 'Use my own birth date', 'Guna tarikh lahir saya'),
  pillars: text('认识四柱', 'Meet the four pillars', 'Kenali empat tiang'),
  tapPillar: text(
    '点一柱，看看它代表什么。',
    'Tap a pillar to see what it stands for.',
    'Ketik satu tiang untuk tahu maksudnya.',
  ),
  unknownPillar: text(
    '没有出生时间，我们先把这一柱留空。其他三柱还是可以看的。',
    'We’ll leave this pillar open without a birth time. You can still explore the other three.',
    'Tiang ini dibiarkan kosong jika waktu lahir tidak diketahui. Anda masih boleh terokai tiga tiang yang lain.',
  ),
  meHeading: text('哪个字代表「我」？', 'Which character is “me”?', 'Aksara mana mewakili “saya”?'),
  me: text('我', 'Me', 'Saya'),
  questions: text('选一道想了解的问题', 'Pick a question to explore', 'Pilih soalan yang anda ingin terokai'),
  stage: text('人生阶段', 'Life stage', 'Peringkat hidup'),
  topics: text('问题', 'Questions', 'Soalan'),
  done: text('已学过', 'Done', 'Selesai'),
  element: text('找哪个五行？', 'Which element should you look for?', 'Unsur mana yang perlu dicari?'),
  /** How to walk the ring clockwise for each theme. */
  ringRule: {
    peers: text(
      '这一题不用走，找跟「我」一样的五行。',
      'No steps this time. Look for the same element as “Me”.',
      'Tidak perlu bergerak. Cari unsur yang sama dengan “Saya”.',
    ),
    expression: text(
      '从「我」顺时针走一格，就是「我」生的五行。',
      'Go one step clockwise from “Me”. That is the element “Me” generates.',
      'Dari “Saya”, gerak satu langkah ikut arah jam. Itulah unsur yang dijana oleh “Saya”.',
    ),
    wealth: text(
      '从「我」顺时针走两格，就是「我」克的五行。',
      'Go two steps clockwise from “Me”. That is the element “Me” controls.',
      'Dari “Saya”, gerak dua langkah ikut arah jam. Itulah unsur yang dikawal oleh “Saya”.',
    ),
    work: text(
      '从「我」逆时针走两格，就是克「我」的五行。',
      'Go two steps anticlockwise from “Me”. That is the element that controls “Me”.',
      'Dari “Saya”, gerak dua langkah lawan arah jam. Itulah unsur yang mengawal “Saya”.',
    ),
    support: text(
      '从「我」逆时针走一格，就是生「我」的五行。',
      'Go one step anticlockwise from “Me”. That is the element that generates “Me”.',
      'Dari “Saya”, gerak satu langkah lawan arah jam. Itulah unsur yang menjana “Saya”.',
    ),
  },
  elementHint: text(
    '从「我」出发，点一下你要找的五行。',
    'Start from “Me” and tap the element you need.',
    'Mula dari “Saya” dan ketik unsur yang dicari.',
  ),
  target: text('要找', 'Look for', 'Cari'),
  elementFound: text('找到了！', 'You found it!', 'Dah jumpa!'),
  elementTry: text(
    '不是这个。答案已经标出来了，点它看看。',
    'Not this one. The answer is now marked. Tap it.',
    'Bukan yang ini. Jawapannya sudah ditanda. Ketik unsur itu.',
  ),
  places: text('它在哪几柱？', 'Where does it show up?', 'Di tiang mana ia muncul?'),
  placesHint: text('点一柱试试看。', 'Try tapping a pillar.', 'Cuba ketik satu tiang.'),
  hits: text('找到的柱', 'Pillars found', 'Tiang yang dijumpai'),
  hit: text('这一柱找到了。', 'There’s a match in this pillar.', 'Ada padanan di tiang ini.'),
  miss: text(
    '这柱没找到，试试另一柱。',
    'No match here. Try another pillar.',
    'Tiada padanan di sini. Cuba tiang lain.',
  ),
  unknownTry: text(
    '这柱还未知。可以试试其他柱。',
    'This pillar is still open. Try another one.',
    'Tiang ini masih belum diketahui. Cuba tiang lain.',
  ),
  show: text('给我看看', 'Show me', 'Tunjukkan kepada saya'),
  shown: text('找到的柱都标出来了。', 'All matches are marked.', 'Semua padanan sudah ditanda.'),
  visibility: text('它占多少？', 'How much of the chart is it?', 'Berapa besar bahagiannya?'),
  absent: text(
    '这里没有可以点的字。',
    'There are no matching characters to tap.',
    'Tiada aksara yang sepadan untuk diketik.',
  ),
  noKnown: text(
    '已知的柱里没有可以点的字。',
    'There are no matching characters to tap in the known pillars.',
    'Tiada aksara sepadan dalam tiang yang diketahui.',
  ),
  visibilityScale: text('份额', 'Share', 'Bahagian'),
  low: text('较少', 'Small', 'Kecil'),
  mid: text('中等', 'Medium', 'Sederhana'),
  high: text('较多', 'Large', 'Besar'),
  unknownTime: text(
    '出生时间未知。这里涵盖了可能的时柱。',
    'The birth time is unknown. The result allows for the possible hour pillars.',
    'Waktu lahir tidak diketahui. Hasil ini mengambil kira kemungkinan tiang waktu.',
  ),
  borderline: text(
    '换一种月支计分比重，等级可能会变。',
    'The level can change when the month branch is given a different weight.',
    'Tahap boleh berubah jika pemberat cabang bulan diubah.',
  ),
  counted: text('这是怎么算的？', 'How was this counted?', 'Bagaimana ini dikira?'),
  points: text('分', 'points', 'mata'),
  share: text('总占比', 'Total share', 'Bahagian keseluruhan'),
  knownEvidence: text(
    '只列出已知柱里的字。',
    'Only characters from known pillars are listed.',
    'Hanya aksara daripada tiang yang diketahui disenaraikan.',
  ),
  touches: text('它和哪些柱有关？', 'Which pillars are linked?', 'Tiang mana yang berkait?'),
  dayBranch: text('从日支开始', 'Start with the day branch', 'Mulakan dengan cabang hari'),
  noLinks: text(
    '这里没有已知的地支关系。',
    'There are no known branch links here.',
    'Tiada kaitan cabang yang diketahui di sini.',
  ),
  takeaway: text('带走一个发现', 'Take one thing with you', 'Bawa pulang satu penemuan'),
  characters: text('用到的字', 'Characters used', 'Aksara yang digunakan'),
  quiz: text('来试一道小题', 'Try a quick quiz', 'Cuba kuiz ringkas'),
  correct: text('答对了！', 'That’s right!', 'Betul!'),
  retry: text('再看一下。答案是', 'Take another look. The answer is', 'Lihat sekali lagi. Jawapannya'),
  anotherTopic: text('试另一个问题', 'Try another question', 'Cuba soalan lain'),
  anotherPerson: text('换一个人', 'Try another person', 'Cuba orang lain'),
  deeper: text('看完整命盘', 'Go deeper', 'Ketahui lebih lanjut'),
  terms: text('词语小帮手', 'Word help', 'Bantuan istilah'),
  draft: text('教学草稿，尚未审阅。', 'Teaching draft, not yet reviewed.', 'Draf pengajaran, belum disemak.'),
  tradition: text(
    '用来学习一门传统，不作预测。',
    'For learning a tradition, not for prediction.',
    'Untuk mempelajari satu tradisi, bukan untuk membuat ramalan.',
  ),
};
