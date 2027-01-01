// Direct Chinese wording for verdicts, in the manner of a master who dares to say what is good and what is bad.
// The owner wants a bold, entertaining reading that answers what people came to ask. Two lines stay: nothing about
// illness or length of life, and nothing about what another person has secretly done.
// English and Malay follow after the owner approves this wording. Not reviewed by a practitioner.
import { own, things, signWord } from './own.zh';
import { situation } from './situation.zh';
import type { LoveSign, Sign, Tone } from './luck';
import type { Level } from './facts';
import { levels, strengthWhy } from './words.zh';

type Pick = Record<Sign, [string, string]>;
type Advice = Record<'good' | 'bad', [string, string]>;
type Love = readonly [title: string, single: string, pair: string, pairTitle?: string];

/** The five themes, for a year that completes a group of three branches. */
const themesPlain = ['朋友和同辈', '才华和点子', '钱', '压力和规矩', '学习和贵人'];
/** The ten gods by name, in the order that gives each pair its theme. */
const tenGods = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'];
const born = ['年份代表老家和长辈', '月份代表工作和家里', '那一天代表最亲近的人', '时辰代表以后的打算'];
/** The strength of a chart as something a reader can feel. */
const strengthPlain = (level: Level) =>
  level === 'follow'
    ? '你顺着大环境走，事情就顺。'
    : strengthWhy(
        level,
        { weak: '最怕再加担子', strong: '你扛得住，最怕没地方发挥', even: '好坏要看那一年来的是什么' }[level],
      );

