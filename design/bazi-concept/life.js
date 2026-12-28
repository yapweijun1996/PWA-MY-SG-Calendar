// What a BaZi master usually adds: chart type, helpful elements, career, helpers,
// children, and advice for the reader's present situation. Sample wording.
const SITUATIONS = ['上班', '创业', '带孩子', '找工作', '读书', '退休'];
const LOVE = ['单身', '有伴侣'];
const TYPES = [
  ['自立的命', '靠自己站起来。家里给多少都好，你最后走的是自己的路。', '最怕什么都自己来，忘了借别人的力。'],
  ['闯劲的命', '敢冲、敢争，越有对手越有力气。', '最怕一时冲动，把钱和人情都押上去。'],
  ['有口福的命', '靠手艺、口才和人缘吃饭，不必太辛苦去争。', '最怕太安逸，把本事放着不用。'],
  ['才气的命', '脑子快，敢说敢改，能把旧东西变成新的。', '最怕嘴快得罪人，尤其是上面的人。'],
  ['会找机会的命', '人面广，眼光活，常常从别人没注意的地方赚到钱。', '最怕摊子铺得太大，收不回来。'],
  ['踏实积累的命', '一分耕耘一分收获，越做越稳。', '最怕太省、太守，该出手时不敢动。'],
  ['能扛大事的命', '压力越大，越显出你的本事。', '最怕对自己太狠，身边的人也跟着累。'],
  ['担责任的命', '讲规矩、有信用，适合在一个地方慢慢站稳。', '最怕只顾别人的期待，忘了自己要什么。'],
  ['钻研的命', '想法特别，一门学问钻进去，别人很难追上。', '最怕想得太多，把自己关起来。'],
  ['有人扶持的命', '学得进去，也常遇到愿意教你、帮你的人。', '最怕太依赖，迟迟不肯自己作主。'],
];
const JOBS = [
  ['技师', '教练', '独立顾问', '门店负责人'], ['销售', '业务开发', '运动相关', '活动统筹'], ['餐饮', '教学', '设计', '内容创作'], ['产品设计', '写作', '律师', '培训讲师'], ['贸易', '中介', '市场推广', '采购'],
  ['会计', '财务', '店铺经营', '行政管理'], ['项目管理', '工程', '执法或安保', '急诊护理'], ['公务员', '银行', '人事', '企业管理'], ['研究', '程序开发', '数据分析', '心理辅导'], ['老师', '护理', '出版', '图书和档案'],
];
const HELPFUL = [
  { job: '教育、园艺、木作、纺织', way: '东边', color: '绿色' }, { job: '餐饮、电子、媒体、照明', way: '南边', color: '红色' }, { job: '房产、建筑、农业、仓储', way: '住处附近', color: '黄色' },
  { job: '金融、机械、法律、珠宝', way: '西边', color: '白色' }, { job: '物流、贸易、旅游、水产', way: '北边', color: '蓝色和黑色' },
];
const GUIDES = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]];
const ANIMALS = '鼠牛虎兔龙蛇马羊猴鸡狗猪';
const LATER = ['孩子或后辈比较像你的朋友，不喜欢被管', '孩子或后辈点子多，会带给你很多乐趣', '你会替孩子或以后的生活，早早打算钱的事', '你对孩子或后辈要求高，也为他们操心', '孩子或后辈比较贴心，以后你也喜欢安静学习'];

// Rows: situation. Columns: the heaviest theme in the chart.
const ADVICE = [
  ['找一件可以由你全权负责的事，跟上司讲清楚范围。', '把一个改进建议写成一页，直接交给能决定的人。', '把你替公司省下或赚到的数目记下来，谈薪水时用。', '列出手上的事，拿去问上司：哪三件最重要？其余的先放。', '别等准备好才举手。先接一个小项目，边做边学。'],
  ['合伙之前，把出钱、出力和退出的方法写下来。', '先只推一个产品，卖出十单，再想第二个。', '每周固定一天看现金，不看生意额。', '你会什么都自己管。先把一件每天重复的事交给别人。', '找一个做过同行的人，每个月请教一次。'],
  ['每周留两小时给自己，让家人接手，不用解释。', '跟孩子一起做一件你也喜欢的事，不必每次都有用。', '把家里的开销分成必要和想要，两个人一起看。', '不是每件事都要做到满分。今天选一件，做到六十分就好。', '有不懂的，问一个孩子大几岁的家长，比查一晚上快。'],
  ['先找认识的人介绍，不要只投网上的职位。', '准备一个作品或故事，三分钟讲得完。', '先定最低薪水，再去面试，不要当场才想。', '你容易只看稳定。多投一两份你真正想做的。', '不要一直改履历。今天先寄出三份。'],
  ['找一两个同学固定一起读，比自己硬撑有效。', '读完一章，讲给别人听，讲不出就是还没懂。', '先看哪几科最影响结果，时间先放在那里。', '你会给自己排太满。每天留一小时，什么都不排。', '不要只读不练。每读一小时，做二十分钟题目。'],
  ['约老朋友固定见面，日子会比较有劲。', '把会的手艺教给一个年轻人。', '把钱分成日用、应急和想做的事三份。', '你习惯有人需要你。找一件小事负责，但不要全包。', '去上一个从来没学过的课。'],
];
const NOW_THEME = ['身边人的影响正大', '你想表达和改变的念头正强', '钱的事正占去你很多心力', '责任正在加重', '正适合学习和充电'];
const LOVE_ADVICE = {
  单身: { clash: '认识新的人时，先看相处舒不舒服，不要急着定下来。', harm: '不舒服的地方，第一次就轻轻说出来。', join: '你很快会投入。先看对方三个月，再决定要给多少。', none: '缘分多半在日常里。多参加一个固定的活动。' },
  有伴侣: { clash: '两个人步调不同，大事提早一个星期讲，不要当天才说。', harm: '委屈不要存着，每周找一次机会讲开。', join: '你们很有默契，但也要留一点各自的时间。', none: '感情靠平常维持，固定一起吃一顿饭。' },
};

