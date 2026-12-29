// Direct Chinese wording for verdicts, in the manner of a master who dares to say what is good and what is bad.
// The owner wants a bold, entertaining reading that answers what people came to ask. Two lines stay: nothing about
// illness or length of life, and nothing about what another person has secretly done.
// English and Malay follow after the owner approves this wording. Not reviewed by a practitioner.
import type { AreaId, LoveSign, Sign, Tone, YearLuck } from './luck';

type Pick = Record<Sign, [string, string]>;
type Advice = Record<'good' | 'bad', [string, string]>;

/** What each of the ten gods means in daily life, in the order of `gods`: when it helps, and when it burdens. */
const things = [
  ['肯帮忙的同辈', '跟你抢机会的人'],
  ['朋友的门路', '还不完的人情'],
  ['拿手的手艺', '懒散'],
  ['好点子', '管不住的嘴'],
  ['外快', '留不住的钱'],
  ['稳定的收入', '固定开销'],
  ['大挑战', '工作压力'],
  ['升职机会', '管你的人和规矩'],
  ['专长', '胡思乱想'],
  ['贵人', '太依赖别人'],
] as const;
/** The five themes, for a year that completes a group of three branches. */
const themesPlain = ['朋友和同辈', '才华和点子', '钱', '压力和规矩', '学习和贵人'];
/** The strength of a chart as something a reader can feel. */
const strengthPlain = (level: string) =>
  ({
    偏弱: '你的八字里，拖累你的比帮你的多，所以最怕再加担子。',
    偏强: '你的八字里，帮你的比拖累你的多，所以扛得住，最怕没地方发挥。',
  })[level] ?? '你的八字里，帮你的和拖累你的差不多，所以好坏要看那一年来的是什么。';

