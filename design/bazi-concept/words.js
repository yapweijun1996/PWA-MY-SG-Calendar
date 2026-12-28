// Sample wording. Nobody has reviewed it yet.
const THEMES = ['朋友与竞争', '表达与创作', '钱与资源', '工作与责任', '学习与支持'];
const SHORT = ['同伴', '表达', '金钱', '工作', '学习'];
const ELEMENTS = '木火土金水';
const IMAGES = ['大树', '花草', '太阳', '烛火', '高山', '田园', '刀斧', '首饰', '江河', '雨露'];
const SELF = [
  ['你靠自己，也离不开同伴', '你有主见，不喜欢被人安排。有伴一起拼时，你的劲头最足。'],
  ['你脑子里总有新点子', '你想到就想说、想做出来。被管得太紧，你会很快失去兴趣。'],
  ['你很会看清现实', '你习惯先算一算值不值得。交到你手上的事，多半会有结果。'],
  ['你容易把责任扛在身上', '别人交代的事，你会想做到底。事情一多，压力也先落在你这里。'],
  ['你喜欢先弄懂，再行动', '你会先看、先学、先问。准备好了你很稳，但有时会想太久。'],
];
const DECADE = [
  ['和同伴一起往前的十年', '身边的人影响很大。合作机会多，比较和竞争也多。', '先讲清楚谁出力、谁作主。'],
  ['把想法做出来的十年', '想说的、想做的都变多了。适合开始自己的作品或新路子。', '选一件事做完，再开下一件。'],
  ['为钱与资源忙碌的十年', '赚钱、花钱和管理的事都变多。你会更在意手上有什么。', '定期看看钱花去哪里。'],
  ['担子变重，也更被看见的十年', '职责会增加，别人对你的要求也更高。做得好，位置会更稳。', '接下新责任前，先谈好界线。'],
  ['慢下来学习、有人扶持的十年', '适合进修、换跑道前的准备。你比较容易遇到愿意教你的人。', '遇到不会的，早一点开口问。'],
];
const YEAR = [
  ['和朋友、同事的往来变多', '一起做事的机会多，也容易互相比较。'],
  ['适合开始新东西的一年', '想法比较多，也更想让别人看见。'],
  ['钱的进出比较多的一年', '收入和开销都可能变动，适合重新安排。'],
  ['工作要求变高的一年', '事情和规矩都多一些，做好了也更容易被看见。'],
  ['适合学习和休整的一年', '节奏可以放慢，把基础补好。'],
];
const PLACE = ['老家和长辈', '工作和家里的环境', '自己和最亲近的人', '孩子和长远计划'];
const CLASH = ['老家或长辈的事，可能要你多费心', '工作或住的地方，可能有变动', '自己和亲近的人之间，变动比较多', '长远计划可能要改一改'];
const JOIN = ['和长辈、老朋友走得更近', '工作上比较容易找到合作', '和重要的人更靠近', '长远计划比较容易谈拢'];
const CARE = [
  ['你做事很独立，不太依赖朋友。', '朋友和独处，你两边都需要。', '你在意同伴，也会暗暗比较。'],
  ['你想得多，说得少。', '熟人面前你说得多，正式场合会先看看。', '有想法你就忍不住要说、要做。'],
  ['做决定时，你往往不先想到钱。', '花钱你有分寸，偶尔也会冲动。', '你对钱很敏锐，也容易为它操心。'],
  ['你不喜欢被规矩绑住。', '该负责时你会负责，也懂得放下。', '你很负责，也容易觉得累。'],
  ['遇到问题，你习惯先自己想办法。', '该学就学，该做就做，你切换得不错。', '你爱学习，但有时准备太久。'],
];

const ym = (d) => `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月`;
const pair = (s, b) => STEMS[s] + BRANCHES[b];
function why(chart, stem) {
  const t = theme(chart.me, stem);
  const mine = ELEMENTS[Math.floor(chart.me / 2)];
  const it = ELEMENTS[Math.floor(stem / 2)];
  const link = [`${it}和你同类`, `${mine}生${it}`, `${mine}克${it}`, `${it}克${mine}`, `${it}生${mine}`][t];
  return `你出生那天的字是「${STEMS[chart.me]}」，属${mine}。「${STEMS[stem]}」属${it}，${link}，传统上看作${THEMES[t]}。`;
}
function decadeCard(chart, d, now) {
  const [title, text, tip] = DECADE[d.theme];
  return {
    id: `d${d.start.getUTCFullYear()}`, title, text, tip, when: `${ym(d.start)} – ${ym(d.end)}`, tag: THEMES[d.theme],
    why: `这十年的字是「${pair(d.stem, d.branch)}」。${why(chart, d.stem)}`,
    ring: now >= d.start && now < d.end ? { part: (now - d.start) / (d.end - d.start), left: Math.max(1, Math.round((d.end - now) / 2629800000)) } : null,
  };
}
function yearCard(chart, y) {
  const lead = y.links[0];
  const base = { id: `y${y.year}`, year: y.year, when: `${y.year}年` };
  if (lead?.kind === 'decade') {
    const [title, text, tip] = DECADE[lead.decade.theme];
    return { ...base, big: true, when: ym(lead.decade.start), title, text, tip, tag: '新的十年', why: `从这时起，管你十年的字换成「${pair(lead.decade.stem, lead.decade.branch)}」。${why(chart, lead.decade.stem)}` };
  }
  if (lead) {
    const clash = lead.kind === 'clash';
    return {
      ...base, title: (clash ? CLASH : JOIN)[lead.at], tag: clash ? '变动' : '靠近',
      text: clash ? `原本的安排容易被打乱。${YEAR[y.theme][1]}` : `这一年比较适合把话说开。${YEAR[y.theme][1]}`,
      tip: clash ? '重要的决定多留一点时间，不要赶。' : '想合作或和好的人，可以主动联络。',
      why: `${y.year}年是${pair(y.stem, y.branch)}年。「${BRANCHES[y.branch]}」和你${'年月日时'[lead.at]}柱的「${BRANCHES[lead.with]}」${clash ? '正好相对，传统叫「冲」' : '是一对，传统叫「合」'}。这一柱代表${PLACE[lead.at]}。`,
    };
  }
  return { ...base, title: YEAR[y.theme][0], text: YEAR[y.theme][1], tip: '照平常的步调走就好。', tag: THEMES[y.theme], why: `${y.year}年是${pair(y.stem, y.branch)}年。${why(chart, y.stem)}` };
}
