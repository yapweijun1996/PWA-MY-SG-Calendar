// Direct Chinese wording for verdicts, in the manner of a master who says what is good and what is hard.
// English and Malay follow after the owner approves this wording. Not reviewed by a practitioner.
import type { LoveSign, Side, Sign, Tone, YearLuck } from './luck';

type Said = { title: string; text: string; tip: string; short: string };
const said = (title: string, text: string, tip: string, short: string): Said => ({ title, text, tip, short });
const flat = (what: string) =>
  said(
    `${what}这一块，平平稳稳`,
    `好坏都不算强，照自己的计划走就好。`,
    '把手上的事做完，不用急着变。',
    `${what}上没有大起落`,
  );

export const direct = {
  tones: { smooth: '顺', mixed: '平', heavy: '累' } satisfies Record<Tone, string>,
  toneLong: { smooth: '比较顺', mixed: '有好有坏', heavy: '比较累' } satisfies Record<Tone, string>,
  /** By theme: peers, output, wealth, duty, support. */
  year: [
    {
      good: said(
        '有人帮你的一年',
        '朋友、同事和同行是你的助力，一起做比一个人扛更快。',
        '主动找人合作，别什么都自己来。',
        '身边有人肯帮你',
      ),
      bad: said(
        '人多，抢的也多',
        '竞争变多。熟人之间，最容易为钱伤感情。',
        '不借大钱，也不替人担保。',
        '有人来分你的钱和机会',
      ),
      flat: flat('人际'),
    },
    {
      good: said(
        '拿得出成绩的一年',
        '你的想法有人要，做出来就有人看见。',
        '把一件事做到完，拿出来给人看。',
        '你的本事有机会亮出来',
      ),
      bad: said(
        '心多，力气散',
        '想做的太多，做到一半就没力了。说话也比较容易得罪人。',
        '只留一件最重要的，其他先放下。',
        '力气容易分散',
      ),
      flat: flat('想法和表达'),
    },
    {
      good: said(
        '赚得到，也留得住',
        '付出有回报，钱进来以后留得住。',
        '该谈价就谈价，再存下一部分。',
        '钱财上有收获',
      ),
      bad: said(
        '钱来得快，去得也快',
        '机会和开销一起来。看起来很忙，真正留下的不多。',
        '先定好每个月存多少，再决定其他怎么花。',
        '开销也跟着变大',
      ),
      flat: flat('钱财'),
    },
    {
      good: said(
        '往上走的一年',
        '重要的事会交到你手上，做好了就有位置。',
        '主动争取，把职位和待遇一起谈。',
        '有位置等你坐',
      ),
      bad: said(
        '责任压下来的一年',
        '别人要的比给的多，做完一件又来一件。',
        '接事情前先问清楚：谁拍板，谁帮忙。',
        '别人对你的要求也变高',
      ),
      flat: flat('工作'),
    },
    {
      good: said(
        '有靠山的一年',
        '有人肯教、肯扶你。进修、考证、换跑道，都比较顺。',
        '去找那个愿意教你的人，别自己闷着做。',
        '有人肯教你、扶你',
      ),
      bad: said(
        '想得多，动得慢',
        '你会一直准备，却迟迟不出手，机会就过了。',
        '定一个日期，到了就做。',
        '容易想太多',
      ),
      flat: flat('学习'),
    },
  ] satisfies Record<Sign, Said>[],
  /** A year that pulls two ways says both in its title. */
  yearTitle: (lead: Side, main: string, other: Side, short: string) =>
    lead.sign !== other.sign && lead.sign !== 'flat' && other.sign !== 'flat'
      ? `${main.replace(/的一年$/, '')}，但${short}`
      : main,
  yearText: (lead: Side, main: string, other: Side | null, short: string) =>
    !other || other.theme === lead.theme || other.sign === 'flat'
      ? main
      : `${main}${other.sign === lead.sign ? '同时，' : '不过，'}${short}。`,
  seats: {
    clash: ['老家或长辈的事，会要你多费心。', '', '', '原本的长远计划，可能要改。'],
    combine: [
      '和长辈、老朋友会走得更近。',
      '工作上比较容易找到合作的人。',
      '',
      '孩子或长远计划的事，比较容易谈拢。',
    ],
  },
  turn: (month: string, title: string) =>
    `这一年${month}换十年大运，之后进入「${title}」。前后几个月变动比较多。`,

  areas: { work: '工作', money: '钱', love: '感情' },
  /** Verdict and explanation. */
  work: {
    smooth: ['适合动', '换工作、谈升职、谈加薪，这一年开口比较有人听。'],
    mixed: ['可以动，但要挑', '条件没有明显更好，就先留着。'],
    heavy: ['可以看，别急着跳', '不要只为了加薪就走，更不要裸辞。'],
    press: ['可以看，别急着跳', '事情和要求都变多，先守住位置。新工作的分工和支援真的比现在好，才值得换。'],
    rise: ['有机会升', '主动争取，比等人提拔好。'],
    move: ['会动，而且值得动', '工作或住的地方容易有变。提早准备，就能挑好的走。'],
    pushed: ['会动，但未必是你想动', '工作或住的地方容易有变。先存好几个月的开销，再看下一步。'],
  } satisfies Record<YearLuck['work'], [string, string]>,
  money: {
    smooth: ['收入稳', '可以谈价，也适合多存一点。'],
    mixed: ['有进有出', '打平就算不错，别算得太乐观。'],
    heavy: ['守住比冲重要', '不是赚大钱的一年，先把开销管好。'],
    gain: ['赚得到，也留得住', '付出的有回报，记得存下来。'],
    leak: ['进得多，出得更多', '大笔开销、合伙和担保，都先缓一缓。'],
    shared: ['容易被分走', '借钱、合伙最容易出问题。熟人之间也要写清楚。'],
  } satisfies Record<YearLuck['money'], [string, string]>,
  love: {
    strong: ['讯号很强', '单身的，容易认识认真的人。有伴侣的，容易谈到结婚或定下来。'],
    near: ['有机会靠近', '但要你主动。单身的多出门认识人，有伴侣的把以后谈清楚。'],
    clash: ['容易起冲突', '和最亲近的人，不是吵就是聚少离多。重要的话，别在气头上说。'],
    storm: ['会有大动静', '可能定下来，也可能大吵一场。把心里的话早点说清楚。'],
    quiet: ['比较平', '没有特别的讯号，照平常相处就好。'],
  } satisfies Record<YearLuck['love']['kind'], [string, string]>,
  loveBusy: '只是你会很忙，记得留时间给对方。',

  /** Short phrases for a ten-year period, then one sentence each. */
  decade: [
    {
      good: ['有人一起扛', '朋友、伙伴和同行，是你最大的助力。'],
      bad: ['竞争多', '身边的人会分走你的钱和机会，合作要先写清楚。'],
      flat: ['人来人往', '身边的人变多，好坏都有。'],
    },
    {
      good: ['做出成绩', '你的本事变成看得见的成绩。'],
      bad: ['力气分散', '想做的事太多，常常做到一半就累了。'],
      flat: ['慢慢表达自己', '有想法就试，不必急着见效。'],
    },
    {
      good: ['赚得到也存得住', '付出和收入对得上，存得下钱。'],
      bad: ['忙钱又留不住', '机会和开销一起来。钱经过你的手，却不容易留下。'],
      flat: ['钱有进有出', '收入平稳，没有大起大落。'],
    },
    {
      good: ['升上去', '有人把位置交给你，你也坐得住。'],
      bad: ['责任重', '别人要的比给的多，做完一件又来一件。'],
      flat: ['照规矩走', '工作平稳，没有太大压力。'],
    },
    {
      good: ['有人扶', '有人教、有人扶，你站得比以前稳。'],
      bad: ['想多动少', '日子安稳，却容易只准备、不出手。'],
      flat: ['慢慢累积', '适合一点一点学，不急着要结果。'],
    },
  ] satisfies Record<Sign, [string, string]>[],
  decadeBoth: (a: string, b: string, turns: boolean) => (turns ? `先${a}，后${b}` : `${a}，${b}`),
  decadeText: (a: string, b: string, how: 'same' | 'turn' | 'more') =>
    how === 'same' ? a : how === 'turn' ? `前几年：${a}后几年开始不同：${b}` : `${a}再加上，${b}`,
  backed: '责任变重，但开始有人扶你',
  decadeTip: {
    smooth: '这十年可以放胆一点，想做的事排进来。',
    mixed: '压力和机会都有。挑对的事接，不要全部都接。',
    heavy: '这十年先求稳：存钱、推掉不必要的事、少替人扛。',
  } satisfies Record<Tone, string>,

  why: {
    level: (level: string, help: string, burden: string) =>
      `你的盘${level}，${help}对你有帮助${burden ? `，${burden}会让你更吃力` : ''}。`,
    char: (name: string, element: string, what: string, sign: Sign) =>
      `「${name}」主要属${element}，代表${what}，对你${{ good: '有帮助', bad: '是负担', flat: '影响不大' }[sign]}。`,
    unsure: '你的强弱接近分界线，不同的师傅可能看法不同，所以把它当大方向就好。',
    love: '感情方面：',
    clash: (a: string, b: string, place: string) => `「${a}」冲你的「${b}」，这一柱代表${place}。`,
  },
  signs: {
    star: '这一年的天干是你的配偶星',
    starInside: '地支里有你的配偶星',
    join: '和你的夫妻宫相合',
    half: '和你的夫妻宫半合',
    arch: '和你的夫妻宫有一点牵连',
    phoenix: '是你的红鸾年，传统上主喜事',
    joy: '是你的天喜年，传统上主喜事',
    blossom: '是你的桃花年，人缘比较好',
  } satisfies Record<LoveSign, string>,

  ui: {
    tab: '重点',
    age: (n: number) => `${n}岁`,
    now: '你现在',
    next: (y: number) => `${y}年`,
    then: (when: string) => `下一个转折，${when}`,
    left: (m: number) => `这十年还剩${m}个月。`,
    ten: '往后十年，哪年顺，哪年累',
    tenSub: '点一年，看那年的工作、钱和感情。',
    run: (best: string, hard: string) =>
      [best && `最好的是${best}。`, hard && `要守的是${hard}。`].filter(Boolean).join(''),
    do: '你可以这样做',
    asks: '大家最常问的',
    past: '对一对过去，看准不准',
    pastSub: '这几年盘上比较明显。你回想一下，有没有？',
    pastFits: ['有', '没有', '不记得'],
    pastGood: '多数对得上。后面的年份，你可以多参考一点。',
    pastBad: '多数对不上。先检查出生时间对不对，后面的看看就好。',
    pastHalf: '有的对，有的不对。后面的年份，当大方向看就好。',
    greet: (name: string, when: string, title: string) =>
      `${name}，你好。你的盘已经算好了。先说${when}：${title}。你想先聊什么？`,
    lifeShow: '看一生的十年大运',
    lifeHide: '收起一生的十年大运',
  },
  past: {
    clash: '你和最亲近的人，有没有大吵、分开，或者聚少离多？',
    moved: '你有没有换工作、换部门，或者搬家？',
    join: '感情或家里，有没有一段关系变近、定下来，或者和好？',
    smooth: '这一年有没有人拉你一把，事情比前后几年顺？',
    heavy: '这一年是不是特别忙，却存不到钱，或者压力很大？',
  },
  span: {
    good: '比较顺的是',
    bad: '要小心的是',
    none: '往后没有特别突出的年份',
  },
  topicSay: {
    work: '顺的年份适合换工作、谈升职。要小心的年份，先守住位置。',
    money: '顺的年份适合谈价和存钱。要小心的年份，少做大笔开销，也别替人担保。',
  },
  compare: {
    title: (best: string, hard: string, same: boolean) =>
      same ? `这几年差不多，${best}稍微好一点` : `${best}最顺，${hard}最累`,
    line: (when: string, tag: string, title: string) => `${when}${tag}：${title}。`,
  },
  ask: {
    job: (y: number) => `${y}年适合换工作吗？`,
    love: '我什么时候会结婚？',
    boss: '打工好，还是自己创业？',
    better: (years: string) => `想换得更顺，可以等${years}。`,
    loveBest: (first: string, rest: string) => `最有机会的是${first}${rest ? `，其次是${rest}` : ''}。`,
    loveNone: '往后十年没有特别强的讯号，不代表不会结婚，只是盘上看不出哪一年。',
    loveNote: '八字只能看哪年比较容易成，不能保证一定结婚。',
    employed: '打工比较适合你。',
    own: '你适合自己做。',
    both: '两样都可以，看时机。',
    start: (years: string) => `真的想试，${years}比较合适，先从小的做起。`,
    startNone: '往后十年没有特别顺的创业年份，先当副业试。',
    calm: (years: string) => `${years}先不要投大钱。`,
  },
};
export type Direct = typeof direct;