// The general page can preview adult years before the reader turns 18.
const wording = (preview: boolean, free = false) => ({
  things,
  unclear: [
    '活动群里有人说改期，有人说照旧，出发前直接问主办人。',
    '集合地点传出两个版本，出门前让领队发个定位。',
    '报名截止日听到两种说法，打给负责收表的人核实。',
    '朋友报了两个出发时间，直接跟司机确认几点上车。',
  ],
  own: free
    ? {
        ...own,
        moneyFrom: [
          '一起分担的朋友',
          '朋友的消息',
          '自己动手省下的钱',
          '省钱的好办法',
          '额外的一笔钱',
          '每月固定进账',
          '解决了拖着的麻烦',
          '拿回垫付的钱',
          '新学的本事',
          '熟人提醒',
        ],
        moneyLeak: own.moneyLeak.map((line, i) => (i === 5 ? '每月固定的花费' : line)),
        go: [
          '找人一起分摊',
          '先试着自己动手做',
          '额外的钱先留一半',
          '代付前先说好还款日期',
          '用新学的办法省一笔',
        ],
      }
    : own,
  situation: preview ? { ...situation, workName: { ...situation.workName, 4: '读书和工作' } } : situation,
  tones: { smooth: '顺', mixed: '平', heavy: '累' } satisfies Record<Tone, string>,
  /**
   * What each of the ten gods brings, in a few words and in one sentence: peer, rob wealth, eating god,
   * hurting officer, indirect and direct wealth, killings, officer, indirect and direct resource.
   */
  gods: [
    {
      good: ['有人撑你', '身边的人肯替你分担，这段时间开口就有帮手。'],
      bad: ['好机会很多人抢', '你看中的，别人也看中。慢一步，就没有你的份。'],
      flat: ['自己争取', '没有人拉你，也没有人拖你。你不开口，机会就不会来。'],
    },
    {
      good: [
        '朋友带路',
        free
          ? '朋友带你认识一群有共同兴趣的人，想做的事找得到伴了。'
          : '有人拉你进新圈子，门路比以前多。钱怎么分，先写下来。',
      ],
      bad: [
        '熟人来借钱',
        preview
          ? '开口借钱的、拉你合伙的，都是熟人。答应了，吃亏的是你。'
          : '来借钱的都是熟人。答应了，吃亏的是你。',
      ],
      flat: ['应酬多', '见的人多了，花的也多。'],
    },
    {
      good: [
        free ? '拿手的本事受欢迎' : '靠手艺出名',
        preview
          ? '你最拿手的事刚好有人要，做好一单，下一单自己来。'
          : free
            ? '你做的东西大家都喜欢，还有人来问是怎么做的。'
            : '你最拿手的事刚好有人要，做得好，名声就传开了。',
      ],
      bad: [
        '事情越拖越久',
        free
          ? '没人提醒，想做的事一拖再拖，最后连准备好的东西也搁着了。'
          : '没有人催，该交的就越拖越后，好机会也跟着滑走。',
      ],
      flat: ['日子松', '不赶不急，也别指望突然翻身。'],
    },
    {
      good: [
        '点子有人喜欢',
        free
          ? '你提的办法正好帮大家省了一趟路，下回遇事还会来问你。'
          : '这时候提出来的点子，有人听，也有人肯付钱。',
      ],
      bad: ['碰上难伺候的人', '这段时间，对的话也有人听不进去，小事会变成大事。'],
      flat: ['点子多，成形的少', '新点子一个接一个来，先挑一个做出样子。'],
    },
    {
      good: [
        '财神上门',
        preview ? '额外的钱、生意门路，这段时间比平常多。' : '这段时间，额外进来的钱比平常多。',
      ],
      bad: ['漏财', '钱进得快，出得更快，月底一算没剩多少。'],
      flat: ['钱来钱去', '没有大赚，也没有大亏。'],
    },
    {
      good: ['钱越来越稳', '付出多少就收回多少，没有意外的大洞。'],
      bad: ['被开销绑住', '钱还没到手，就有账单等着，进来多少都先拿去还账。'],
      flat: ['收入平稳', '收入照旧，想突然多一笔也难。'],
    },
    {
      good: [
        '一战成名',
        free
          ? '那件一直没把握的事，这回你一口气做成了，大家都佩服。'
          : '别人不敢碰的事你接下来，做成了，地位就不同。',
      ],
      bad: [
        '被事情追着跑',
        free
          ? '这边才坐下来，那边又有人叫你帮忙，自己的事一路拖到晚上。'
          : '要做的一直加，期限一直缩，出了事第一个找你。',
      ],
      flat: ['要求变高', '忙一点，但还应付得来。'],
    },
    {
      good: [preview ? '地位往上升' : '说话更有分量', '别人肯把重要的事交给你，开口就有机会。'],
      bad: [
        '担子加重',
        free
          ? '别人把时间排好了才来问你，结果两头都得赶，累的是你。'
          : '事情算在你头上，规矩和期限却是别人定的。',
      ],
      flat: ['照规矩走', '规矩多一点，不出头也不出错。'],
    },
    {
      good: ['练出一技之长', '这时候去学，最容易学成。学成了，别人抢不走。'],
      bad: ['消息太乱', '每个人讲的都不一样。全部问完，机会已经给了别人。'],
      flat: ['安静的日子', '这段时间比较静，适合把拖着的事做完。'],
    },
    {
      good: ['贵人到', '有经验的人肯教你，也肯在背后替你说话。'],
      bad: ['事情要等别人点头', '决定在别人手上，一拖就是几个月，等得越久，剩下的越少。'],
      flat: ['慢慢累积', '看不到大变化，底子却在长。'],
    },
  ] satisfies Pick[],
  title: (a: string, b: string | null, but: boolean) => (b === null ? a : `${a}，${but ? '但' : ''}${b}`),
  peak: ['十年的主题又出现了', '这十年常碰到的事，今年又会遇上。'] as const,
  but: '不过，',

  money: [
    {
      good: [
        free ? '一起买更省' : '一起赚，赚更多',
        free ? '常用的东西一起买，先算每人要用多少。' : '合作的收入多一点，账要分开记。',
      ],
      bad: [
        free ? '分摊起来反而贵' : '同一块饼，更多人分',
        free ? '凑份子之前，问清楚每人要出多少。' : '答应之前，先讲好你拿几成。',
      ],
    },
    {
      good: [
        '朋友带来的财',
        preview
          ? '有人介绍生意或差事，先说好怎么分。'
          : free
            ? '朋友知道哪里买更划算，先问价再决定。'
            : '朋友带来赚钱的机会，先说好怎么分。',
      ],
      bad: ['借出去，就当没了', '熟人开口，只借你输得起的数目，也别替人担保。'],
    },
    {
      good: [
        free ? '自己做更省' : '手艺换钱',
        preview
          ? '你的技能可以收费，先从熟客开始。'
          : free
            ? '会修的东西自己修，省下一笔换新的钱。'
            : '拿手的本事能换钱，先算清成本。',
      ],
      bad: ['小钱花得多', '每个月先定一个上限，花完就停。'],
    },
    {
      good: [
        free ? '好办法能省钱' : '点子能变钱',
        free ? '换个做法试一次，比一比前后花了多少。' : '先收小钱试，有人肯付再做大。',
      ],
      bad: ['大件的开销赶在一起', '先买等不得的那一件，其他的排到下一年。'],
    },
    {
      good: ['有外快进来', '额外的收入，进来先存一半。'],
      bad: ['看得到，拿不到', '说好的钱，没进户口都不算数，别先花。'],
    },
    {
      good: ['这一年存得到钱', '钱一进来先转一笔去存，再花其他。'],
      bad: ['每个月都在还', '要供几年的东西，先算哪天没钱进来撑不撑得住。'],
    },
    {
      good: [
        free ? '麻烦解决了，钱也省了' : '敢接难的，才赚得多',
        free ? '把那笔一直多付的费用查清楚，能退的就去办。' : '接难的项目，价钱先谈好再动手。',
      ],
      bad: ['突然要用一笔钱', '现在就留应急钱，大约三个月的开销。'],
    },
    {
      good: [
        free ? '该拿的钱拿得到' : '钱跟着位置来',
        preview
          ? '谈位置、谈合约的时候，把钱一起谈。'
          : free
            ? '替大家垫的钱，凭单据一笔笔收回来。'
            : '责任加重了，该拿多少，先讲清楚。',
      ],
      bad: ['税和账单，拖了就罚钱', '税、保险和各种费用早点交，别白白多付一笔。'],
    },
    {
      good: [
        free ? '学会了就少花钱' : '本事能加价',
        free ? '学会自己处理常碰到的小问题，少花几次请人帮忙的钱。' : '多一门别人不会的，开价就可以硬一点。',
      ],
      bad: ['学费和杂费变多', '报名之前，先问清楚一共要多少。'],
    },
    {
      good: ['省下来的，就是赚到', '该拿的福利和优惠，先用足。'],
      bad: ['别等别人的钱', '先把自己那份收入顾好。'],
    },
  ] satisfies Advice[],
  /** Money that pulls both ways, by god. */
  mixedMoney: [
    ['轮流请客容易超支', '和别人一起的账，每个月对一次。'],
    ['钱花在人情上', '请客、礼金先留一笔，花完就停。'],
    ['做多少，拿多少', '这种钱时多时少，固定的开销别靠它。'],
    ['进得快，出得也快', '每赚一笔，先转一部分去存。'],
    ['左手进，右手出', '先定存款数目，再看能花多少。'],
    ['够用，但存不多', '日常开销靠固定收入，多出来的另外存。'],
    ['辛苦钱', '拿时间换来的钱，先算清楚值不值得。'],
    ['收入稳，加得慢', '收入还没加上去之前，先别加新的固定支出。'],
    ['适合清旧账', '有借钱的，先还利息最高的那一笔。'],
    ['不多不少', '不急着投资，先把应急钱存够。'],
  ] satisfies [string, string][],
  /** One year of love: the title, for a single reader, for a couple, and a title of its own for a couple. */
  love: {
    both: [
      '遇得到，也定得下来',
      '这一年遇到的人，有机会走到最后。',
      '还没结婚的，该谈婚事就谈；结了婚的，两个人一直没谈拢的事，这一年谈得拢。',
      '大事可以定下来',
    ],
    settle: ['越走越近', '先看身边已经认识的人。', '以后住哪里、钱怎么管，这一年谈得拢。'],
    meet: [
      '桃花很旺',
      '别躲在家里，这一年容易遇到人。',
      '约好一起出门，就别让别的饭局挤掉。',
      '人缘旺，界线要清楚',
    ],
    clash: [
      '别开始新恋情',
      '这一年认识的人，先别急着认真。',
      '一件小事也能吵成大事，别在气头上说分手。',
      '最容易闹分手',
    ],
    strain: [
      '容易心动却难定下来',
      '遇到的人忽冷忽热，看半年再决定。',
      '大事先别急着办，磨合好再说。',
      '又爱又吵',
    ],
  } satisfies Record<string, Love>,
  bothLove: (single: string, pair: string) => `单身：${single}；有伴：${pair}`,
  /** The same kind of year read by its own sign, so two such years do not sound alike. */
  loveBy: {
    /** A combination with the partner branch, while the year clashes with another pillar. */
    showdown: [
      '谈得拢就定，谈不拢就散',
      '别再吊着人，也别让人吊着你。',
      '住哪里、钱怎么管、家里谁说了算，都会摆上桌，这一年一次讲清楚。',
      '该谈的一次谈清楚',
    ],
    join: [
      '最适合定下来',
      '这一年认定的人，是想跟你长久的那种。',
      '拖着没办的大事，这一年办。',
      '两个人最合',
    ],
    trio: [
      '身边的人都在撮合',
      '靠朋友介绍最快。',
      '家人朋友会推你们一把，两家人适合坐下来谈。',
      '两家人都帮忙',
    ],
    star: [
      '有人让你心动',
      '喜欢就开口，猜来猜去只会错过。',
      '有心事就跟另一半讲清楚，别让对方猜。',
      '有些心事要说开',
    ],
    phoenix: [
      '喝喜酒会认识人',
      '亲友的喜酒多去几次，会有人介绍对象给你。',
      '家里容易有喜事，两个人一起出面。',
      '家里有喜事',
    ],
    joy: [
      '有人跟你聊得来',
      '聊得来就当场约下一次，散场就没了。',
      '适合一起办件开心的事。',
      '喜事多，两个人一起出席',
    ],
    blossom: [
      '人缘好，暧昧也多',
      '会有人对你示好，热度不长。先聊得开心，别急着认真。',
      '两个人说笑也要有分寸。',
      '两人相处要有分寸',
    ],
    starInside: [
      '有人偷偷喜欢你',
      '对方不会明讲。肯再约你第二次的那个人，就是了。',
      '问一句「你最近在想什么」，别等人自己开口。',
      '有话没讲出来',
    ],
  } satisfies Partial<Record<LoveSign | 'showdown', Love>>,
  /** A year without signs of love, by the god of its stem. Ten years in a row have ten different ones. */
  followQuiet: [
    '日子安稳，没有新面孔',
    '你常去的地方，碰到的总是那几个人。',
    '一起吃顿好的，比讲大道理有用。',
    '日子安稳，少了新鲜',
  ] as const,
  quietLove: [
    [
      '朋友比恋人多',
      '身边都是兄弟姐妹，没有心动的。',
      '朋友的约会太多，留一个晚上给另一半。',
      '朋友多，两个人的时间少',
    ],
    [
      '饭局多，心动少',
      '应酬认识的人，热闹完就散。',
      '先说好请客花多少，别为这个吵。',
      '饭局很多，在家吃饭少',
    ],
    [
      '日子安稳，没有新面孔',
      '来来去去都是那几个人，要靠朋友介绍。',
      '一起吃顿好的，比讲大道理有用。',
      '日子安稳，少了新鲜',
    ],
    ['聊得多，没来电', '见了面容易抬杠，第二次就没人约。', '想纠正对方的时候，先听对方讲完。', '话多的一年'],
    ['心思都在钱上', '这一年忙着找钱，没空谈情。', '钱花去哪里讲清楚，别让对方猜。'],
    ['平平淡淡过日子', '没有人让你冲昏头。', '柴米油盐就是这一年的主题。'],
    ['累到没力气谈情', '约好的见面，一改再改就没了。', '别把外面的气带回家撒。'],
    [
      '家里比你还急',
      '会有人催你、帮你安排，不喜欢就直说。',
      '两家人的意见会多起来，先问对方，再答应家里。',
      '家里意见多',
    ],
    [
      '有暧昧，没有下文',
      '讯息传来传去，没有人先约。先约的那个才有机会。',
      '有话当天讲，别留过夜。',
      '话少的一年',
    ],
    [
      '有人照顾，没有心动',
      '对你好的人像长辈，不像恋人。',
      '家里的事轮流做，别只靠一个人。',
      '安稳，少了点心动',
    ],
  ] satisfies Love[],
  areas: { money: '钱', love: '感情' },
  /** The stem of a year speaks for its first half and the branch for the second, a common convention. */
  /** The second half of a year, for each god: the same subject as `gods`, seen from its result. */
  later: [
    {
      good: '以前各做各的人，这时候肯跟你站同一边。',
      bad: free
        ? '名额不够分，看中的活动一转眼就报满了。'
        : '有人学你、跟你抢，还比你便宜。守住手上有的，比找新的要紧。',
    },
    { good: '饭局上认识的人，会真的带来机会。', bad: '帮人担的、垫的，这时候追不回来。' },
    {
      good: free ? '拿手的本事传开了，连不熟的人都来请教。' : '口碑传开，不用你开口，也有人替你介绍。',
      bad: '没有人催，手上的事越积越多，最后要赶着收尾。',
    },
    { good: '你的点子变成作品，名字开始有人记得。', bad: '一个小误会传开了，要花几个月来补。' },
    {
      good: '一笔你没算到的钱进来。见好就收，才算真的赚到。',
      bad: '钱进来的那天，就知道要出去。越想快点赚回来，漏得越多。',
    },
    {
      good: free ? '平常省下来的钱，已经够办一件想了很久的事。' : '辛苦有了价钱，该涨的、该收的都会到。',
      bad: '每个月一睁眼就是账单，想松口气都难。',
    },
    {
      good: '压力把你逼出来了，连看你不顺眼的人也得服气。',
      bad: free
        ? '答应帮忙的事挤在同一天，连吃顿饭都得赶。'
        : '别人收尾不了的事丢给你，做好是应该，做坏是你的错。',
    },
    { good: '你说的话，开始有人听，也有人照着做。', bad: '责任先落在你头上，好处还没有看到。' },
    {
      good: free
        ? '新学的本事正好派上用场，身边的人也跟着你学。'
        : '你钻研的那一门开始值钱，别人要来请教你。',
      bad: '传话的人多，好意也会传成坏意，要当面问清楚。',
    },
    {
      good: '关键时刻有人替你说一句话，比你做一年还有用。',
      bad: '该点头的人迟迟不点头，等到最后，机会给了别人。',
    },
  ],
  halfYear: (first: string, second: string) => `上半年：${first}下半年：${second}`,
  seats: {
    clash: ['老家或长辈那边会有事找你。', '', '', ''],
    combine: ['和长辈、老朋友会走得更近。', '', '', ''],
  },
  /** The year repeats the pair of the running period. */
  twice: {
    /** What to watch in such a year, by the leading god. */
    gods: [
      {
        good: ['同伴一起来撑你的一年', '想做的事，这一年找信得过的人一起开始。'],
        bad: ['对手全来抢的一年', '想要的机会，早一点开口，别等别人先拿走。'],
      },
      {
        good: ['朋友接连带路的一年', '有人邀你加入，就去看看，条件写清楚再答应。'],
        bad: [
          '熟人轮流来借钱的一年',
          preview ? '借钱、合伙和担保，这一年都不要碰。' : '借钱和担保，这一年都不要碰。',
        ],
      },
      {
        good: ['手艺大受欢迎的一年', '把最拿手的那一样，做到有人愿意介绍你。'],
        bad: ['事情特别拖的一年', '手上的事先减到三件，做完再接新的。'],
      },
      {
        good: ['大出风头的一年', '存了很久的想法，这一年拿出来给人看。'],
        bad: ['冲突特别多的一年', '生气时先不回讯息，重要的决定放一个星期。'],
      },
      {
        good: ['财运特别旺的一年', '挑一两个最有把握的做，不要每个都抓。'],
        bad: ['又一次漏财的一年', '这十年钱本来就难留。不急的大开销和借钱给人，都往后放。'],
      },
      {
        good: ['收入特别稳的一年', '定一个存款数目，每个月钱一进来就先存。'],
        bad: [
          '开销特别重的一年',
          free ? '列出每个月少不了的花费，看哪一样可以减。' : '房贷、车贷和家用，先列出来看哪一样可以减。',
        ],
      },
      {
        good: ['硬仗打出名堂的一年', '挑一件难的做成，胜过做十件小事。'],
        bad: [
          '压力特别大的一年',
          free ? '先顾最急的一件，剩下的请人分担。' : '最急的事一次只接一件，其他的先谈期限。',
        ],
      },
      {
        good: [
          preview ? '地位往上冲的一年' : '说话特别有分量的一年',
          free ? '大家都愿意听你的，先说说怎么安排最方便。' : '想要的位置，这一年主动说出来。',
        ],
        bad: [
          free ? '容易替人受累的一年' : '特别容易背锅的一年',
          '不属于你的事，先问清楚是谁的，再决定接不接。',
        ],
      },
      {
        good: ['学什么成什么的一年', '选一门专长，这一年把它学完。'],
        bad: [
          '消息特别乱的一年',
          free ? '找个清楚来龙去脉的人，当面问一次。' : '重要的决定先定期限，到了就选一个。',
        ],
      },
      {
        good: ['贵人扎堆的一年', '有事就开口请教，不要自己闷着做。'],
        bad: ['等消息等得特别久的一年', '每个月自己定一件事，自己做完。'],
      },
    ] satisfies Advice[],
    why: '这十年的好坏，这一年又来一次，所以特别明显。',
  },
  /** A period changes inside the year. `halves` holds the verdicts before and after, when they differ. */
  turn: (month: string, halves: [string, string] | null, next: string | null) =>
    `这一年会换运：${halves ? `${month}以前「${halves[0]}」，以后到年底「${halves[1]}」。` : ''}${month}左右，你会走进下一个十年。${next === null ? '新的十年，和这一年是同一个主题。' : `新的十年，主题是「${next}」。`}`,
  /** The same beside the card of the next period, which names its own subject. */
  turnBrief: (month: string, halves: [string, string] | null) =>
    `这一年会换运：${halves ? `${month}以前「${halves[0]}」，以后到年底「${halves[1]}」` : `${month}左右走进下一个十年`}。`,
  /** One lasting piece of advice for a ten-year period, by its deciding god. */
  decadeTip: [
    free ? '找一两个能常常见面的伴。' : '找两三个可以长期合作的人。',
    '钱的事一律写下来，再熟也一样。',
    free ? '选一样拿手的，多做几次给身边的人看。' : '把一门手艺练到有人指名找你。',
    '多留下作品，让成果替你说话。',
    '每有一笔额外收入，先存再花。',
    '早点把固定支出压低，手上才有余地。',
    free ? '每天留一点自己的时间，忙不过来就说不。' : '接之前先问期限和帮手，做不完的就别接。',
    free ? '先说好哪些事大家轮流做。' : '名分和条件都写下来，口头答应的不算。',
    free ? '学一样喜欢的本事，每周挑一天练习。' : '选一门专长，学到能收费为止。',
    '认准那一两个肯帮你的人，逢年过节别断了联络。',
  ],
  temper: [
    '你最讨厌别人插手你的事。帮忙可以，替你决定，你马上翻脸。',
    '你爱面子，抢着付钱，过后才心疼。',
    '你不爱争，气氛一紧张就讲笑话带过去。别人以为你没事，其实你只是懒得吵。',
    '你嘴快心直，看到不合理，当场就讲。你帮大家挑出漏洞，得罪的却是最大的那一个。',
    '你看到机会就心动，常常先答应了，再想怎么收场。',
    '你算得很清楚。别人占你一点便宜，你嘴上不说，心里记着。',
    '你性子急，嫌别人慢，最后什么都自己来，再累也不说。',
    '你怕被人说闲话。明明想做，也要先看别人的脸色。',
    '你心里有话不说，别人猜不到，你又怪别人不懂你。',
    '你太难拒绝别人。大家有事都找你，你有事却不知道找谁。',
  ],
  temperWhy: (stem: string, god: string) =>
    `你在外面的样子，看你出生的月份。你那个月代表的是「${themesPlain[tenGods.indexOf(god) >> 1]}」，所以这样说。⟦你的月干是「${stem}」，对你来说是${god}。⟧`,

  /** The shape of the ten-year periods between 16 and 75. */
  life: {
    head: '你这一生的走势',
    title: {
      early: '好运来得早',
      middle: '中年发力',
      late: '大器晚成',
      peak: '好戏在后头',
      level: '一路平稳',
      easy: '一路顺风',
      hard: '一路硬仗',
    },
    text: {
      early: '那时候打下的底子，后面一直用得到。',
      middle: '年轻时练的本事，到那时候最值钱。',
      late: '前面的辛苦不会白费，都是在打底。',
      peak: '前面都在打底。到了最旺的那十年，挑顺的年份放手去做，之后见好就收。',
      level: '没有大起，也没有大落。别人羡慕的安稳，你本来就有。',
      easy: '每个十年都在帮你。别人要拼命才有的，你走着走着就到手了。',
      hard: '你这辈子没有一步是白送的。每样东西都要自己打下来，所以打下来的，谁也拿不走。',
    },
    youngTitle: '年轻时更顺',
    youngText: '趁现在练好一门本事，给往后多留条路。',
    /** The title of a late peak that has already begun. */
    peakNow: '好戏正在上演',
    peakPast: '最好的十年来得晚',
    /** That period is over, so there is nothing left to wait for. */
    peakPastText: '前面打下的底子，现在慢慢用，不用再拼。',
    best: (span: string, smooth: boolean, when: 'past' | 'now' | 'fading' | 'next' | 'neutral') =>
      `${smooth ? '最旺的十年，' : '比较好走的十年，'}是${span}${{ past: '，已经走过了', now: '，就是现在', fading: '，就是现在，不过最顺的那几年已经过了', next: '', neutral: '' }[when]}。`,
    /** The lowest period of a life without a heavy one is only weaker, as its own verdict says. */
    weaker: (span: string) => `比较没那么顺的十年，是${span}。`,
    hardest: (span: string, when: 'past' | 'now' | 'next') =>
      `最难熬的，是${span}，${{ past: '你已经熬过来了', now: '就是现在', next: '先存好本钱' }[when]}。`,
    soon: (year: string) => `不用等那么久，${year}就会先顺一次。`,
    why: (best: string, hardest: string, heavy: boolean, age: number | null) =>
      `把你从少年到晚年的每个十年都比过一遍，${age === null ? '没有哪一段差很多' : `${age}岁开始的那十年，最帮得到你`}，所以这样说。` +
      (heavy
        ? `⟦「${best}」大运最有帮助，「${hardest}」大运最吃力。⟧`
        : `⟦「${best}」大运最有帮助，「${hardest}」大运比较没那么顺。⟧`),
  },

  /** Marks ⟦…⟧ hold expert terms. compose.ts moves them behind the plain words. */
  why: {
    level: (level: Level, side: number, firm: boolean, help: string, burden: string) =>
      `${strengthPlain(level)}⟦帮你的五行占${side}%，再看日支、时支有没有根，整体${levels[level]}。${level === 'follow' ? '这一项按一半算。' : firm ? '' : '有的师傅会归到另一边。'}${help}对你有帮助${burden ? `，${burden}会让你更吃力` : ''}。⟧`,
    /** The two things a year or a period brings, in everyday words. Expert terms follow in the marked part. */
    brings: (a: number, first: Sign, b: number, second: Sign) => {
      const name = (god: number, sign: Sign) => {
        if (preview && god === 6 && sign === 'bad') return '「工作压力」';
        if (preview && god === 7 && sign === 'good') return '「往上升的机会」';
        return `「${signWord(god, sign)}」`;
      };
      const [x, y] = [name(a, first), name(b, second)];
      const does = { good: '对你有帮助', bad: '会拖累你', flat: '没帮你，也没拖累你' };
      const open = '照八字看，这段时间你碰到的是';
      if (x === y) return `${open}${x}，${does[first === 'flat' ? second : first]}。`;
      if (first === second)
        return `${open}${x}和${y}，${first === 'flat' ? does.flat : first === 'good' ? '两样都对你有帮助' : '两样都会拖累你'}。`;
      // What does nothing explains nothing.
      if (first === 'flat') return `${open}${y}，${does[second]}。`;
      if (second === 'flat') return `${open}${x}，${does[first]}。`;
      return `${open}${x}，${does[first]}；还有${y}，${does[second]}。`;
    },
    /** For a question about work alone. */
    work: (god: number, sign: Sign, area: string) =>
      `看${area}，这一年你碰到的是「${signWord(god, sign)}」，${{ good: '对你有帮助，所以可以主动一点', bad: '会拖累你，所以先别急', flat: '没帮你，也没拖累你，所以要看条件' }[sign]}。`,
    char: (name: string, element: string, god: string, sign: Sign) =>
      `⟦「${name}」属${element}，对你来说是${god}，${{ good: '是助力', bad: '是负担', flat: '影响不大' }[sign]}。⟧`,
    inside: (branch: string, name: string) => `⟦「${branch}」里主要起作用的是「${name}」。⟧`,
    against: (branch: string, name: string, god: string) =>
      `⟦「${branch}」里还藏着「${name}」，对你是${god}，两边抵消，所以影响不大。⟧`,
    also: (branch: string, name: string, god: string, area: string) =>
      `⟦看${area}，还要算「${branch}」里藏着的「${name}」，对你是${god}。⟧`,
    period: (word: string) => `⟦那时你走「${word}」大运，也算了进来。⟧`,
    periods: (month: string, before: string, after: string) =>
      `⟦${month}以前走「${before}」大运，之后走「${after}」大运，两段按月份算。⟧`,
    trine: (element: string, t: number) =>
      `⟦「${themesPlain[t]!}」的影响特别大，加上你原本的盘或大运里的字，刚好凑成三合${element}局。⟧`,
    unsure: '⟦你的强弱很接近界线，这一项只算一半的力。⟧',
    unknownHour: '⟦时辰不详，时支有没有根还不知道，这一项按一半算。⟧',
    love: (signs: string) => `感情方面，这一年${signs}。`,
    /** Which day a year is held against, before a list of years about love. */
    loveDay: '感情看每一年跟你出生的那一天合不合，那一天代表你的另一半。',
    loveNone: '这十年里，没有哪一年特别合，也没有特别不合。',
    /** What a question about one past year stands on. */
    asked: { smooth: '顺的年份，常有人帮一把，所以这样问。', heavy: '难的年份，钱也难存，所以这样问。' },
    /** Why a year is one of quarrels. Good signs of the same year would deny the verdict. */
    loveClash: '跟你出生的那一天合不来',
    strained: (signs: string) => `${signs}，可是你那十年的运，跟那一天合不来`,
    clash: (a: string, b: string, place: string, seat: number) =>
      `你出生的${born[seat]!}，这一年跟它合不来，所以${seat === 2 ? '你们容易有摩擦' : place + '会有变动'}。⟦「${a}」冲你的「${b}」。⟧`,
    combine: (a: string, b: string, place: string, seat: number) =>
      `你出生的${born[seat]!}，这一年跟它合得来，所以${seat === 2 ? '你们' : place}谈得拢。⟦「${a}」合你的「${b}」。⟧`,
  },
  signs: {
    bond: '代表另一半的正好出现，又跟你特别合',
    star: '代表另一半的正好出现',
    starInside: '代表另一半的出现了一点',
    phoenix: '是传统说的喜事年⟦红鸾。⟧',
    joy: '是传统说的喜事年⟦天喜。⟧',
    blossom: '是传统说的桃花年',
    join: '跟你出生的那一天合得来',
    trio: '跟你出生的那一天合得来',
    half: '跟你出生的那一天有点合',
  } satisfies Record<LoveSign, string>,

  ui: {
    now: (age: number) => `你现在${age}岁，这个十年`,
    until: (when: string, months: number) => `现在这十年，走到${when}，还剩约${months}个月。`,
    /** Both ends, so that nobody reads the verdict of ten years as the verdict of the year they start in. */
    then: (from: string, to: string) => `下一个十年，${from}到${to}`,
    year: (y: number) => `${y}年（从2月4日前后算起）`,
    range: (from: number, to: number) => `${from}到${to}年`,
    ten: (n: number) => (n === 10 ? '往后十年' : `往后${n}年`),
    /** The second view is work, under the name that fits the reader. */
    tenViews: ['整体', '', '钱', '感情'],
    tenTags: {
      all: { good: '顺', flat: '平', bad: '累' },
      work: { good: '好', flat: '平', bad: '难' },
      money: { good: '旺', flat: '平', bad: '漏' },
      love: { good: '旺', flat: '平', bad: '忌' },
    } satisfies Record<string, Record<Sign, string>>,
    fullYear: '看这一年全部',
    yearOpen: '已在下面打开，去看',
    other: '另外',
    run: {
      all: ['顺的是', '累的是', '每年都平平，没有大起大落。'],
      work: ['适合往前冲的是', '别乱动的是', '每年都平平，看实际条件决定。'],
      money: ['钱顺的是', '容易漏财的是', '每年都平平，照预算过就好。'],
      love: ['桃花旺或能定下来的是', '别开始新恋情的是', '没有特别明显的年份。'],
    } satisfies Record<string, [string, string, string]>,
    /** For a reader with a partner. */
    runPair: ['两个人最合的是', '容易闹分手的是', '没有特别明显的年份。'],
    tenPair: { good: '合', flat: '平', bad: '吵' } satisfies Record<Sign, string>,
    loveApart: '这里看的是整年，感情要另外看。',
    someLove: (years: string) => `有小桃花的是${years}。`,
    /** The badge of such a year in the list. */
    mixedTag: '磨',
    mixedLove: (years: string, couple: boolean) =>
      `${couple ? '又爱又吵' : '容易心动却难定下来'}的是${years}。`,
    /** Without any marked year, the relatively best and hardest still have names. */
    slight: (best: string, hard: string) => `硬要挑，${best}好一点，${hard}差一点。`,
    situation: '我现在：',
    empty: '还没选',
    choose: '选一下',
    edit: '改',
    collapse: '收起',
    topics: '想先知道什么',
    helpers: '贵人',
    periods: '运势走到哪里',
    asks: '还想知道的',
    past: '对一对过去，看准不准',
    pastSub: '每年只问一件事。没有就选没有。',
    pastFits: ['有', '没有', '不记得'],
    pastGood: '多数对得上。后面的年份，你可以多参考一点。',
    pastBad: '多数对不上。先检查出生时间对不对，后面的看看就好。',
    pastHalf: '有的对，有的不对。先查清楚出生时间，再看后面的年份。',
    hint: '例如，我明年哪件事最顺？',
    greet: (name: string, when: string, title: string) =>
      `${name}，你好。你的盘已经算好了。先说${when}：${title}。你想先聊什么？`,
    lifeShow: '看一生每个十年',
    lifeHide: '收起一生每个十年',
    temper: '你在外面的脾气',
  },
  past: {
    clash: '你和最亲近的人，有没有整个月没好好说过话？',
    moved: '你有没有换工作？',
    join: '有没有和一个人确定关系？',
    joinPair: '你们的感情有没有更进一步？',
    smooth: '有没有一个人，在关键时刻拉了你一把？',
    heavy: '这一年存下来的钱，是不是比前一年少？',
  },
  topicSay: {
    work: '好的年份主动开口，难的年份先把条件问清楚。',
    money: '钱进来先存一笔，大笔开销先等三天，别替人担保。',
  },
  compare: {
    /** "Best" and "hardest" only when the years really are good and hard, not just better or worse than the rest. */
    title: (best: string, hard: string, good: boolean, bad: boolean) =>
      `${best}${good ? '最顺' : '好走一点'}，${hard}${bad ? '最累' : '普通'}`,
    even: (years: string) => `${years}差不多，没有哪一年特别突出`,
    line: (when: string, tag: string, title: string) => `${when}（${tag}）：${title}。`,
  },
  ask: {
    trade: '我适合做哪一行？',
    friends: '跟朋友怎样相处？',
    young: {
      core: '性格怎样？',
      study: '怎样学得好？',
      talent: '长处在哪里？',
      raise: '怎样引导？',
      home: '在家怎样相处？',
      trade: '长大后适合做什么？',
    },
    rich: '我会不会发财？',
    /** By the strength of the chart and the weight of wealth in it. */
    richTitle: {
      follow: '哪里生意好，你跟过去就有钱赚',
      big: '论本事，大钱也接得住',
      seek: '接得住大钱，可惜门路不多',
      /** The same chart in a period that brings money. */
      seekNow: '眼下能试的赚钱门路比平常多',
      flow: '论本事，赚得到大钱，守不住',
      small: '稳稳赚可以，别赌大的',
      skill: '平时难有外快，靠本事吃饭',
      enough: '平常够用，别指望一夜暴富',
    },
    richWhy: (element: string, share: number, level: Level) =>
      level === 'follow'
        ? `钱对你有利。你看准了门路，跟上去就容易赚到。⟦属${element}的字代表钱，占${share}%。整体顺势。⟧`
        : `你出生的年、月、日、时里，代表钱的${share < 10 ? '很少' : share < 25 ? '不算多' : '很多'}。${strengthWhy(
            level,
            {
              weak: share < 25 ? '要量力而为' : '钱来得多，也留不住',
              strong: share < 15 ? '接得住，只是要自己去找' : '大钱也接得住',
              even: '够用就好',
            }[level],
          ).replace(
            '按你出生的年、月、日、时来算，',
            '',
          )}⟦属${element}的字代表钱，占${share}%。整体${levels[level]}。⟧`,
    richFlow: '⟦传统叫「富屋贫人」。⟧',
    love: '我的桃花和婚事在哪一年？',
    /** For a reader with a partner. */
    lovePair: '我们的感情，哪几年好，哪几年难？',
    pairGood: (years: string) => `最合、适合办大事的先看${years}`,
    pairHard: (years: string) => `最容易吵的先看${years}`,
    pairMixed: (years: string) => `又爱又吵的是${years}`,
    pairNone: '往后没有哪一年特别突出，合不合看平时。',
    pairNote: [
      '合拍的时候，把两人往后住哪里这件事谈清楚。',
      '趁两人好商量，各列一张清单，把共同开支分好。',
      '大事谈得拢时，一起把接下来一年的安排写进日历。',
      '两个人意见接近时，约个时间把悬着的大事定下来。',
    ],
    hardNote: [
      '闹别扭时别急着谈分手，等气消了再说。',
      '意见不合就先停一下，隔天再商量要紧的事。',
      '最难谈的事留到两人都平静时再决定。',
      '争执时先听完对方的话，别在气头上做决定。',
    ],
    pairNoneNote: '没有人在背后推一把。大事要自己定日子，不然会一年拖一年。',
    bothNote: [
      '认识和定下来的机会在同一年，也要先看彼此能不能好好商量事情。',
      '哪怕很快就谈到将来，也给彼此一点时间看日常习惯合不合。',
      '两人很快就有默契，也等一起处理过分歧再谈长久的事。',
      '刚认识就想安定下来，先问问对方对共同生活有什么期待。',
    ],
    settleNote: [
      '彼此都有意长久来往，再聊以后住哪里。',
      '想安定下来，先看看两个人的作息能不能配合。',
      '两个人都愿意走下去，再商量怎么分担日常开销。',
      '彼此认定了对方，再一起安排见家人的日子。',
      '想长久相处，可以先谈谈平时谁更方便照料家里。',
      '两个人都愿意定下来，先看看各自的长远计划能不能合在一起。',
      '说到一起生活，不妨先谈谈各自想保留多少独处的时间。',
      '关系稳定以后，一起商量节日怎么安排，才好兼顾两边亲友。',
    ],
    singleHard: (years: string) => `别开始新恋情的是${years}`,
    singleMixed: (years: string) => `容易心动却难定下来的是${years}`,
    strainAdvice: [
      '亲近时好说话，拌嘴时先别替两个人做决定。',
      '两个人都想做主，订票前先问对方哪天有空。',
      '一心急就容易翻旧账，这次只谈这一件事。',
      '彼此都在意，意见不合时先听完对方的打算。',
    ],
    singleWait: [
      '先当朋友相处，别急着许诺',
      '别因亲友催促就答应交往',
      '有分歧先听清彼此的顾虑',
      '刚认识先给自己留点时间',
    ],
    singleMixedNote: [
      '对方忽冷忽热，就看行动，别只听承诺。',
      '对方几次临时改约，先看会不会主动另约日子。',
      '见面时再投缘，也要看平时能不能好好联系。',
      '心动时别急着许诺，先看说好的事能不能做到。',
    ],
    loveNone: '往后没有特别旺的桃花年。',
    singleNote: {
      any: [
        '桃花年不妨参加老友的聚会，请朋友介绍新面孔。',
        '有空参加一场自己喜欢的活动，从共同兴趣聊起。',
        '想认识人，可以跟朋友去一趟郊游，路上慢慢谈。',
        '朋友组局时去坐坐，聊得投缘再约下一回。',
      ],
      0: [
        '下班后留个晚上参加朋友的聚会，别把休息日全排给工作。',
        '朋友想牵线，挑个不用赶着上班的早晨见面喝茶。',
        '周末留半天给朋友，去认识些工作圈子以外的人。',
        '请朋友约几个有共同爱好的人，休息日一起出去走走。',
      ],
      1: [
        '生意忙也留点空，托熟朋友介绍一个能聊得来的人。',
        '挑个不用赶着交货的晚上，去参加朋友的饭局。',
        '找个生意清闲的下午，约朋友带新面孔来喝茶。',
        '忙完手里的订单，给自己留个周末参加同好活动。',
      ],
      2: [
        '托朋友约个离家近的聚会，时间短也能认识新朋友。',
        '家里的事安排妥了，约朋友一起参加社区活动。',
        '找个固定能腾出空的下午，去附近的兴趣小组坐坐。',
        '请家人分担一点家务，空出时间认识新朋友。',
      ],
      3: [
        '找机会参加同好聚会，聊点求职以外的事。',
        '面谈之间留点空，跟朋友去认识志趣相投的人。',
        '忙着找差事也别推掉所有邀约，挑个轻松的饭局去坐坐。',
        '求职之余，找朋友一起参加周末的户外活动。',
      ],
      4: [
        '课外活动里常碰面的人，找个共同兴趣聊下去。',
        '参加读书会时，跟选了同一本书的人聊聊。',
        '跟同学一起筹办活动，留意合作起来特别默契的人。',
        '约同学一起参加校外活动，听听新朋友平时有什么爱好。',
      ],
      5: [
        '让熟人牵线，一起去兴趣班。散步买菜也聊得来，才知道能不能长久作伴。',
        '约老朋友带几个新朋友一起喝早茶，投缘再单独约。',
        '想认识生活步调相近的人，可以参加附近的晨练小组。',
        '参加街坊组织的短途旅行，一路聊聊各自的兴趣。',
      ],
    },
    followMeet: ['你去做自己喜欢的事，最容易遇到聊得来的人。'],
    followNone: '你换个圈子，才容易认识新的人。',
    loveNoneNote: '不是没有姻缘，是不会突然掉下来。',
    loveIntroductions: '要靠朋友介绍，靠自己主动。',
    mate: '我的另一半是怎样的人？',
    /** For a build with the personal reading. */
    matchShort: (title: string) => {
      const short = title.replace(/^.{1,10}，是/, '');
      return short === title ? title.split('，')[0]! : short;
    },
    match: '我跟怎样的人合得来？',
    /** By the main hidden stem of the day branch. */
    mates: [
      '像朋友，有主见，谁也不服谁',
      '性子强，出手大方，什么都想作主',
      '好相处，会吃会玩，有点懒',
      '聪明，嘴巴厉害，你说不过',
      '会交际，会花钱，坐不住',
      '踏实顾家，算得很精',
      '强势，有脾气，会管你',
      '正派，讲规矩，也爱讲道理',
      '有想法，不说心事，让你猜',
      '会照顾人，也爱念你',
    ],
    mateHow: {
      clash: '你们谁也不让谁，大吵小吵不会少。晚一点定下来，比太早结婚稳。',
      harm: '坏就坏在有话不说。你们不怕吵架，怕冷战。',
      combine: '一旦认定，就很难分开。但别为了对方，把自己弄丢。',
      none: '没有天生犯冲，也没有天生一对。会不会散，看平常有没有把对方放在心上。',
    },
    mateNote: '刚认识时，留意对方怎样对待意见不同的人。',
    mateWhy: (branch: string, main: string, god: string, link: string) =>
      `你的另一半，看你出生的那一天。你那天代表的是「${themesPlain[tenGods.indexOf(god) >> 1]}」，所以说是这样的人。⟦你的日支（夫妻宫）是「${branch}」，以「${main}」为主，对你是${god}。「${branch}」和${link}。⟧`,
    bossWhy: (style: import('./reading').WorkStyle, steady: number, free: number) =>
      `你出生的年、月、日、时里，代表按规矩做事的占${steady}%，代表自己想办法的占${free}%。` +
      {
        steady: '按规矩的比较多，所以分工讲清楚的事，你做起来更顺。',
        free: '自己想办法的比较多，所以能自己作主的事，你做起来更顺。',
        both: '两边差不多，所以两种都行。',
      }[style],
    partner: (years: string) => `想找人合伙，${years}比较有人肯帮。`,
    people: '谁是贵人，谁是小人？',
    helperOnly: '谁是你的贵人？',
    helper: [
      '真正会拉你一把的，是肯和你一起干活的同伴，不是只会出主意的人。',
      '真正会拉你一把的，是欣赏你想法、还肯用你想法的人。',
      '真正会拉你一把的，是懂得算账、管得住钱的人。',
      '真正会拉你一把的，是有位置、讲话有分量的人。',
      '真正会拉你一把的，是经验比你多、肯教你的人。',
    ],
    peopleTitle: (animals: string) => `贵人属${animals}`,
    /** Whom to watch, by the theme that burdens the chart most. */
    watch: [
      '要防的是熟人：借钱的、找你担保的、嘴上叫你兄弟姐妹的。',
      '要防的是听不得真话的人：当面说好，背后翻脸。',
      '要防的是跟你谈钱的人：叫你投资、叫你出钱、说稳赚的。',
      '要防的是画大饼的人：事情给你，功劳给别人。',
      '要防的是样样替你作主的人：决定是他下的，后果是你扛的。',
    ],
    /** What drags a chart down, named as a burden: "贵人" beside "拖累" would contradict the answer. */
    burden: ['跟你争的人', '停不下来的点子', '钱', '压力和规矩', '太多人替你拿主意'],
    peopleWhy: (me: string, branches: string, theme: string | null) =>
      `贵人的生肖，是按你出生的那一天，从传统的贵人表查出来的。${theme ? `最拖累你的是「${theme}」，所以提醒你防这样的人。` : ''}⟦日主「${me}」的天乙贵人在「${branches}」。⟧`,
  },
});
export const direct = wording(false);
export const outsideWork = wording(false, true);
export const preview = wording(true);
export type Direct = typeof direct;
