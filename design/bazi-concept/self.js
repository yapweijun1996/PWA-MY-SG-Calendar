// The deeper personal reading. Every part combines facts from this chart and
// says which ones it used. Sample wording, not reviewed yet.
const GODS = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'];
const NATURE = [
  ['你像一棵大树，认定方向就往上长', '你做事有原则，答应的会撑到底。要你转弯，得先让你看到理由。'],
  ['你像藤蔓，柔软，但不容易断', '你懂得找空隙、借力气。表面好说话，心里有自己的坚持。'],
  ['你像太阳，热度藏不住', '你直接、大方，喜欢把气氛带起来。被冷落时，你比别人更难受。'],
  ['你像一盏灯，安静，但看得很细', '你会留意别人没注意的细节。你在乎的人不多，在乎了就很深。'],
  ['你像一座山，稳，也不容易动', '别人慌的时候会来找你。你反应不算快，但决定了就很难改。'],
  ['你像一块田，什么都能接住', '你会照顾人，也会安排事情。接得太多时，你常常最后才想到自己。'],
  ['你像一把刀，磨过才锋利', '你讲求公平，说话直接。越难的事，越能激起你的劲。'],
  ['你像一件首饰，讲究，也怕被随便对待', '你对品质和分寸很敏感。别人随口一句话，你可能会记很久。'],
  ['你像一条大河，停不下来', '你脑子转得快，什么都想试。一直守着同一件事，你会很闷。'],
  ['你像雨水，安静，却什么都渗得进去', '你心思细，很会感觉气氛。你想到的，往往比说出口的多很多。'],
];
const GROUND = {
  ownRoots: '你底气足，做决定不太需要别人点头。难的是听进不同的意见。',
  ownLight: '你平时很有动力，但要有人和你站在一起，才走得久。',
  outRoots: '你身边的要求一直不少，但你撑得住。别人以为你很轻松，其实你只是没说。',
  outLight: '你很会看情况调整自己。难的是，久了会忘记自己真正想要什么。',
};
const OUTER = ['有主见，不太求人', '爽快、讲义气，也好胜', '随和、有趣，不急不赶', '聪明，有话直说，不太服输', '大方、灵活，很会找机会', '踏实、守信用，算得清楚', '有气势，做事快，不好惹', '稳重、守规矩，让人放心', '有点神秘，想法和别人不同', '温和、有耐心，会照顾人'];
const INNER = [
  '你需要自己的空间。再亲近的人，也不能替你决定。', '你其实很在意输赢，也怕被最亲的人比下去。',
  '你想要舒服自在。能好好吃饭、好好聊天，就很满足。', '你对亲近的人要求不低。看不过眼的事，忍不住要说。',
  '你喜欢有变化的生活。日子太固定，你会想往外跑。', '你很需要安稳。钱和日子有着落，心才放得下。',
  '你对自己很严。就算回到家，脑子里还在赶。', '你很看重承诺。答应过的事没做到，会一直放在心上。',
  '你常常需要一个人静一静。想太多时，别人很难走进来。', '你很需要被理解。有人懂你，比有人帮你更重要。',
];
const PULL = {
  '01': ['想和大家一起，又想走自己的路', '你喜欢有伴，也想做出自己的东西。为了合群把想法收起来，你会越来越闷。', '先说出你的想法，再问别人要不要一起。'],
  '02': ['重朋友，也重现实', '你讲义气，但心里会算。有人占便宜，你嘴上不说，心里会记着。', '钱和分工，一开始就讲明白。'],
  '03': ['想自己作主，又放不下责任', '你不喜欢别人管你。可是事情交到你手上，你又会做到最好。久了，你会觉得大家都在靠你。', '每接一件事，先问清楚哪些可以由你决定。'],
  '04': ['很独立，又很需要后盾', '你习惯自己扛，可是背后有人支持时，你才放得开。你不说，别人也就不知道。', '直接说「我需要你帮忙」，不要等别人猜。'],
  12: ['想做喜欢的事，也想有收获', '你有点子，也会想怎样换成结果。一直没有回报的事，你很难撑久。', '给喜欢的事定一个小目标，看得到进展就好。'],
  13: ['想说真话，又不想破坏规矩', '你看得出哪里不合理，却不想把场面弄僵。忍久了，会一次爆发。', '小的不满早点说，一次只说一件事。'],
  14: ['想得深，也说得出', '你吸收快，也会表达。可是你会一直学、一直改，迟迟不拿出来。', '做到七成，就先给人看。'],
  23: ['要成果，也要负责', '你想把事做好，也想看到收获。别人觉得你能干，你却很少真正休息。', '每周留半天，不谈工作，也不算账。'],
  24: ['想稳，又想多学一点', '你想准备好再出手，又担心准备太久，错过机会。', '给准备期定一个结束的日子。'],
  34: ['靠得住，却常在等指示', '你会先弄懂规矩，再把事情做好。你很可靠，但容易等别人先开口。', '想到更好的做法时，先试一小步，再去问。'],
};
const STRESS = [
  ['你会先硬撑，再发脾气', '你气的往往不是那件事，而是觉得没有人站在你这边。'],
  ['你会说得更多，也更尖', '说完常常后悔，但那些话多半是真的。'],
  ['你会想把一切抓在手里', '钱、时间和细节，都要自己看过才放心。'],
  ['你会做得更多，话更少', '别人看你没事，就再多给你一点。'],
  ['你会躲起来想', '想清楚之前你不回应，旁人会以为你不在乎。'],
];
const EASE = {
  out: ['动一动，做点东西，找人说说话。把力气放出去，你会恢复得比较快。', '盘里帮你的力量占得多，传统上适合「泄」，就是把力气用出去。'],
  in: ['先睡够，再找一个信得过的人陪你。把力气补回来，再做决定。', '盘里帮你的力量占得少，传统上适合「补」，就是先得到支持。'],
  mixed: ['先停一停，把手上的事分成两堆：真的要你做的，和别人可以做的。', '盘里帮你的和压你的差不多，所以先分清楚轻重。'],
};
const BLIND = [
  ['不习惯找人商量', '遇到事情，你第一个反应不是找人。等到想找时，往往已经很累了。', '有事先找一个人聊十分钟。'],
  ['心里有话，没有说出来', '你以为别人看得出来，其实他们不知道。误会常常这样来。', '谈完事情，补一句「我其实是这样想的」。'],
  ['常常忘了替自己算', '做决定时，你最后才想到花费。你不是不会赚，只是没有先替自己打算。', '答应之前，先问要花多少钱和时间。'],
  ['规矩一多，就想躲开', '你要自由。代价是，有些事会拖到最后。', '重要的事，找个人和你约好日期。'],
  ['不习惯求助', '你宁可自己试，也不想麻烦人。有些弯路，其实问一句就能省下。', '学新的东西，先找一个做过的人。'],
];
const WORK = [
  ['自己负责一块、范围清楚的工作', '分不清谁作主时，最容易起摩擦。'], ['要冲、要竞争、常常跑动的工作', '一时讲义气接下的事，可能变成负担。'],
  ['靠手艺、服务或内容慢慢累积的工作', '太赶的环境，会磨掉你做事的味道。'], ['要创意、要改进、要开口的工作', '上司只要你照做时，你很难忍住。'],
  ['要找客户、找资源、变化多的工作', '机会太多时，容易每样都只开了头。'], ['需要细心、守信、长期经营的工作', '太求稳时，会错过该谈价钱的时候。'],
  ['有挑战、要快速解决问题的工作', '你容易把每件事都当成急事。'], ['制度清楚、责任分明的工作', '你会把别人的标准当成自己的，忘了问自己想不想做。'],
  ['需要研究、专门知识或独立判断的工作', '想法太特别时，要花力气让别人听懂。'], ['教人、照顾人或整理知识的工作', '太习惯有人带，自己作主时会犹豫。'],
];
const MONEY = {
  open: ['你把钱的事放在明处，看得到机会', '赚得到，也花得快。大笔支出先放三天再决定。'],
  inside: ['你会赚钱，但不太主动开口', '你习惯先把事做好。做完以后，记得谈报酬。'],
  none: ['钱很少是你的第一个动力', '你为了责任、兴趣或人去做事。存钱最好变成自动的，不要靠记得。'],
};
const NEED = ['能并肩走，又尊重你空间的人', '听得懂你说话，也接得住你玩笑的人', '踏实过日子、说到做到的人', '有担当，又不会一直管你的人', '愿意听你慢慢讲的人'];
const CLOSE = {
  clash: '你和亲近的人步调容易不同，常常一个想快，一个想慢。', harm: '心里委屈时，你不太会当场说，对方往往过后才知道。',
  join: '你和亲近的人容易有默契，也容易把对方的事当成自己的事。', none: '你的感情比较平稳，好坏多半看平常怎么相处。',
};
const HOME = ['你比较早就学会自己来，同伴对你影响很深', '你比较早就有自己的想法，也敢说出来', '你比较早就知道钱和现实是怎么一回事', '家里对你有要求，你比较早就懂事', '家里重视读书或照顾，你心里知道背后有人'];

