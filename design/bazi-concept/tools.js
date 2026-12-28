// Each tool reads the chart and returns facts for one card. In the real app the
// AI only chooses a tool and its inputs; the numbers always come from code.
const PAIR_STEM = [
  ['想法相近，也容易各不相让', '你们聊得来。意见不同时，先让一个人把话说完。'],
  ['你比较常照顾对方', '你付出得多。累的时候，要记得说出来。'],
  ['你比较想作主', '你会想安排好一切。决定之前，多问对方一句。'],
  ['对方会推着你往前', '跟对方在一起，你会要求自己更好，有时也有压力。'],
  ['对方常常给你支持', '跟对方在一起，你比较安心。别忘了也给回应。'],
];
const MONTH_WORD = { clash: '变动', join: '靠近' };

const TOOLS = {
  years: {
    label: '比较年份',
    run(chart, { years }) {
      const rows = years.map((y) => ({ ...yearCard(chart, readYear(chart, y)), weight: readYear(chart, y).weight }));
      const top = rows.reduce((a, b) => (b.weight > a.weight ? b : a));
      const calm = top.weight < 1;
      return {
        rows, top: calm ? null : top.year,
        title: calm ? '这几年都比较平稳' : `${top.year}年最值得留意`,
        say: calm ? '我比较了这几年，没有特别突出的一年。照平常的步调走就好。' : `我比较了这几年，${top.year}年最值得留意。${top.title}。`,
        why: `每一年的字，都拿来和你的四柱比较。换十年的年份算最重，和你四柱相冲或相合的年份其次。${calm ? '' : top.why}`,
      };
    },
  },
  months: {
    label: '逐月细看',
    run(chart, { year }) {
      const first = mod((mod(year - 4, 10) % 5) * 2 + 2, 10);
      const day = chart.pillars[2][1];
      const cells = Array.from({ length: 12 }, (_, i) => {
        const branch = mod(i + 2, 12);
        const kind = mod(branch - day, 12) === 6 ? 'clash' : mod(branch + day, 12) === 1 ? 'join' : '';
        return { month: ((i + 1) % 12) + 1, next: i === 11, kind, theme: theme(chart.me, mod(first + i, 10)), word: pair(mod(first + i, 10), branch) };
      });
      const clash = cells.find((c) => c.kind === 'clash');
      const join = cells.find((c) => c.kind === 'join');
      const name = (c) => `${c.next ? '隔年' : ''}${c.month}月`;
      return {
        cells,
        title: `${year}年，${name(clash)}变动较多，${name(join)}适合谈事情`,
        say: `我把${year}年分成十二个月来看。${name(clash)}变动比较多，重要的事不要赶。${name(join)}比较适合把话说开。`,
        why: `你的日支是「${BRANCHES[day]}」。${name(clash)}的「${clash.word[1]}」和它相冲，${name(join)}的「${join.word[1]}」和它相合。这里的月份从每月5日前后开始算。`,
      };
    },
  },
  shares: {
    label: '五方面比重',
    run(chart) {
      const order = [0, 1, 2, 3, 4].sort((a, b) => chart.shares[b] - chart.shares[a]);
      const [a] = order, z = order[4];
      return {
        order,
        title: `最重的是「${THEMES[a]}」`,
        say: `你的八字里，${THEMES[a]}占得最多，大约百分之${chart.shares[a]}。${THEMES[z]}最少，大约百分之${chart.shares[z]}。${SELF[a][1]}`,
        why: '四柱里每个字都算分，出生月份的字算双倍，再按五个方面加起来。占得少不代表不好，只是比较不明显。',
      };
    },
  },
  pair: {
    label: '合盘',
    run(chart, { name, date }) {
      const other = readChart({ date, time: '', sex: 'female' });
      const t = theme(chart.me, other.me);
      const [mine, theirs] = [chart.pillars[2][1], other.pillars[2][1]];
      const link = mod(mine - theirs, 12) === 6 ? '你们的日支相冲，生活步调不太一样，重要的事要提早讲。' : mod(mine + theirs, 12) === 1 ? '你们的日支相合，生活步调容易合拍。' : '你们的日支没有冲也没有合，步调要靠平时磨合。';
      return {
        other, name,
        title: PAIR_STEM[t][0],
        text: `${PAIR_STEM[t][1]}${link}`,
        say: `我把你和${name}的八字放在一起看。${PAIR_STEM[t][0]}。${PAIR_STEM[t][1]}`,
        why: `你的日主是「${STEMS[chart.me]}」，${name}的是「${STEMS[other.me]}」，对你来说看作${THEMES[t]}。${link}这里只用了${name}的出生日期，没有用时间。`,
      };
    },
  },
};
