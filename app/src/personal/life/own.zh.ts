// Sentences for the three cards that a reader opens first: money, work and the next ten years. Every sentence answers
// to two or more facts of the chart, so that two people rarely read the same card. Not reviewed by a practitioner.
import type { Sign, Tone } from './luck';

/** Used for a year or a period: the thing that helps, and the thing that burdens, for each of the ten gods. */
export const things = [
  ['肯帮忙的同辈', '跟你抢机会的人'],
  ['朋友的门路', '还不完的人情'],
  ['拿手的手艺', '懒散'],
  ['好点子', '管不住的嘴'],
  ['外快', '留不住的钱'],
  ['稳定的收入', '固定开销'],
  ['表现的机会', '工作压力'],
  ['升职机会', '管你的人和规矩'],
  ['专长', '胡思乱想'],
  ['贵人', '太依赖别人'],
] as const;

export const own = {
  /** Money by the heaviest theme (rows) and by how much money the chart holds. Where money leads: weak, or even. */
  money: [
    [
      '你身边同辈多，钱却少。有好处大家分，有账单你来付。',
      '钱你赚得到，可是手一松，就被朋友和面子分走一块。',
      '你敢赚也敢花，左手刚进来，右手就请了客。',
    ],
    [
      '你点子多、手艺好，就是不会把它变成钱。别人夸完就走，你也没开价。',
      '你的钱是靠手艺换来的。客人满意你就高兴，忘了问下一单多少钱。',
      '你一动脑就想到怎么赚。开头漂亮，收钱那一步最容易松掉。',
    ],
    [
      '你满眼都是赚钱的机会，时间却只有一份。样样都接，累的是你，赚的是别人。',
      '你对钱很敏感，算得也准。坏处是看到数字就放不下，睡前还在算。',
    ],
    [
      '你扛的责任多，拿的钱少。事情做完了，加薪那一句一直没说出口。',
      '你的钱跟着职位走。位置上去一级，收入才跳一次，中间那几年最闷。',
      '你赚的是辛苦钱，担子越重，给得越多。可是钱到手，人也没力气花了。',
    ],
    [
      '你懂得很多，赚得却不多。总觉得再学一点才敢开价，一等就是几年。',
      '你靠懂的东西吃饭，钱来得慢，但不容易断。你缺的是开口要价的胆。',
      '机会摆在眼前，你还要再研究一下。等你看懂了，价钱也涨上去了。',
    ],
  ],
  /** Strong and with plenty of money in the chart. The title says it can be carried, so the fault is never a leak. */
  moneyBig: [
    '你接得住大钱，身边也不缺人。越多人想跟你一起赚，分账越要先讲明。',
    '你靠本事赚钱，来多少都接得住。可惜点子太多，最赚钱的那个反而没做到底。',
    '赚钱的机会多，你样样都看得见。最怕同时开三四个摊，一个都没收好。',
    '你敢接别人不敢接的大单，钱跟着担子一起来。坏处是样样自己来，赚到了也没空花。',
    '你看得懂门道，也接得住大钱。输就输在动手慢，等你看懂，价钱已经涨上去了。',
  ],
  moneyFrom: [
    '一起做事的同伴',
    '朋友介绍的门路',
    '你的手艺',
    '你的点子',
    '外快和奖金',
    '稳定的收入',
    '别人不敢接的活',
    '职位往上走',
    '你那一门专长',
    '上面有人帮你',
  ],
  moneyLeak: [
    '同一块饼太多人分',
    '借给熟人、替人担保',
    '吃喝玩乐',
    '一时冲动买的东西',
    '急着想多赚一笔',
    '房贷、车贷和家用',
    '突然冒出来的开销',
    '税、保险和罚款',
    '听起来很特别的投资',
    '一直等别人的钱',
  ],
  /** The reason belongs to one year only. The other years are named after it, without a reason. */
  gain: (year: string, clear: boolean, from: string, others: string | null) =>
    `接下来，${year}钱${clear ? '最' : '很'}顺，靠的是${from}。${others ? `${others}也进得了钱。` : ''}`,
  loss: (year: string, clear: boolean, leak: string, others: string | null) =>
    `${year}${clear ? '漏财最凶' : '会漏财'}，漏在${leak}。${others ? `${others}也要看紧钱包。` : ''}`,
  calm: '往后十年，钱没有大起大落，靠的是每个月固定存一笔。',
  /** What to do before the first leaking year, by the god of the worst one. */
  guard: [
    '把合伙的分成写成白纸黑字',
    '跟熟人讲好，钱只借一次，数目你定',
    '给吃喝玩乐定一个上限',
    '把想买的大件写在纸上，隔三天再决定',
    '把外快存好，别拿去搏更大的',
    '砍掉一样固定开销',
    '存够三个月的开销',
    '把税和保险一次理清楚',
    '立一条规矩：看不懂的，一律不买',
    '把没到手的钱从预算里划掉',
  ],
  before: (when: string | null, act: string) => (when ? `${when}以前，先${act}。` : `现在就动手：${act}。`),
  /** What to do in the best year when nothing leaks, by theme. */
  go: [
    '找人一起做，账先分好',
    '把你会的标上价钱',
    '看准一个就下手，别样样都抓',
    '谈职位的时候，把薪水一起谈',
    '把你的专长开成收费的',
  ],
  goIn: (when: string, act: string) => `到了${when}别客气，${act}。`,

  /** Work by the birth month (rows) and by the side that suits: a post, own business, or either. */
  work: [
    {
      steady: '你要有自己的一块地盘，又离不开一块稳的招牌。最好是在大机构里，自己管一条线。',
      free: '你受不了有人在旁边指挥。自己出去接活，你反而肯拼命。',
      both: '你跟人并肩做最有劲。有人压在你头上，你就开始敷衍。',
    },
    {
      steady: '你有才华，也肯守规矩。可惜好点子写进报告，挂的是上司的名字。',
      free: '你靠本事吃饭，固定薪水绑不住你。同一件事做到第三遍，你就想走。',
      both: '你要做得出作品的工作。天天开会、填表，你的心早就飞了。',
    },
    {
      steady: '你会看数字，也坐得住。管钱、管货、管客户的位置，你越坐越稳。',
      free: '你闻得到钱在哪里。按成绩拿钱的工作，你跑得比谁都快。',
      both: '你对钱有感觉。给你业绩目标你就醒，给你流程你就困。',
    },
    {
      steady: '越乱的场面你越镇定，公司一出事就想到你。问题是没出事的时候，没人想到你。',
      free: '你扛得起压力，却不服管。派你去收拾烂摊子可以，派人盯着你不行。',
      both: '你做得了苦差，也压得住场。只是每次都由你收尾，你心里早就有数。',
    },
    {
      steady: '你靠脑袋吃饭，越老越值钱。吃亏在坐后面，功劳被前面的人领走。',
      free: '你懂的比上司多，又不爱解释。与其等他听懂，不如自己拿去教人、写出来卖。',
      both: '你学得快，教人也行。就是一直觉得还没准备好，位置便让给了胆大的。',
    },
  ],
  jobYear: (when: string, thing: string, sign: Sign) =>
    ({
      good: `${when}正好有「${thing}」帮你，这时候动，人家肯听。`,
      flat: `${when}有「${thing}」，但好处不会自己掉下来，条件要你开口谈。`,
      bad: `${when}碰上「${thing}」，这时候跳，只是换个地方受气。`,
    })[sign],
  /** The reason belongs to the best year only. */
  jobBetter: (year: string, thing: string, others: string | null) =>
    `真想动，看${year}，那时「${thing}」站在你这边。${others ? `${others}也可以。` : ''}`,
  /** The next step at work: the reader's thinnest side (rows), and whether to go, to talk or to stay. */
  jobAct: [
    {
      good: '你最不会找人帮忙。这次先问两个旧同事，再投履历。',
      flat: '你习惯自己想破头。先找一个在那家公司做过的人，吃顿饭。',
      bad: '你什么都自己撑。先把手上一件事分给信得过的同事。',
    },
    {
      good: '你最不会讲自己。把做成的三件事背熟，见面就讲这三件。',
      flat: '你做了什么，没有人知道。先写成一页，给能决定的人看。',
      bad: '你心里不满，脸上不讲。挑最要紧的一件，私下跟上司说。',
    },
    {
      good: '你最不会谈钱。先想好一个数目，谈的时候由你先讲。',
      flat: '你不好意思问薪水。先问清楚底薪，再听他讲前景。',
      bad: '你手上没留后路。先存几个月的开销，口袋有钱，才敢说不。',
    },
    {
      good: '你最会拖。今天就定一个日期，到了就开口。',
      flat: '你没人催就不动。给自己三个月，谈不成就安心留下。',
      bad: '你手上有拖着的事。先做完最久的那件，别让人抓到把柄。',
    },
    {
      good: '你一向边做边学。去之前找一个做过这行的人，问他最难的是什么。',
      flat: '你靠临场反应。先补一样那个职位要的本事，谈价钱才硬。',
      bad: '你太久没学新东西。先补一样新本事，要走的时候才有人抢。',
    },
  ],

  /** From this period to the next one, by the verdict of each. */
  turn: (from: Tone, to: Tone, a: string, b: string) =>
    ({
      heavy: {
        smooth: `现在这十年，你被「${a}」拖着走。一换运，轮到「${b}」来帮你，苦日子熬到头了。`,
        mixed: `压着你的「${a}」会松开，换上来的是「${b}」。没有突然翻身，但你终于能喘口气。`,
        heavy: `别以为换运就轻松。「${a}」还没走远，「${b}」又跟着来。`,
      },
      mixed: {
        smooth: `现在这十年不上不下，绕着「${a}」打转。一换运，「${b}」就来帮你，好戏这时候才开始。`,
        mixed: `下一个十年，没有比现在难，也没有比现在轻松，只是题目换成「${b}」。`,
        heavy: `现在这十年绕着「${a}」打转，还有得缓。一换运，「${b}」就压上来，本钱要趁现在存。`,
      },
      smooth: {
        smooth: `好运还没完。「${a}」的力气用完，「${b}」接着来帮你。`,
        mixed: `「${a}」帮你的日子快到头了，接下来是「${b}」。别拿现在的顺，当成一辈子的顺。`,
        heavy: `趁「${a}」还在帮你，赶快存本钱。一换运，「${b}」就找上门。`,
      },
    })[from][to],
  turnSame: (to: Tone, b: string) =>
    ({
      smooth: `好事再来一次：「${b}」还会再帮你十年。`,
      mixed: `下一个十年，题目还是「${b}」。上一次没解决的，会再考你一遍。`,
      heavy: `「${b}」还要再缠你十年。上一次怎么熬过来的，这次早一点用。`,
    })[to],
  within: (best: string, smooth: boolean, worst: string, heavy: boolean) =>
    `这十年里，${best}${smooth ? '最顺' : '比较好走'}，${worst}${heavy ? '最难熬' : '要慢一点'}。`,

  /** When two periods in a row would get the same sentence. */
  again: {
    good: '上一个十年的好处还在，这十年接着用。',
    bad: '上一个十年的麻烦还没走，这十年还要再应付。',
    flat: '跟上一个十年差不多，没有大起大落。',
  } satisfies Record<Sign, string>,
  /** What a period does to this chart: its leading theme, whether the chart had little or plenty of it, and the verdict. */
  meet: [
    {
      few: {
        good: '你从来都是一个人扛，这十年终于有人肯跟你站在一起。',
        bad: '你本来就不会跟人争，偏偏这十年身边都是来抢的。',
        flat: '你身边人本来就少，这十年多了几个，热闹有了，帮忙不多。',
      },
      many: {
        good: '你本来就朋友多，这十年人脉真的变成力量。',
        bad: '你本来就爱讲义气，这十年找你借钱、拉你合伙的人更多，钱和机会都被分薄。',
        flat: '身边的人来来去去，帮你的和靠你的差不多一样多。',
      },
    },
    {
      few: {
        good: '你平常不敢讲、不敢秀，这十年像开了窍，一拿出来就有人要。',
        bad: '你平常话少，这十年反而忍不住，讲出去的收不回来。',
        flat: '你会多出一些想法，可是还没习惯讲给人听。',
      },
      many: {
        good: '你的才华本来就满出来，这十年终于有舞台。',
        bad: '你本来就想得多、讲得多，这十年更收不住，力气都散在半路。',
        flat: '点子一样多，做完的一样少，跟平常的你没有两样。',
      },
    },
    {
      few: {
        good: '你命里钱的门路不多，这十年刚好补上，是你这辈子难得的赚钱机会。',
        bad: '你平常不太想钱的事，这十年钱的事偏偏一件接一件。',
        flat: '钱的事比以前多一点，谈不上发财，也不至于缺。',
      },
      many: {
        good: '你本来就懂赚钱，这十年是顺风加满帆。',
        bad: '你本来就为钱忙，这十年更忙，进来的多，留下的少。',
        flat: '钱照样进进出出，忙的还是你。',
      },
    },
    {
      few: {
        good: '你平常没人管就散，这十年有人给你位置，也逼你长大。',
        bad: '你最怕被人管，这十年偏偏每件事都有人管。',
        flat: '规矩比以前多，你不习惯，但还过得去。',
      },
      many: {
        good: '你扛了那么久的责任，这十年终于换成名分。',
        bad: '你身上的担子本来就重，这十年还要再加一件。',
        flat: '责任还是那么多，你也早就习惯了。',
      },
    },
    {
      few: {
        good: '你什么都靠自己摸，这十年终于有人肯教你。',
        bad: '你平常说做就做，这十年反而想东想西，迟迟不动。',
        flat: '你会想多学一点，学多少看你自己。',
      },
      many: {
        good: '你本来就学得进去，这十年学的东西真的派得上用场。',
        bad: '你本来就想得多，这十年更爱等、更爱想，机会就在旁边走过。',
        flat: '你继续学、继续准备，差的还是动手那一步。',
      },
    },
  ] satisfies Record<'few' | 'many', Record<Sign, string>>[],
};