const godOf = (me, stem) => theme(me, stem) * 2 + (me % 2 === stem % 2 ? 0 : 1);
const seatOf = (i) => `${'年月日时'[i]}柱`;

/** Works out the whole portrait: an ordered list of parts, each with its reason. */
function readSelf(chart, now) {
  const { pillars, me, shares } = chart;
  const element = Math.floor(me / 2);
  const mainOf = (i) => HIDDEN[pillars[i][1]][0];
  const command = Math.floor(mainOf(1) / 2);
  const own = command === element || command === (element + 4) % 5;
  const roots = pillars.flatMap(([, b], i) => (HIDDEN[b].some((s) => Math.floor(s / 2) === element) ? [i] : []));
  const steady = roots.length >= 2;
  const visible = pillars.flatMap(([s], i) => (i === 2 ? [] : [{ i, stem: s, t: theme(me, s) }]));
  const order = [0, 1, 2, 3, 4].sort((a, b) => shares[b] - shares[a]);
  const [first, second] = order;
  const last = order[4];
  const outer = godOf(me, pillars[1][0]);
  const inner = godOf(me, mainOf(2));
  const alike = Math.floor(outer / 2) === Math.floor(inner / 2);
  const pull = PULL[[first, second].sort().join('')];
  const share = (t) => `「${THEMES[t]}」占${shares[t]}%`;

  const wealth = visible.find((v) => v.t === 2);
  const wealthIn = pillars.flatMap(([, b], i) => (HIDDEN[b].some((s) => theme(me, s) === 2) ? [i] : []));
  const money = MONEY[wealth ? 'open' : wealthIn.length ? 'inside' : 'none'];
  const friend = visible.find((v) => v.t === 0);

  const day = pillars[2][1];
  const links = pillars.flatMap(([, b], i) => {
    if (i === 2) return [];
    if (mod(b - day, 12) === 6) return [{ kind: 'clash', i, b }];
    if (mod(b + day, 12) === 7) return [{ kind: 'harm', i, b }];
    return mod(b + day, 12) === 1 ? [{ kind: 'join', i, b }] : [];
  });
  const link = links.find((l) => l.kind === 'clash') ?? links[0];
  const workGod = godOf(me, mainOf(1));
  const homeStem = mainOf(0);

  const turn = (d, isNow, before) => {
    const v = shares[d.theme];
    const name = `「${THEMES[d.theme]}」`;
    const text = before?.theme === d.theme ? `主题还是${name}。上一个十年学到的，这十年开始用得上。`
      : v < 13 ? `${name}本来是你比较少的一块，这十年却一直推着你去学。你会觉得吃力，可是这里也长得最多。`
      : v <= 25 ? `${name}对你不陌生。这十年会给你更多机会用它。`
        : `${name}本来就是你很重的一块，这十年还会再加。你的能力会被看见，也最容易做过头。`;
    return { now: isNow, when: `${ym(d.start)} – ${ym(d.end)}`, label: isNow ? '现在这十年' : now < d.start ? '下一个十年' : '上一个十年', text, share: v, name: THEMES[d.theme], word: pair(d.stem, d.branch) };
  };
  const at = chart.decades.findIndex((d) => now >= d.start && now < d.end);
  const turns = [at - 1, at, at + 1].filter((i) => at >= 0 && chart.decades[i]).map((i) => turn(chart.decades[i], i === at, i > at - 1 ? chart.decades[i - 1] : null));

  const side = shares[0] + shares[4];
  const ease = side >= 48 ? 'out' : side <= 38 ? 'in' : 'mixed';
  const parts = [
    { id: 'me-core', kind: 'core', title: NATURE[me][0], text: NATURE[me][1], more: GROUND[(own ? 'own' : 'out') + (steady ? 'Roots' : 'Light')],
      why: `你的日主是「${STEMS[me]}」，属${ELEMENTS[element]}。你出生的月份以${ELEMENTS[command]}为主，${own ? '对你有帮助' : '不直接帮你'}。${roots.length ? `${roots.map(seatOf).join('、')}里藏着和你同类的字，叫「有根」，所以${steady ? '自己站得稳' : '有一点底子'}。` : '四柱里没有藏着和你同类的字，所以更看环境和身边的人。'}` },
    { id: 'me-face', kind: 'face', head: '别人看到的你，和私下的你', outer: OUTER[outer], inner: INNER[inner], text: alike ? '你里外差不多。别人看到的，大致就是你。' : '不熟的人和住在一起的人说起你，可能像在说两个人。',
      why: `月柱上面的「${STEMS[pillars[1][0]]}」是${GODS[outer]}，最容易被外人看到。日支「${BRANCHES[day]}」里面以「${STEMS[mainOf(2)]}」为主，是${GODS[inner]}，代表比较私下的一面。` },
    { id: 'me-pull', kind: 'pull', head: '你心里的拉扯', sides: [first, second], title: pull[0], text: pull[1], tip: pull[2], why: `在你的盘里，${share(first)}，${share(second)}，是最重的两块。两股力量都强，所以容易拉扯。` },
    { id: 'me-stress', kind: 'plain', head: '压力来的时候', title: STRESS[first][0], text: STRESS[first][1], tip: EASE[ease][0],
      why: `${share(first)}，压力来时你会先用这一套。${EASE[ease][1]}` },
    { id: 'me-blind', kind: 'plain', head: '你容易忽略的地方', title: BLIND[last][0], text: BLIND[last][1], tip: BLIND[last][2], why: `在你的盘里，${share(last)}，是最少的一块。少不代表没有能力，只是不会先想到。` },
    { id: 'me-work', area: '工作', title: `适合${WORK[workGod][0]}`, text: WORK[workGod][1], why: `月柱代表工作和环境。月支「${BRANCHES[pillars[1][1]]}」以「${STEMS[mainOf(1)]}」为主，是${GODS[workGod]}。` },
    { id: 'me-money', area: '钱', title: money[0], text: `${money[1]}${friend ? '和朋友有关的钱，要特别讲清楚。' : ''}`,
      why: `对你来说，属${ELEMENTS[(element + 2) % 5]}的字代表钱。${wealth ? `它出现在${seatOf(wealth.i)}上面，别人看得到。` : wealthIn.length ? `它没有露在上面，只藏在${wealthIn.map(seatOf).join('、')}里。` : '你的四柱里没有这个字。'}${friend ? `另外，${seatOf(friend.i)}上面的「${STEMS[friend.stem]}」和你同类，传统上看作会分钱的人。` : ''}` },
    { id: 'me-love', area: '感情', title: `你需要${NEED[Math.floor(inner / 2)]}`, text: CLOSE[link?.kind ?? 'none'],
      why: `日支代表自己和伴侣。你的日支「${BRANCHES[day]}」以${GODS[inner]}为主。${link ? `它和${seatOf(link.i)}的「${BRANCHES[link.b]}」${{ clash: '相冲', harm: '相害', join: '相合' }[link.kind]}。` : '它和其他三支没有冲、合或害。'}` },
    { id: 'me-home', area: '小时候和家里', title: HOME[theme(me, homeStem)], text: '回头看看，这件事到现在还影响你多少？', why: `年柱代表小时候和家里。年支「${BRANCHES[pillars[0][1]]}」以「${STEMS[homeStem]}」为主，是${GODS[godOf(me, homeStem)]}。` },
  ];
  if (turns.length) parts.push({ id: 'me-time', kind: 'time', head: '时间怎样改变你', turns, why: turns.map((x) => `${x.label}是「${x.word}」，带来「${x.name}」，你本来有${x.share}%。`).join('') });
  return parts;
}
/** The same parts, as lines the voice can read out. */
function selfScript(parts) {
  const by = Object.fromEntries(parts.map((p) => [p.id, p]));
  const lines = [
    ['me-core', `${by['me-core'].title}。${by['me-core'].text}${by['me-core'].more}`],
    ['me-face', `别人看到的你，${by['me-face'].outer}。私下呢，${by['me-face'].inner}`],
    ['me-pull', `你心里常有一个拉扯，${by['me-pull'].title}。${by['me-pull'].text}`],
    ['me-blind', `你容易忽略的是，${by['me-blind'].title}。${by['me-blind'].tip}`],
  ];
  const next = by['me-time']?.turns.at(-1);
  if (next && !next.now) lines.push(['me-time', `再看时间。${next.label}，${next.text}`]);
  return lines;
}
