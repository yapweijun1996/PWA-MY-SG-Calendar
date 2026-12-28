import type { LearnContent } from '../contract';
import { card } from './card';

export const states: LearnContent['states'] = {
  peers: {
    absent: card(
      'state.peers.absent',
      '算进去的字里，没有一个属于朋友与竞争这个主题。这不代表生活中没有朋友。',
      'None of the characters we counted fall under friends and competition. That doesn’t mean you have no friends.',
      'Dalam kiraan ini, tiada aksara untuk tema kawan dan persaingan. Ini tidak bermakna anda tiada kawan.',
    ),
    low: card(
      'state.peers.low',
      '朋友与竞争在盘里占的份额较小。这不代表朋友少。',
      'Friends and competition make up a small share of the chart. That doesn’t mean you have few friends.',
      'Dalam carta ini, bahagian untuk tema kawan dan persaingan agak kecil. Ini tidak bermakna anda hanya ada beberapa orang kawan.',
    ),
    mid: card(
      'state.peers.mid',
      '朋友与竞争在盘里占的份额中等。从这里看不出朋友有多少。',
      'Friends and competition make up a medium share of the chart. This tells us nothing about the number of friends you have.',
      'Dalam carta ini, bahagian untuk tema kawan dan persaingan sederhana besarnya. Ini tidak menunjukkan berapa ramai kawan anda.',
    ),
    high: card(
      'state.peers.high',
      '朋友与竞争在盘里占的份额较大。这不代表朋友多。',
      'Friends and competition make up a large share of the chart. That doesn’t mean you have many friends.',
      'Dalam carta ini, bahagian untuk tema kawan dan persaingan agak besar. Ini tidak bermakna anda ada ramai kawan.',
    ),
    open: card(
      'state.peers.open',
      '朋友与竞争在盘里占多少，要看出生时间。这和朋友人数无关。',
      'The share of the chart for friends and competition depends on the time of birth. It doesn’t tell us how many friends you have.',
      'Bahagian carta untuk tema kawan dan persaingan bergantung pada waktu lahir. Ini tidak menunjukkan bilangan kawan anda.',
    ),
  },
  expression: {
    absent: card(
      'state.expression.absent',
      '算进去的字里，没有一个属于表达这个主题。这不代表生活中没有表达想法的方式。',
      'None of the characters we counted fall under expression. That doesn’t mean you have no way to express your ideas.',
      'Dalam kiraan ini, tiada aksara untuk tema menyampaikan idea. Ini tidak bermakna anda tiada cara untuk berkongsi idea.',
    ),
    low: card(
      'state.expression.low',
      '表达在盘里占的份额较小。这不代表平时话少。',
      'Expression takes up a small share of the chart. That doesn’t mean you rarely speak.',
      'Dalam carta ini, bahagian untuk tema menyampaikan idea agak kecil. Ini tidak bermakna anda jarang bercakap.',
    ),
    mid: card(
      'state.expression.mid',
      '表达在盘里占的份额中等。从这里看不出平时常不常分享想法。',
      'Expression takes up a medium share of the chart. This doesn’t measure how often you share ideas.',
      'Dalam carta ini, bahagian untuk tema menyampaikan idea sederhana besarnya. Ini tidak menunjukkan berapa kerap anda berkongsi idea.',
    ),
    high: card(
      'state.expression.high',
      '表达在盘里占的份额较大。这不代表平时话多。',
      'Expression takes up a large share of the chart. That doesn’t mean you talk a lot.',
      'Dalam carta ini, bahagian untuk tema menyampaikan idea agak besar. Ini tidak bermakna anda banyak bercakap.',
    ),
    open: card(
      'state.expression.open',
      '表达在盘里占多少，要看出生时间。这和平时说话多少无关。',
      'The share of the chart for expression depends on the time of birth. It doesn’t tell us how much you talk.',
      'Bahagian carta untuk tema menyampaikan idea bergantung pada waktu lahir. Ini tidak menunjukkan berapa banyak anda bercakap.',
    ),
  },
  wealth: {
    absent: card(
      'state.wealth.absent',
      '算进去的字里，没有一个属于钱与资源这个主题。这不代表生活中没有钱。',
      'None of the characters we counted fall under money and resources. That doesn’t mean you have no money.',
      'Dalam kiraan ini, tiada aksara untuk tema wang dan sumber. Ini tidak bermakna anda tiada wang.',
    ),
    low: card(
      'state.wealth.low',
      '钱与资源在盘里占的份额较小。这不代表手上的钱少。',
      'Money and resources make up a small share of the chart. That doesn’t mean you have little money.',
      'Dalam carta ini, bahagian untuk tema wang dan sumber agak kecil. Ini tidak bermakna anda hanya ada sedikit wang.',
    ),
    mid: card(
      'state.wealth.mid',
      '钱与资源在盘里占的份额中等。从这里看不出手上有多少钱。',
      'Money and resources make up a medium share of the chart. This doesn’t tell us how much money you have.',
      'Dalam carta ini, bahagian untuk tema wang dan sumber sederhana besarnya. Ini tidak menunjukkan jumlah wang yang anda ada.',
    ),
    high: card(
      'state.wealth.high',
      '钱与资源在盘里占的份额较大。这不代表手上的钱多。',
      'Money and resources make up a large share of the chart. That doesn’t mean you have a lot of money.',
      'Dalam carta ini, bahagian untuk tema wang dan sumber agak besar. Ini tidak bermakna anda mempunyai banyak wang.',
    ),
    open: card(
      'state.wealth.open',
      '钱与资源在盘里占多少，要看出生时间。这和手上有多少钱无关。',
      'The share of the chart for money and resources depends on the time of birth. It doesn’t tell us how much money you have.',
      'Bahagian carta untuk tema wang dan sumber bergantung pada waktu lahir. Ini tidak menunjukkan jumlah wang yang anda ada.',
    ),
  },
  work: {
    absent: card(
      'state.work.absent',
      '算进去的字里，没有一个属于工作与责任这个主题。这不代表生活中没有工作或责任。',
      'None of the characters we counted fall under work and responsibility. That doesn’t mean you have no work or responsibilities in life.',
      'Dalam kiraan ini, tiada aksara untuk tema kerja dan tanggungjawab. Ini tidak bermakna anda tiada kerja atau tanggungjawab dalam hidup.',
    ),
    low: card(
      'state.work.low',
      '工作与责任在盘里占的份额较小。这不代表平时要做的事少。',
      'Work and responsibility make up a small share of the chart. That doesn’t mean you have little to do.',
      'Dalam carta ini, bahagian untuk tema kerja dan tanggungjawab agak kecil. Ini tidak bermakna anda hanya ada sedikit kerja setiap hari.',
    ),
    mid: card(
      'state.work.mid',
      '工作与责任在盘里占的份额中等。从这里看不出平时有多忙。',
      'Work and responsibility make up a medium share of the chart. This doesn’t tell us how busy you are.',
      'Dalam carta ini, bahagian untuk tema kerja dan tanggungjawab sederhana besarnya. Ini tidak menunjukkan betapa sibuknya anda.',
    ),
    high: card(
      'state.work.high',
      '工作与责任在盘里占的份额较大。这不代表平时要做的事多。',
      'Work and responsibility make up a large share of the chart. That doesn’t mean you have a lot to do.',
      'Dalam carta ini, bahagian untuk tema kerja dan tanggungjawab agak besar. Ini tidak bermakna anda ada banyak kerja setiap hari.',
    ),
    open: card(
      'state.work.open',
      '工作与责任在盘里占多少，要看出生时间。这和平时忙不忙无关。',
      'The share of the chart for work and responsibility depends on the time of birth. It doesn’t tell us how busy you are.',
      'Bahagian carta untuk tema kerja dan tanggungjawab bergantung pada waktu lahir. Ini tidak menunjukkan betapa sibuknya anda.',
    ),
  },
  support: {
    absent: card(
      'state.support.absent',
      '算进去的字里，没有一个属于学习与支持这个主题。这不代表没人帮忙或没机会学习。',
      'None of the characters we counted fall under learning and support. That doesn’t mean you lack help or chances to learn.',
      'Dalam kiraan ini, tiada aksara untuk tema pembelajaran dan sokongan. Ini tidak bermakna anda tiada bantuan atau peluang untuk belajar.',
    ),
    low: card(
      'state.support.low',
      '学习与支持在盘里占的份额较小。这不代表平时得到的帮助少。',
      'Learning and support make up a small share of the chart. That doesn’t mean you get little help.',
      'Dalam carta ini, bahagian untuk tema pembelajaran dan sokongan agak kecil. Ini tidak bermakna anda hanya mendapat sedikit bantuan.',
    ),
    mid: card(
      'state.support.mid',
      '学习与支持在盘里占的份额中等。从这里看不出平时得到多少帮助。',
      'Learning and support make up a medium share of the chart. This doesn’t tell us how much help you get.',
      'Dalam carta ini, bahagian untuk tema pembelajaran dan sokongan sederhana besarnya. Ini tidak menunjukkan berapa banyak bantuan yang anda terima.',
    ),
    high: card(
      'state.support.high',
      '学习与支持在盘里占的份额较大。这不代表平时得到的帮助多。',
      'Learning and support make up a large share of the chart. That doesn’t mean you get a lot of help.',
      'Dalam carta ini, bahagian untuk tema pembelajaran dan sokongan agak besar. Ini tidak bermakna anda mendapat banyak bantuan.',
    ),
    open: card(
      'state.support.open',
      '学习与支持在盘里占多少，要看出生时间。这和平时得到多少帮助无关。',
      'The share of the chart for learning and support depends on the time of birth. It doesn’t tell us how much help you get.',
      'Bahagian carta untuk tema pembelajaran dan sokongan bergantung pada waktu lahir. Ini tidak menunjukkan berapa banyak bantuan yang anda terima.',
    ),
  },
};