export const direct = {
  tones: { smooth: '顺', mixed: '平', heavy: '累' } satisfies Record<Tone, string>,
  /**
   * What each of the ten gods brings, in a few words and in one sentence: peer, rob wealth, eating god,
   * hurting officer, indirect and direct wealth, killings, officer, indirect and direct resource.
   */
  gods: [
    {
      good: ['有人撑你', '同事和同辈肯替你分担，这段时间你不是一个人在扛。'],
      bad: ['好机会很多人抢', '你看中的，别人也看中。慢一步，就没有你的份。'],
      flat: ['自己争取', '没有人拉你，也没有人拖你。你不开口，机会就不会来。'],
    },
    {
      good: ['朋友带路', '有人拉你进新圈子，门路比以前多。钱怎么分，先写下来。'],
      bad: ['熟人坑钱', '开口借钱的、拉你合伙的，都是熟人。最后吃亏的多半是你。'],
      flat: ['应酬多', '见的人多了，花的也多。'],
    },
    {
      good: ['靠手艺出名', '你最拿手的事刚好有人要，做好一单，下一单自己来。'],
      bad: ['懒劲上来', '心一松，该交的拖到最后，好机会就这样滑走。'],
      flat: ['日子松', '不赶不急，也别指望突然翻身。'],
    },
    {
      good: ['点子有人买单', '别人想不到的，你先想到。这时候开口，有人听，也有人肯付钱。'],
      bad: ['祸从口出', '你讲的是对的，得罪的偏偏是管你的人。'],
      flat: ['想法多，做得少', '点子一堆，先挑一个做出样子。'],
    },
    {
      good: ['财神上门', '奖金、外快、生意门路一起来，你接得住。'],
      bad: ['漏财', '看起来很会赚，月底一算没剩多少。钱进得快，出得更快。'],
      flat: ['钱来钱去', '没有大赚，也没有大亏。'],
    },
    {
      good: ['存得住钱', '一分付出一分收入，户口里的数字看得到往上。'],
      bad: ['被开销绑住', '钱还没到手，就有账单等着，赚多少都像在替别人打工。'],
      flat: ['收入平稳', '收入照旧，想突然多一笔也难。'],
    },
    {
      good: ['一战成名', '别人不敢碰的事你接下来，做成了，地位就不同。'],
      bad: ['被工作追着跑', '目标一直加，期限一直缩，出了事第一个找你。'],
      flat: ['要求变高', '忙一点，但还应付得来。'],
    },
    {
      good: ['升官运', '上面的人看中你，职位和头衔开口就有机会。'],
      bad: ['有责无权', '事情算在你头上，决定却轮不到你做。'],
      flat: ['照规矩走', '规矩多一点，不出头也不出错。'],
    },
    {
      good: ['练出一技之长', '越冷门的东西你越学得进去，学成了，别人抢不走。'],
      bad: ['想太多', '你一直研究、一直怀疑。等你想好，机会早给了别人。'],
      flat: ['想静一静', '不太想应酬，比较想一个人做事。'],
    },
    {
      good: ['贵人到', '有长辈或上司肯教你，也肯在背后替你说话。'],
      bad: ['靠人靠惯了', '样样等人安排，别人早就走到你前面。'],
      flat: ['慢慢累积', '看不到大变化，底子却在长。'],
    },
  ] satisfies Pick[],
  title: (a: string, b: string | null, but: boolean) => (b === null ? a : `${a}，${but ? '但' : ''}${b}`),
  but: '不过，',

  work: [
    {
      good: ['拉人一起做，赢面大', '有合作的项目就加入，分工先讲好。'],
      bad: ['有人跟你抢位', '同一个位置很多人要。想升想换，先开口的人占便宜。'],
    },
    {
      good: ['好工作靠朋友介绍', '想换工作，问旧同事和朋友，比自己投履历快。'],
      bad: ['有人会抢你的功', '做了什么，用邮件或讯息留记录，别只靠口头。'],
    },
    {
      good: ['口碑带来工作', '主动要那件你最会做的事，做好它，下一件会自己来。'],
      bad: ['再拖就轮不到你', '手上拖最久的那件先交掉，再谈新的机会。'],
    },
    {
      good: ['轮到你出头', '先做一个样品给上司看，比口头说一百次有用。'],
      bad: ['小心得罪上司', '不同意就私下说。想辞职，先放一个星期再决定。'],
    },
    {
      good: ['业绩看得见', '跑业务、接项目的，这一年数字最漂亮。'],
      bad: ['高薪是个坑', '看起来加薪的工作，先比底薪，奖金不要算进去。'],
    },
    {
      good: ['这一年开口加薪', '拿做出来的成绩去谈，胜算大。'],
      bad: ['事情加，薪水没加', '有人加你工作，就当场问薪水怎么算。别做免费的。'],
    },
    {
      good: ['越难越出头', '接一件别人不敢接的，做成了就有位置。'],
      bad: ['最累，还最难讨好', '新任务先问三件事：加不加薪、给不给人、谁拍板。没有答案，就别接。'],
    },
    {
      good: ['升职机会在这里', '职位和头衔，主动开口谈，别等人想起你。'],
      bad: ['换了老板，未必更好', '管你的人变多。想跳槽，先打听直属上司是怎样的人。'],
    },
    {
      good: ['学一样，身价就涨', '考证或转专业，这一年学得进去。'],
      bad: ['准备过头，等于没做', '定一个日期，到了就投履历或开口。'],
    },
    {
      good: ['上面有人保你', '想调动，就找那个看重你的人帮你说一句。'],
      bad: ['没有人会替你安排', '想做什么，自己先开口。'],
    },
  ] satisfies Advice[],
  money: [
    {
      good: ['一起赚，赚更多', '合作的收入多一点，账要分开记。'],
      bad: ['同一块饼，更多人分', '答应之前，先讲好你拿几成。'],
    },
    {
      good: ['朋友带来的财', '有人介绍生意或差事，先说好怎么分。'],
      bad: ['借出去，就当没了', '熟人开口，只借你输得起的数目，也别替人担保。'],
    },
    {
      good: ['手艺换钱', '你的技能可以收费，先从熟客开始。'],
      bad: ['钱都吃喝玩乐掉了', '每个月先定一个上限，花完就停。'],
    },
    {
      good: ['点子能变钱', '先收小钱试，有人肯付再做大。'],
      bad: ['冲动一次，后悔半年', '大件的东西，隔三天再决定买不买。'],
    },
    {
      good: ['有外快进来', '奖金或额外收入，进来先存一半。'],
      bad: ['看得到，拿不到', '说好的奖金和外快，没进户口都不算数，别先花。'],
    },
    {
      good: ['这一年存得到钱', '发薪当天先转一笔去存，再花其他。'],
      bad: ['每个月都在还', '签房贷、车贷前，先算少一份收入撑不撑得住。'],
    },
    {
      good: ['敢接难的，才赚得多', '接难的项目，价钱先谈好再动手。'],
      bad: ['突然要用一笔钱', '现在就留应急钱，大约三个月的开销。'],
    },
    {
      good: ['钱跟着职位来', '谈职位的时候，把薪水一起谈。'],
      bad: ['税和账单，拖了就罚钱', '税、保险和各种费用早点交，别白白多付一笔。'],
    },
    {
      good: ['本事能加价', '多一门别人不会的，开价就可以硬一点。'],
      bad: ['最容易被说动买单', '听起来很特别的投资，先放一个月。'],
    },
    {
      good: ['有人帮你省一笔', '公司或家里给的福利，先用足。'],
      bad: ['别等别人的钱', '先把自己那份收入顾好。'],
    },
  ] satisfies Advice[],
  /** When an area pulls both ways, by god. */
  mixed: {
    work: [
      ['可以合作，丑话先说', '谁做什么、谁拿多少，先写下来。'],
      ['人多，嘴也多', '还没谈成的事，先别讲出去。'],
      ['客人夸你，上司没看见', '每个月让上司看一次你做了什么。'],
      ['有掌声，还没有实权', '提新做法之前，先拉一个能拍板的人站在你这边。'],
      ['可以动，看条件', '底薪更高、直属上司也合得来，再动。'],
      ['稳，但没有惊喜', '现在的工作没有大问题，就先把成绩累积起来。'],
      ['硬仗可以打，先要人', '一个人扛不完的，接之前就说清楚谁来帮。'],
      ['责任先来，好处要自己开口要', '责任加了，人手和薪水也要一起加。'],
      ['差一样本事', '看你想去的职位缺哪一样，今年就补那一样。'],
      ['还在铺路', '先学、先认识人，机会来了再动。'],
    ],
    money: [
      ['你请我，我请你', '和别人一起的账，每个月对一次。'],
      ['钱花在人情上', '请客、礼金先留一笔，花完就停。'],
      ['做多少，拿多少', '接单的收入不稳，别指望它付房租。'],
      ['赚得快，花得也快', '每赚一笔，先转一部分去存。'],
      ['左手进，右手出', '先定存款数目，再看能花多少。'],
      ['够用，但存不多', '房租和账单靠固定收入，奖金另外存。'],
      ['辛苦钱', '加班换来的钱，先算清楚值不值得。'],
      ['收入稳，开销也稳', '薪水谈好之前，先别加新的固定支出。'],
      ['适合清旧账', '把利息最高的那一笔先还掉。'],
      ['不多不少', '不急着投资，先把应急钱存够。'],
    ],
  } satisfies Record<AreaId, [string, string][]>,
  moves: {
    good: ['工作会变，越变越好', '换岗位、换公司或搬家都有机会。先想好要去哪里，早点开口。'],
    bad: ['工作会变，而且由不得你', '可能被调走，或者被逼着换工作。先存几个月开销，履历今天就更新。'],
    flat: ['工作会变，好坏看条件', '换岗位、换公司或搬家都有机会。头衔升了，薪水和决定权没升，就别接。'],
  } satisfies Pick,
  love: {
    both: ['遇得到，也定得下来', '单身的，这一年遇到的人，有机会走到最后。有对象的，该谈婚事就谈，别再拖。'],
    settle: ['越走越近', '有对象的，适合见家长、谈以后住哪里。单身的，先看身边已经认识的人。'],
    meet: [
      '桃花很旺',
      '单身的，别躲在家里，这一年最容易遇到人。有对象的，主动靠近你的人也多，分寸你自己要守住。',
    ],
    some: ['有小桃花', '会有人对你示好，热度不长。先聊得开心，别急着认真。'],
    clash: ['最容易闹分手', '一件小事也能吵成大事。想留住这个人，就别在气头上说分手。'],
    strain: ['又爱又吵', '想更进一步，偏偏也最容易吵。先别急着办大事，磨合好再说。'],
    quiet: ['没什么桃花', '单身的，先顾好工作和钱。有对象的，平淡就是好事。'],
  } satisfies Record<YearLuck['love']['kind'], [string, string]>,
  /** The same kind of year read by its own sign, so two such years do not sound alike. */
  loveBy: {
    /** A combination with the partner branch, while the year clashes with another pillar. */
    showdown: [
      '谈得拢就定，谈不拢就散',
      '有对象的，住哪里、钱怎么管、家里谁说了算，都会摆上桌，这一年一次讲清楚。单身的，别再吊着人，也别让人吊着你。',
    ],
    join: [
      '最适合定下来',
      '有对象的，婚事、买房都谈得拢，别再拖。单身的，这一年认定的人，多半是想长久的那种。',
    ],
    trio: [
      '身边的人都在撮合',
      '有对象的，家人朋友会推你们一把，适合见家长、定日子。单身的，靠朋友介绍最快。',
    ],
    star: ['有人让你心动', '心动归心动，未必有结果。喜欢就开口，猜来猜去只会错过。'],
    joy: [
      '聚会多，机会就在饭桌上',
      '单身的，聊得来就当场约下一次，散场就没了。有对象的，适合一起办件开心的事。',
    ],
    blossom: ['人缘好，暧昧也多', '会有人对你示好，热度不长。先聊得开心，别急着认真。'],
    starInside: [
      '有人偷偷喜欢你',
      '对方不会明讲。肯再约你第二次的，就是他。有对象的，别只等对方开口，你先说。',
    ],
  } satisfies Partial<Record<LoveSign | 'showdown', [string, string]>>,
  /** A year without signs of love, by the god of its stem. Ten years in a row have ten different ones. */
  quietLove: [
    ['朋友比恋人多', '单身的，身边都是兄弟姐妹，没有心动的。有对象的，别老是丢下另一半去陪朋友。'],
    ['饭局很多，对象没有', '单身的，应酬认识的人，热闹完就散。有对象的，先说好请客花多少，别为这个吵。'],
    ['一个人也过得舒服', '单身的，太舒服了，懒得去认识人。有对象的，一起吃顿好的，比讲大道理有用。'],
    ['嘴巴赢了，人跑了', '单身的，太挑，还没开始就先扣分。有对象的，少纠正对方一句，就少吵一次。'],
    ['心思都在赚钱', '单身的，这一年忙着找钱，没空谈情。有对象的，钱花去哪里讲清楚，别让对方猜。'],
    ['平平淡淡过日子', '单身的，没人让你冲昏头。有对象的，柴米油盐就是这一年的主题。'],
    ['累到没力气谈情', '单身的，下班只想躺着。有对象的，别把工作的气带回家撒。'],
    ['家里比你还急', '单身的，会有人催你、帮你安排，不喜欢就直说。有对象的，两家人的意见会多起来。'],
    ['想得多，动得少', '单身的，心里演完一整出戏，一句话都没说出口。有对象的，别一个人生闷气。'],
    ['被人照顾，不是心动', '单身的，对你好的人像长辈，不像恋人。有对象的，别什么都等对方来做。'],
  ] satisfies [string, string][],
  areas: { work: '工作', money: '钱', love: '感情' },
  /** The stem of a year speaks for its first half and the branch for the second, a common convention. */
  /** The second half of a year, for each god: the same subject as `gods`, seen from its result. */
  later: [
    {
      good: '以前各做各的人，这时候肯跟你站同一边。',
      bad: '有人学你、跟你抢，还比你便宜。守住老客户比找新的要紧。',
    },
    { good: '饭局上认识的人，会真的带来机会。', bad: '讲义气的代价来了：帮人担的、垫的，追不回来。' },
    { good: '口碑传开，不用你开口，也有人替你介绍。', bad: '安逸过头，手上的事一拖再拖，最后要赶着收尾。' },
    { good: '你的点子变成作品，名字开始有人记得。', bad: '一句气话传到上面，要花几个月来补。' },
    {
      good: '一笔你没算到的钱进来。见好就收，才算真的赚到。',
      bad: '钱进来的那天，就知道要出去。越想快点赚回来，漏得越多。',
    },
    { good: '辛苦有了价钱，该涨的薪水、该收的账都会到。', bad: '每个月一睁眼就是账单，想松口气都难。' },
    {
      good: '压力把你逼出来了，连看你不顺眼的人也得服气。',
      bad: '别人收尾不了的事丢给你，做好是应该，做坏是你的错。',
    },
    { good: '名分下来了，说话开始有人听。', bad: '头衔好听，权力没有，出事要你签名。' },
    {
      good: '你钻研的那一门开始值钱，别人要来请教你。',
      bad: '疑心越来越重，好意也当成有目的，把帮你的人推开了。',
    },
    { good: '关键时刻有人替你说一句话，比你做一年还有用。', bad: '一直等人点头，等到最后位置给了别人。' },
  ],
  halfYear: (first: string, second: string) => `上半年：${first}下半年：${second}`,
  seats: {
    clash: ['老家或长辈那边会有事找你。', '', '', '原本的长远计划，多半要改。'],
    combine: ['和长辈、老朋友会走得更近。', '工作上容易找到合作的人。', '', '长远的计划，比较容易谈拢。'],
  },
  /** The year repeats the pair of the running period. */
  twice: {
    /** What to watch in such a year, by the leading god. */
    gods: [
      {
        good: ['同伴一起来撑你的一年', '想做的事，这一年找同事或同辈一起开始。'],
        bad: ['对手全来抢的一年', '想要的位置或客户，早一点开口，别等别人先拿走。'],
      },
      {
        good: ['朋友接连带路的一年', '有人邀你加入，就去看看，条件写清楚再答应。'],
        bad: ['熟人轮流来借钱的一年', '借钱、合伙和担保，这一年都不要碰。'],
      },
      {
        good: ['手艺大受欢迎的一年', '把最拿手的那一样，做到有人愿意介绍你。'],
        bad: ['懒劲特别重的一年', '手上的事先减到三件，做完再接新的。'],
      },
      {
        good: ['大出风头的一年', '存了很久的想法，这一年拿出来给人看。'],
        bad: ['特别容易得罪人的一年', '生气时先不回讯息，辞职信也先放着。'],
      },
      {
        good: ['财运特别旺的一年', '挑一两个最有把握的做，不要每个都抓。'],
        bad: ['漏财特别凶的一年', '这十年钱本来就难留，这一年最明显。不急的大开销和借钱给人，都往后放。'],
      },
      {
        good: ['存钱特别快的一年', '定一个存款数目，每个月发薪就先存。'],
        bad: ['开销特别重的一年', '房贷、车贷和家用，先列出来看哪一样可以减。'],
      },
      {
        good: ['硬仗打出名堂的一年', '挑一件难的做成，胜过做十件小事。'],
        bad: ['压力特别大的一年', '最急的事一次只接一件，其他的先谈期限。'],
      },
      {
        good: ['升官运特别旺的一年', '想要的职位，这一年主动说出来。'],
        bad: ['特别容易背锅的一年', '不属于你的工作，先问清楚是谁的，再决定接不接。'],
      },
      {
        good: ['学什么成什么的一年', '选一门专长，这一年把它学完。'],
        bad: ['自己吓自己的一年', '重要的决定先定期限，到了就选一个。'],
      },
      {
        good: ['贵人扎堆的一年', '有事就开口请教，不要自己闷着做。'],
        bad: ['样样等人安排的一年', '每个月自己定一件事，自己做完。'],
      },
    ] satisfies Advice[],
    why: '这十年的好坏，这一年又来一次，所以特别明显。',
  },
  /** A period changes inside the year. `halves` holds the verdicts before and after, when they differ. */
  turn: (month: string, halves: [string, string] | null, next: string | null) =>
    `这一年要分两段看：${month}左右，你会走进下一个十年${halves ? `，之前「${halves[0]}」，之后「${halves[1]}」` : ''}。${next === null ? '新的十年，和这一年是同一个主题。' : `新的十年，主题是「${next}」。`}`,
  /** One lasting piece of advice for a ten-year period, by its deciding god. */
  decadeTip: [
    '找两三个可以长期合作的人。',
    '钱的事一律写下来，再熟也一样。',
    '把一门手艺练到有人指名找你。',
    '多留下作品，让成果替你说话。',
    '每有一笔额外收入，先存再花。',
    '早点把固定支出压低，手上才有余地。',
    '学会说：「这件我接，那件不行。」',
    '跟对一个上司，比换三份工作有用。',
    '选一门专长，学到能收费为止。',
    '认准那一两个肯帮你的人，逢年过节别断了联络。',
  ],
  temper: [
    '你最讨厌别人插手你的事。帮忙可以，替你决定，你马上翻脸。',
    '你爱面子，抢着付钱，过后才心疼。',
    '你不爱争，气氛一紧张就讲笑话带过去。别人以为你没事，其实你只是懒得吵。',
    '你嘴快心直，看到不合理就忍不住。你帮公司挑出漏洞，得罪的却是上司。',
    '你看到机会就心动，常常先答应了，再想怎么收场。',
    '你算得很清楚。别人占你一点便宜，你嘴上不说，心里记着。',
    '你性子急，嫌别人慢，最后什么都自己来，再累也不说。',
    '你怕被人说闲话。明明想做，也要先看别人的脸色。',
    '你心里有话不说，别人猜不到，你又怪别人不懂你。',
    '你太难拒绝别人。大家有事都找你，你有事却不知道找谁。',
  ],
  temperWhy: (stem: string, god: string) =>
    `看的是你出生月份的字，传统上用它看一个人做事的样子。⟦你的月干是「${stem}」，对你来说是${god}。⟧`,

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
      early: '年轻时打下的底子，要够你用后半生。',
      middle: '你中年才起势。年轻时练的本事，到中年才换到位置和钱。',
      late: '前面辛苦是真的，后面好也是真的。你是越老越顺的那种人。',
      peak: '前面多半在打底，最好的十年来得晚。那十年放手去做，之后见好就收。',
      level: '没有大起，也没有大落。别人羡慕的安稳，你本来就有。',
      easy: '每一步大运都在帮你。别人要拼命才有的，你走着走着就到手了。',
      hard: '你这辈子没有一步是白送的。每样东西都要自己打下来，所以打下来的，谁也拿不走。',
    },
    /** The title of a late peak that has already begun. */
    peakNow: '好戏正在上演',
    peakPast: '最好的十年来得晚',
    best: (from: number, to: number, smooth: boolean, when: 'past' | 'now' | 'next') =>
      `${smooth ? '最旺的十年，' : '比较好走的十年，'}是${from}岁到${to}岁${{ past: '，已经走过了', now: '，就是现在', next: '' }[when]}。`,
    /** The lowest period of a life without a heavy one is only weaker, as its own verdict says. */
    weaker: (from: number, to: number) => `没那么顺的，是${from}岁到${to}岁，但也不算难。`,
    hardest: (from: number, to: number, when: 'past' | 'now' | 'next') =>
      `最难熬的，是${from}岁到${to}岁，${{ past: '你已经熬过来了', now: '就是现在', next: '先存好本钱' }[when]}。`,
    soon: (year: string) => `不用干等到老：${year}就会先顺一次。`,
    why: (best: string, hardest: string) =>
      `把你从少年到晚年的每个十年都比过一遍，挑出最帮你的和最拖累你的。⟦「${best}」大运最有帮助，「${hardest}」大运最吃力。⟧`,
  },

  /** Marks ⟦…⟧ hold expert terms. compose.ts moves them behind the plain words. */
  why: {
    level: (level: string, side: number, help: string, burden: string) =>
      `${strengthPlain(level)}⟦帮你的五行占${side}%，其余占${100 - side}%，整体${level}。${help}对你有帮助${burden ? `，${burden}会让你更吃力` : ''}。⟧`,
    /** The two things a year or a period brings, in everyday words. Expert terms follow in the marked part. */
    brings: (a: number, first: Sign, b: number, second: Sign) => {
      const name = (god: number, sign: Sign) => `「${things[god]![sign === 'bad' ? 1 : 0]}」`;
      const [x, y] = [name(a, first), name(b, second)];
      const does = { good: '在帮你', bad: '在拖累你', flat: '影响不大' };
      if (x === y) return `这段时间，影响你的主要是${x}，${does[first === 'flat' ? second : first]}。`;
      return first === second
        ? `这段时间有${x}和${y}，两样都${does[first]}。`
        : `这段时间，${x}${does[first]}，${y}${does[second]}。`;
    },
    /** For a question about work alone. */
    work: (god: number, sign: Sign) =>
      `看工作，这一年碰到的是「${things[god]![sign === 'bad' ? 1 : 0]}」，${{ good: '正好帮你', bad: '会拖累你', flat: '有好有坏' }[sign]}。`,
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
      `「${themesPlain[t]!}」的影响特别大。⟦加上你原本的盘或大运里的字，刚好凑成三合${element}局。⟧`,
    unsure: '你算偏强还是偏弱，师傅们可能讲得不同，年份看大方向就好。',
    follow:
      '你这种八字，有的师傅会用另一套看法，好坏正好反过来，所以年份看大方向就好。⟦你自己几乎没有根，可能是「从格」。⟧',
    love: (signs: string) => `感情方面，这一年${signs}。`,
    strained: '你这十年谈感情本来就比较容易吵。⟦大运冲你的夫妻宫。⟧',
    clash: (a: string, b: string, place: string) => `「${place}」容易有变动。⟦「${a}」冲你的「${b}」。⟧`,
    combine: (a: string, b: string, place: string) =>
      `「${place}」比较容易谈得拢。⟦「${a}」合你的「${b}」。⟧`,
  },
  signs: {
    bond: '出现代表另一半的字，还跟你特别合',
    star: '出现代表另一半的字',
    starInside: '藏着代表另一半的字',
    phoenix: '是传统说的喜事年（红鸾）',
    joy: '是传统说的喜事年（天喜）',
    blossom: '是传统说的桃花年',
    join: '跟你代表婚姻的字相合',
    trio: '跟你代表婚姻的字凑成一组',
    half: '跟你代表婚姻的字有点合',
  } satisfies Record<LoveSign, string>,

  ui: {
    now: (age: number) => `你现在${age}岁`,
    until: (when: string, months: number) => `这个十年走到${when}，还剩约${months}个月。`,
    then: (when: string) => `下一个转折，${when}`,
    year: (y: number) => `${y}年（从2月4日前后算起）`,
    ten: (n: number) => (n === 10 ? '往后十年' : `往后${n}年`),
    tenViews: ['整体', '工作', '钱', '感情'],
    tenTags: {
      all: { good: '顺', flat: '平', bad: '累' },
      work: { good: '好', flat: '平', bad: '难' },
      money: { good: '旺', flat: '平', bad: '漏' },
      love: { good: '旺', flat: '平', bad: '吵' },
    } satisfies Record<string, Record<Sign, string>>,
    tenSub: '点一年，看那年的详细内容。',
    tenOpen: (y: number) => `${y}年的内容在下面。`,
    run: {
      all: ['顺的是', '累的是', '每年都平平，没有大起大落。'],
      work: ['适合争取升职或换工作的是', '别乱动的是', '每年都平平，看实际条件决定。'],
      money: ['钱顺的是', '容易漏财的是', '每年都平平，照预算过就好。'],
      love: ['桃花旺或能定下来的是', '容易闹分手的是', '没有特别明显的年份。'],
    } satisfies Record<string, [string, string, string]>,
    someLove: (years: string) => `有小桃花的是${years}。`,
    /** Without any marked year, the relatively best and hardest still have names. */
    slight: (best: string, hard: string) => `硬要挑，${best}好一点，${hard}差一点。`,
    asks: '你最想问的',
    past: '对一对过去，看准不准',
    pastSub: '每年只问一件事。没有就选没有。',
    pastFits: ['有', '没有', '不记得'],
    pastGood: '多数对得上。后面的年份，你可以多参考一点。',
    pastBad: '多数对不上。先检查出生时间对不对，后面的看看就好。',
    pastHalf: '有的对，有的不对。后面的年份，当大方向看就好。',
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
    smooth: '有没有一个人，在关键时刻拉了你一把？',
    heavy: '这一年存下来的钱，是不是比前一年少？',
  },
  topicSay: {
    work: '好的年份，开口谈升职或跳槽。难的年份，先把条件问清楚。',
    money: '钱顺的年份，开口谈价，也多存一点。漏财的年份少做大笔开销，也别替人担保。',
    love: '有桃花的年份多出门，能定下来的年份把话谈开。这不代表一定会结婚。',
  },
  compare: {
    /** "Best" and "hardest" only when the years really are good and hard, not just better or worse than the rest. */
    title: (best: string, hard: string, good: boolean, bad: boolean) =>
      `${best}${good ? '最顺' : '好走一点'}，${hard}${bad ? '最累' : '普通'}`,
    even: (years: string) => `${years}差不多，没有哪一年特别突出`,
    line: (when: string, tag: string, title: string) => `${when}（${tag}）：${title}。`,
  },
  ask: {
    rich: '我会不会发财？',
    /** By the strength of the chart and the weight of wealth in it. */
    richTitle: {
      big: '会赚钱，也守得住',
      seek: '会赚钱，缺的是机会',
      flow: '赚得到大钱，守不住',
      small: '稳稳赚可以，别赌大的',
      skill: '没有横财命，靠本事吃饭',
      enough: '不会穷，也不会暴富',
    },
    richText: {
      big: '你扛得起大钱，生意和投资的机会都轮得到你。怕的是摊子铺太大。',
      seek: '你有本事，也肯拼，但钱不会自己找上门。待在没有提成的位置，是浪费你。',
      flow: '你身边从来不缺赚钱的机会。可是钱一多，事就多，人一累就乱花，最后多半留不住。',
      small: '做熟的行业，钱会慢慢来。一贪快、一跟风，就要倒贴。',
      skill: '你的钱跟着本事和职位走。彩票、内幕消息、跟风投资，多半轮不到你赚。',
      enough: '该有的都会有，日子过得去。想突然翻身，盘上看不到。',
    },
    richBest: (years: string) => `接下来，钱顺的是${years}。`,
    richWorst: (years: string) => `容易漏财的是${years}。`,
    /** Each leaking year with its own way of leaking. */
    richLeak: (when: string, how: string) => `${when}（${how}）`,
    richWhy: (element: string, share: number, level: string) =>
      `代表钱的字，在你的八字里${share < 10 ? '很少' : share < 25 ? '不算多' : '很多'}。${strengthPlain(level)}⟦属${element}的字代表钱，占${share}%。整体${level}。⟧`,
    richFlow: '赚钱的机会多，你却顾不过来，所以赚得到却留不住。⟦传统叫「富屋贫人」。⟧',
    job: (y: number) => `${y}年能不能跳槽？`,
    jobYes: '能，而且要主动。',
    jobMaybe: '可以谈，条件好很多才跳。',
    jobNo: '别急着跳，跳了多半更累。',
    jobMove: '你不想换，工作也会变。',
    jobHow: '比三样：底薪、谁是直属上司、有没有人帮你。只加责任不加薪的，直接拒绝。',
    better: (years: string) => `真想跳，${years}胜算大得多。`,
    love: '我的桃花和婚事在哪一年？',
    single: (years: string) => `桃花看${years}`,
    either: (years: string) => `桃花和婚事都看${years}`,
    paired: (years: string) => `能定下来的看${years}`,
    loveNone: '往后十年，没有特别旺的桃花年。',
    singleNote: '桃花年要自己出门，躲在家里照样会错过。',
    pairedNote: '能定下来的年份，再拖就容易淡掉。',
    loveNoneNote: '不是没有姻缘，是不会突然掉下来。要靠朋友介绍，靠自己主动。',
    mate: '我的另一半是怎样的人？',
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
    mateNote: '还单身的，这就是你容易遇到、也容易被吸引的那种人。',
    mateWhy: (branch: string, main: string, god: string, link: string) =>
      `看的是你出生那天的字，传统上它代表另一半。⟦你的日支（夫妻宫）是「${branch}」，以「${main}」为主，对你是${god}。「${branch}」和${link}。⟧`,
    boss: '打工好，还是自己当老板？',
    steady: '打工。你当老板会很辛苦。',
    free: '当老板。你不适合一直听人指挥。',
    both: '两样都行，先当副业试。',
    bossText: {
      steady: '你靠平台和职位更值钱。真的想做生意，先留住正职，有人付钱了再说。',
      free: '你待在规矩多的公司会闷坏。但先有客人再辞职，不要裸辞。',
      both: '先接一两单收费的。客人肯再来，才值得放手做。',
    },
    bossWhy: (steady: number, free: number) =>
      `你的八字里，适合上班的部分占${steady}%，适合自己做的占${free}%。哪边多就走哪边，差不多就两样都行。`,
    partner: (years: string) => `想找人合伙，${years}比较有人肯帮。`,
    people: '谁是贵人，谁是小人？',
    helper: [
      '真正会拉你一把的，是肯和你一起干活的同伴，不是只会出主意的人。',
      '真正会拉你一把的，是欣赏你想法、还肯用你想法的人。',
      '真正会拉你一把的，是懂得算账、管得住钱的人。',
      '真正会拉你一把的，是有位置、讲话有分量的人。',
      '真正会拉你一把的，是年纪比你大、肯教你的人。',
    ],
    peopleTitle: (animals: string) => `贵人属${animals}`,
    /** Whom to watch, by the theme that burdens the chart most. */
    watch: [
      '要防的是熟人：借钱的、拉你合伙的、嘴上叫你兄弟姐妹的。',
      '要防的是你自己的嘴：一句气话，能让帮你的人变成对头。',
      '要防的是跟你谈钱的人：叫你投资、叫你加盟、说稳赚的。',
      '要防的是画大饼的上司：事情给你，功劳给别人。',
      '要防的是样样替你作主的人：听久了，你会不敢自己决定。',
    ],
    peopleWhy: (me: string, branches: string, theme: string | null) =>
      `贵人的生肖，是用代表你的字，从传统的贵人表查出来的。${theme ? `要防什么，看的是八字里最拖累你的「${theme}」。` : ''}⟦日主「${me}」的天乙贵人在「${branches}」。⟧`,
  },
};
export type Direct = typeof direct;