function readLife(chart, now, life) {
  const { pillars, me, shares } = chart;
  const element = Math.floor(me / 2);
  const name = (t) => ELEMENTS[(element + t) % 5];
  // Chart type: a hidden stem of the birth month that also shows on top, else the main one.
  const month = HIDDEN[pillars[1][1]];
  const tops = pillars.flatMap(([s], i) => (i === 2 ? [] : [s]));
  const shown = month.find((s) => tops.includes(s));
  const stem = theme(me, month[0]) === 0 ? month[0] : (shown ?? month[0]);
  const god = godOf(me, stem);
  const type = god === 0 ? '建禄格' : god === 1 ? '月刃格' : `${GODS[god]}格`;
  // Strength: how much of the chart is on the person's side.
  const side = shares[0] + shares[4];
  const level = side >= 48 ? '偏强' : side <= 38 ? '偏弱' : '中和';
  const help = level === '偏强' ? [1, 2] : level === '偏弱' ? [4, 0] : [shares.indexOf(Math.min(...shares))];
  const helpEl = help.map((t) => (element + t) % 5);
  const steady = shares[3] + shares[4], free = shares[1] + shares[2];
  const mode = steady - free > 8 ? '有制度的地方上班，比自己创业更顺手' : free - steady > 8 ? '自己作主或靠成果拿钱，比按部就班更有劲' : '上班和自己做都可以，看你想要稳定还是自由';
  const guide = GUIDES[me].map((b) => ANIMALS[b]);
  const top = shares.indexOf(Math.max(...shares));
  const decade = chart.decades.find((d) => now >= d.start && now < d.end);

  const day = pillars[2][1];
  const kinds = pillars.flatMap(([, b], i) => (i === 2 ? [] : mod(b - day, 12) === 6 ? ['clash'] : mod(b + day, 12) === 7 ? ['harm'] : mod(b + day, 12) === 1 ? ['join'] : []));
  const link = kinds.includes('clash') ? 'clash' : (kinds[0] ?? 'none');
  const job = SITUATIONS.indexOf(life.job);
  const parts = {
    now: { id: 'me-now', lead: decade && `这十年，${NOW_THEME[decade.theme]}。`, job: job >= 0 && ADVICE[job][top], love: life.love && LOVE_ADVICE[life.love][link],
      why: `${decade ? `你走到「${pair(decade.stem, decade.branch)}」这十年，主题是「${THEMES[decade.theme]}」。` : ''}你盘里最重的是「${THEMES[top]}」，占${shares[top]}%，所以先从这里给建议。` },
    type: { id: 'me-type', title: `${type}，${TYPES[god][0]}`, text: TYPES[god][1], tip: TYPES[god][2], line: `${STEMS[me]}${ELEMENTS[element]}日主，${level}，${type}`,
      why: `看命格先看出生的月份。月支「${BRANCHES[pillars[1][1]]}」里${stem === shown ? `的「${STEMS[stem]}」也露在天干上` : `以「${STEMS[stem]}」为主`}，对你来说是${GODS[god]}，所以取${type}。盘里帮你的力量大约占${side}%，算${level}。不同师傅的取法会有出入。` },
    work: { mode, jobs: JOBS[god], field: helpEl.map((e) => HELPFUL[e].job) },
    help: { id: 'me-help', area: '对你有帮助的五行', title: helpEl.map((e) => ELEMENTS[e]).join('和'), text: `传统上，${helpEl.map((e) => `${ELEMENTS[e]}对应${HELPFUL[e].color}、${HELPFUL[e].way}`).join('；')}。当作参考就好，不用为它花钱。`,
      why: `帮你的力量大约占${side}%，算${level}。${level === '偏强' ? '力量够了，就用出去，' : level === '偏弱' ? '力量不够，就先补，' : '两边差不多，就补最少的一块，'}所以取${helpEl.map((e) => ELEMENTS[e]).join('和')}。师傅说的「用神」就是这个意思。` },
    guide: { id: 'me-guide', area: '贵人', title: `传统上，属${guide.join('、')}的人容易帮到你`, text: `真正能帮你的，多半是${['肯和你一起做的同伴', '会欣赏你想法的人', '懂得算账和用钱的人', '有经验、有位置的人', '愿意教你的长辈或老师'][help[0]]}。`, why: `日主「${STEMS[me]}」的天乙贵人在「${GUIDES[me].map((b) => BRANCHES[b]).join('、')}」，也就是属${guide.join('和')}。后一句是从对你有帮助的五行推出来的。` },
  };
  if (pillars[3]) {
    const s = HIDDEN[pillars[3][1]][0];
    parts.kids = { id: 'me-kids', area: '孩子和以后', title: LATER[theme(me, s)], text: '没有孩子的话，可以看成你带的后辈，或你晚一点的生活。', why: `时柱代表孩子和以后。时支「${BRANCHES[pillars[3][1]]}」以「${STEMS[s]}」为主，是${GODS[godOf(me, s)]}。` };
  }
  parts.level = level;
  return parts;
}
