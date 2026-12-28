import type { LearnContent } from '../contract';
import { elements } from './basics';
import { text } from './card';

const wood = elements[0]!.name;
const fire = elements[1]!.name;
const earth = elements[2]!.name;
const metal = elements[3]!.name;
const water = elements[4]!.name;

export const quizzes: LearnContent['quizzes'] = [
  {
    question: text('哪个字是日主？', 'Which character is the Day Master?', 'Aksara mana ialah tuan hari?'),
    choices: [
      text('年柱的第一个字', 'First in the year pillar', 'Aksara pertama pada tiang tahun'),
      text('日柱的第一个字', 'First in the day pillar', 'Aksara pertama pada tiang hari'),
      text('日柱的第二个字', 'Second in the day pillar', 'Aksara kedua pada tiang hari'),
    ],
    answer: 1,
    why: text(
      '日柱的第一个字是日主，其他天干都跟它比较。',
      'The first character of the day pillar is the Day Master, the stem we compare the others with.',
      'Aksara pertama pada tiang hari ialah tuan hari yang kita gunakan untuk membandingkan batang lain.',
    ),
  },
  {
    question: text(
      '日主属水，五行中哪一个对应“朋友与竞争”？',
      'If the Day Master is Water, which element points to friends and competition?',
      'Jika tuan hari berunsur Air, unsur mana yang kita cari untuk tema kawan dan persaingan?',
    ),
    choices: [water, earth, wood],
    answer: 0,
    why: text(
      '这个主题要找跟日主五行相同的其他天干，所以这里找水。',
      'We look for other stems that share the Day Master’s element, which in this example is Water.',
      'Kita cari batang lain yang sama unsurnya dengan tuan hari, iaitu Air dalam contoh ini.',
    ),
  },
  {
    question: text(
      '日主属木，五行中哪一个对应“表达”？',
      'If the Day Master is Wood, which element points to expression?',
      'Jika tuan hari berunsur Kayu, unsur mana yang kita cari untuk tema menyampaikan idea?',
    ),
    choices: [metal, water, fire],
    answer: 2,
    why: text(
      '表达看日主所生的五行，木生火，所以找火。',
      'For expression, we look for what the Day Master generates, and Wood generates Fire.',
      'Untuk tema menyampaikan idea, kita cari unsur yang dijana oleh tuan hari, dan Kayu menjana Api.',
    ),
  },
  {
    question: text(
      '日主属木，五行中哪一个对应“钱与资源”？',
      'If the Day Master is Wood, which element points to money and resources?',
      'Jika tuan hari berunsur Kayu, unsur mana yang kita cari untuk tema wang dan sumber?',
    ),
    choices: [fire, earth, metal],
    answer: 1,
    why: text(
      '钱与资源看日主所克的五行，木克土，所以找土。',
      'For money and resources, we look for what the Day Master controls, and Wood controls Earth.',
      'Untuk tema wang dan sumber, kita cari unsur yang dikawal oleh tuan hari, dan Kayu mengawal Tanah.',
    ),
  },
  {
    question: text(
      '日主属木，五行中哪一个对应“工作与责任”？',
      'If the Day Master is Wood, which element points to work and responsibility?',
      'Jika tuan hari berunsur Kayu, unsur mana yang kita cari untuk tema kerja dan tanggungjawab?',
    ),
    choices: [earth, wood, metal],
    answer: 2,
    why: text(
      '工作与责任要看能克日主的五行，金克木，所以找金。',
      'For work and responsibility, we look for what controls the Day Master, and Metal controls Wood.',
      'Untuk tema kerja dan tanggungjawab, kita cari unsur yang mengawal tuan hari, dan Logam mengawal Kayu.',
    ),
  },
  {
    question: text(
      '日主属木，五行中哪一个对应“学习与支持”？',
      'If the Day Master is Wood, which element points to learning and support?',
      'Jika tuan hari berunsur Kayu, unsur mana yang kita cari untuk tema pembelajaran dan sokongan?',
    ),
    choices: [water, fire, earth],
    answer: 0,
    why: text(
      '学习与支持看滋养日主的五行，水生木，所以找水。',
      'For learning and support, we look for what generates the Day Master, and Water generates Wood.',
      'Untuk tema pembelajaran dan sokongan, kita cari unsur yang menjana tuan hari, dan Air menjana Kayu.',
    ),
  },
  {
    question: text(
      '传统上，想了解亲近的关系，先看哪里？',
      'Traditionally, where do we look first for close relationships?',
      'Mengikut tradisi, bahagian mana yang kita lihat dahulu untuk tema hubungan rapat?',
    ),
    choices: [
      text('年柱的地支', 'Year branch', 'Cabang tahun'),
      text('月柱的地支', 'Month branch', 'Cabang bulan'),
      text('日柱的地支', 'Day branch', 'Cabang hari'),
    ],
    answer: 2,
    why: text(
      '传统上，日柱的第二个字叫日支，是看亲近关系的位置。',
      'Traditionally, the day branch, the second character of the day pillar, is the place to look for close relationships.',
      'Mengikut tradisi, kita lihat cabang hari, iaitu aksara kedua pada tiang hari, untuk tema hubungan rapat.',
    ),
  },
  {
    question: text(
      '朋友与竞争这个主题的份额较大，能看出什么？',
      'What does a large share for friends and competition tell us?',
      'Apakah maksud bahagian yang besar untuk tema kawan dan persaingan?',
    ),
    choices: [
      text('朋友很多', 'Lots of friends', 'Ramai kawan'),
      text('这个主题占的分数较多', 'A large share of the points', 'Lebih banyak mata untuk tema ini'),
      text('比赛很多', 'Lots of competitions', 'Banyak pertandingan'),
    ],
    answer: 1,
    why: text(
      '份额只看这个主题占了总分的多少，看不出朋友或比赛的数目。',
      'A share tells us how the points are divided, so we can’t use it to count friends or competitions.',
      'Bahagian ini hanya menunjukkan pembahagian mata dan tidak memberitahu kita bilangan kawan atau pertandingan.',
    ),
  },
  {
    question: text(
      '把十二地支按顺序排成一圈，正对面的两个地支有什么关系？',
      'With the twelve branches in order around a circle, what links two branches directly opposite each other?',
      'Jika dua belas cabang disusun mengikut urutan dalam bulatan, apakah hubungan antara dua cabang yang bertentangan?',
    ),
    choices: [
      text('冲', 'Clash', 'Pertembungan'),
      text('合', 'Combination', 'Gabungan'),
      text('害', 'Hidden strain', 'Ketegangan tersirat'),
    ],
    answer: 0,
    why: text(
      '传统上，位置正对的两个地支叫作冲，冲不一定是坏事。',
      'Traditionally, opposite branches form a clash, which isn’t automatically bad.',
      'Mengikut tradisi, dua cabang yang bertentangan membentuk pertembungan yang tidak semestinya buruk.',
    ),
  },
];
