import type { LearnContent } from '../contract';
import { card, text } from './card';

export const topics: LearnContent['topics'] = {
  peers: {
    name: text('朋友与竞争', 'Friends and competition', 'Kawan dan persaingan'),
    question: text(
      '八字里怎么看朋友与竞争？',
      'Where do friends and competition show up in the chart?',
      'Bahagian mana dalam carta berkaitan dengan kawan dan persaingan?',
    ),
    how: card(
      'how.peers',
      '找跟日主五行相同的其他天干，比如日主属木，就找其他属木的天干。',
      'Look for other stems that share the Day Master’s element, so for a Wood Day Master, look for other Wood stems.',
      'Cari batang lain yang sama unsurnya dengan tuan hari, misalnya batang Kayu jika tuan hari berunsur Kayu.',
      'shared',
      'elements',
    ),
  },
  expression: {
    name: text('表达', 'Expression', 'Menyampaikan idea'),
    question: text(
      '表达想法这个主题，在八字里怎么找？',
      'Where do I look in the chart for how we express ideas?',
      'Bahagian mana dalam carta berkaitan dengan cara kita menyampaikan idea?',
    ),
    how: card(
      'how.expression',
      '找日主所生的五行，比如日主属木，木生火，就找火。',
      'Look for the element the Day Master generates, such as Fire if the Day Master is Wood.',
      'Cari unsur yang dijana oleh tuan hari, misalnya Api jika tuan hari berunsur Kayu.',
      'shared',
      'elements',
    ),
  },
  wealth: {
    name: text('钱与资源', 'Money and resources', 'Wang dan sumber'),
    question: text(
      '钱与资源这个主题，在八字里怎么找？',
      'Where do I look for money and resources in the chart?',
      'Di mana saya boleh cari tema wang dan sumber dalam carta?',
    ),
    how: card(
      'how.wealth',
      '找日主所克的五行，比如日主属木，木克土，就找土。',
      'Look for the element the Day Master controls, such as Earth if the Day Master is Wood.',
      'Cari unsur yang dikawal oleh tuan hari, misalnya Tanah jika tuan hari berunsur Kayu.',
      'shared',
      'elements',
    ),
  },
  work: {
    name: text('工作与责任', 'Work and responsibility', 'Kerja dan tanggungjawab'),
    question: text(
      '从哪里看工作和责任？',
      'Where do I look for work and responsibilities in the chart?',
      'Di mana saya boleh cari tema kerja dan tanggungjawab?',
    ),
    how: card(
      'how.work',
      '找能克日主的五行，比如日主属木，金克木，就找金。',
      'Look for the element that controls the Day Master, such as Metal if the Day Master is Wood.',
      'Cari unsur yang mengawal tuan hari, misalnya Logam jika tuan hari berunsur Kayu.',
      'shared',
      'elements',
    ),
  },
  support: {
    name: text('学习与支持', 'Learning and support', 'Pembelajaran dan sokongan'),
    question: text(
      '从哪里看学习和别人给的帮助？',
      'Where can I find the theme of learning and getting help?',
      'Bahagian mana dalam carta berkaitan dengan pembelajaran dan sokongan?',
    ),
    how: card(
      'how.support',
      '找能滋养日主的五行，比如日主属木，水生木，就找水。',
      'Look for the element that generates the Day Master, such as Water if the Day Master is Wood.',
      'Cari unsur yang menjana tuan hari, misalnya Air jika tuan hari berunsur Kayu.',
      'shared',
      'elements',
    ),
  },
  relationship: {
    name: text('亲近的关系', 'Close relationships', 'Hubungan rapat'),
    question: text(
      '想了解亲近的关系，先看哪个字？',
      'Which character do I look at first for close relationships?',
      'Untuk hubungan rapat, aksara mana yang saya lihat dahulu?',
    ),
    how: card(
      'how.relationship',
      '传统上看亲近的关系，先找日支，也就是日柱的第二个字。',
      'Traditionally, the place to look for close relationships is the day branch, the second character of the day pillar.',
      'Mengikut tradisi, untuk tema hubungan rapat kita lihat cabang hari, iaitu aksara kedua pada tiang hari.',
      'school',
    ),
  },
};
