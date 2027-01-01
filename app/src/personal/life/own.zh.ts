// Sentences for the three cards that a reader opens first: money, work and the next ten years. Every sentence answers
// to two or more facts of the chart, so that two people rarely read the same card. Not reviewed by a practitioner.
import type { Sign, Tone, Way } from './luck';

/** Used for a year or a period: the thing that helps, and the thing that burdens, for each of the ten gods. */
export const things = [
  ['肯帮忙的同辈', '跟你抢机会的人', '身边的同辈'],
  ['朋友的门路', '还不完的人情', '应酬'],
  ['拿手的手艺', '拖着没完的事', '松散的日子'],
  ['好点子', '难伺候的人', '没成形的点子'],
  ['外快', '留不住的钱', '进进出出的钱'],
  ['稳定的收入', '固定开销', '平稳的收入'],
  ['表现的机会', '压在身上的事', '更高的要求'],
  ['做主的机会', '管你的人和规矩', '多起来的规矩'],
  ['专长', '太乱的消息', '安静的日子'],
  ['贵人', '漫长的等待', '慢慢的累积'],
] as const;

export const signWord = (god: number, sign: Sign) => things[god]![{ good: 0, bad: 1, flat: 2 }[sign]]!;
export const own = {
  /** Money by the heaviest theme (rows) and by how much money the chart holds. Where money leads: weak, or even. */
  money: [
    [
      '你身边人多钱少，好处大家分，账单你来付。',
      '钱你赚得到，手一松就被朋友和面子分走一块。',
      '你敢赚也敢花，左手刚进来，右手就请了客。',
    ],
    [
      '你手艺好，别人夸完就走，你也没开价。',
      '你靠手艺换钱，客人一满意，你就忘了谈下一单的价钱。',
      '你一动脑就想到怎么赚，收钱那一步却最容易松掉。',
    ],
    [
      '你满眼都是赚钱的机会，样样都接，人累坏了，留下的没多少。',
      '你对钱算得很准，就是看到数字放不下，睡前还在算。',
    ],
    [
      '你扛的责任多，拿的钱少，加钱那一句一直没说出口。',
      '你的钱跟着职位走，升一级才跳一次，中间那几年最闷。',
      '你赚的是辛苦钱，钱到手，人也没力气花了。',
    ],
    [
      '你懂得很多，赚得却不多，总觉得再学一点才敢开价。',
      '你靠懂的东西吃饭，钱来得慢但不容易断，缺的是开口要价的胆。',
      '机会摆在眼前你还要研究，等你看懂，价钱也涨上去了。',
    ],
  ],
  /** Strong and with plenty of money in the chart. The title says it can be carried, so the fault is never a leak. */
  moneyBig: [
    '你接得住大钱，想跟你一起赚的人也多，分账要先讲明。',
    '你靠本事接大钱，可惜点子太多，最赚钱的那个没做到底。',
    '你哪里都看得到钱，最怕同时开三四个摊，一个都没收好。',
    '你敢接别人不敢接的大单，坏处是样样自己来，赚到了也没空花。',
    '你看得懂门道，也接得住大钱，输就输在动手慢。',
  ],
  moneyFrom: [
    '一起做事的同伴',
    '朋友介绍的门路',
    '你的手艺',
    '你的点子',
    '外快',
    '稳定的收入',
    '别人不敢接的活',
    '说话有分量',
    '你那一门专长',
    '上面有人帮你',
  ],
  moneyLeak: [
    '同一块饼太多人分',
    '熟人借钱、找你担保',
    '喜事和人情开销',
    '突然要换的大件东西',
    '投进去的本钱',
    '房贷、车贷和家用',
    '突然冒出来的开销',
    '税、保险和罚款',
    '学费和专业费用',
    '别人拖着没还的钱',
  ],
  /** One year for each side. The ten-year list on the same page names the other years. */
  gain: (year: string, clear: boolean, from: string) => `${year}钱${clear ? '最' : '很'}顺，靠${from}。`,
  /** A chart with few ways to money, in a year that brings one all the same. */
  gainRare: (year: string, from: string) => `${year}最多，${from}会进来，平时少有。`,
  loss: (year: string, clear: boolean, leak = '', act = '') =>
    `${year}${clear ? '漏财最凶' : '会漏财'}${leak ? `，漏在${leak}${act && '，' + act}` : ''}。`,
  calm: '往后十年，钱没有大起大落，靠的是每个月固定存一笔。',
  /** What to do against the leak of the same place in the list above. */
  guard: [
    '怎么分，先写下来',
    '钱只借一次，担保别签',
    '先定一个上限',
    '先比三家再买',
    '只放输得起的数目',
    '先砍掉一样固定开销',
    '先存够三个月的开销',
    '先一次理清楚',
    '先问清楚一共要多少',
    '没到手的钱别算进预算',
  ],
  /** What to do in the best year when nothing leaks, by theme. */
  go: [
    '找人一起做，账先分好',
    '把你会的标上价钱',
    '看准一个就下手，别样样都抓',
    '多担一份责任，就多争取一份收入',
    '把你的专长开成收费的',
  ],
  goIn: (act: string) => `那年别客气，${act}。`,

  /** Work by the birth month (rows) and by the side that suits: a post, own business, or either. */
  work: [
    {
      steady: '你最好待在大机构里，自己管一条线。',
      free: '有人在旁边指挥你就烦，自己出去接活，你反而肯拼命。',
      both: '你跟人并肩做最有劲，有人压在你头上，你就开始敷衍。',
    },
    {
      steady: '你有才华也守规矩，可惜好点子写进报告，挂的是别人的名字。',
      free: '你靠本事吃饭，同一件事做到第三遍，你就想走。',
      both: '你要做得出作品的工作，天天开会、填表，你的心早就飞了。',
    },
    {
      steady: '管钱、管货、管客户的位置，你越坐越稳。',
      free: '按成绩拿钱的工作，你跑得比谁都快。',
      both: '给你业绩目标你就醒，给你流程你就困。',
    },
    {
      steady: '公司一出事就想到你，没出事的时候，没人想到你。',
      free: '派你去收拾烂摊子可以，派人盯着你不行。',
      both: '你压得住场，只是每次都由你收尾，你心里早就有数。',
    },
    {
      steady: '你靠脑袋吃饭，吃亏在坐后面，功劳被前面的人领走。',
      free: '你懂的比上面的人多，又不爱解释，不如自己拿去教人、写出来卖。',
      both: '你学得快，就是一直觉得还没准备好，位置便让给了胆大的。',
    },
  ],
  /** For a student: a name like "extra income" says nothing about an exam. */
  studyYear: (better: string) => `想等顺一点的年份再考大的，看${better}。`,
  /** The title has already said whether to go, so a better year takes the place of the reason. The year below names its subject. */
  jobYear: (when: string, thing: string, sign: Sign, better: string | null) =>
    better
      ? sign === 'bad'
        ? `${better}才好走。`
        : `想要更好的，看${better}。`
      : {
          good: `${when}的有利条件是「${thing}」。`,
          flat: `${when}有「${thing}」，好处要你开口才有。`,
          bad: `${when}碰上「${thing}」，动了只是换个地方累。`,
        }[sign],
  /** From this period to the next one, by the verdict of each. */
  turn: (from: Tone, to: Tone, a: string, b: string, way: Way) =>
    ({
      heavy: {
        smooth: `压着你的「${a}」会轻很多，轮到「${b}」来帮你，整体比现在好走。`,
        mixed:
          way === 'up'
            ? `压着你的「${a}」会轻一点，重点换成「${b}」，比现在好走。`
            : `压着你的「${a}」会轻一点，重点换成「${b}」，还不算轻松。`,
        heavy: {
          up: `重点从「${a}」变成「${b}」，还是累，但比现在轻一点。`,
          same: `别以为换运就轻松，「${a}」还没走远，「${b}」又跟着来。`,
          down: `「${a}」还没走远，「${b}」又跟着来，比现在更累。`,
        }[way],
      },
      mixed: {
        smooth: `现在绕着「${a}」打转，一换运，「${b}」就来帮你，路会顺很多。`,
        mixed: {
          up: `一换运，重点从「${a}」变成「${b}」，比现在好走。`,
          same: `日子跟现在差不多，只是重点从「${a}」变成「${b}」。`,
          down: `一换运，重点从「${a}」变成「${b}」，比现在吃力。`,
        }[way],
        heavy: `一换运，「${b}」就压上来，会比现在累，要紧的事趁现在先办。`,
      },
      smooth: {
        smooth: `好运还没完，前面靠「${a}」，接下来多靠「${b}」。`,
        mixed: `现在靠「${a}」，接下来重点变成「${b}」，没有现在这么顺。`,
        heavy: `趁「${a}」还在帮你，赶快存本钱，一换运，「${b}」就找上门。`,
      },
    })[from][to],
  /** One of two subjects leaves, the other stays. */
  turnLess: (stays: string, to: Tone, way: Way) =>
    `一换运，「${stays}」${
      to === 'smooth'
        ? '继续帮你，路会顺很多'
        : {
            up: to === 'heavy' ? '还在，还是累，但比现在轻一点' : '还在，比现在好走',
            same: '还在，日子跟现在差不多',
            down: '还在，比现在吃力',
          }[way]
    }。`,
  /** A subject joins the one that stays. */
  turnMore: (stays: string, come: string, to: Tone, way: Way) =>
    `「${stays}」还在，再加上「${come}」，${{ up: to === 'heavy' ? '还是累，但比现在轻一点' : '比现在好走', same: '日子跟现在差不多', down: '比现在吃力' }[way]}。`,
  /** The new subject decides, while the old one stays and pulls the other way. */
  turnKeep: (stays: string, come: string, to: Tone) =>
    to === 'smooth'
      ? `一换运，「${come}」就来帮你，路会顺很多，只是「${stays}」还没走。`
      : `一换运，「${come}」就压上来，会比现在累，好在「${stays}」还在帮你。`,
  /** The years that go against the running period: the list below names them all. */
  listed: (tone: Tone) => `不过也有${tone === 'heavy' ? '累' : '顺'}的年份，下面逐年列出来。`,
  /** The same for the next period, by name. */
  against: (years: string, tone: Tone) => `不过${years}还是${tone === 'heavy' ? '累' : '顺的'}。`,
  turnSame: (to: Tone, b: string) =>
    ({
      smooth: `好事再来一次，「${b}」还会再帮你十年。`,
      mixed: `题目还是「${b}」，上一次没解决的，会再考你一遍。`,
      heavy: `「${b}」还要再缠你十年，现在管用的办法，到时接着用。`,
    })[to],
  /** The best and the hardest year of the next period. All heavy years have no good one, and all smooth ones no hard one. */
  within: (best: string, good: Tone, worst: string, bad: Tone) =>
    `新的十年里，${[
      good !== 'heavy' && `${best}${good === 'smooth' ? '最顺' : '比较好走'}`,
      bad !== 'smooth' && `${worst}${bad === 'heavy' ? '最累' : '要慢一点'}`,
    ]
      .filter(Boolean)
      .join('，')}。`,

  /** When two periods in a row would get the same sentence. */
  again: {
    good: '上一个十年的好处还在，这十年接着用。',
    bad: '这十年还是不轻松，要扛的事不会少。',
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
        bad: '你本来就爱讲义气，这十年找你借钱、要你担保的人更多，钱和机会都被分薄。',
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
