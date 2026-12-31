import { hidden } from '../baziStrengthRules';
// What depends on the reader's present situation: work of a year, the job question, own business or a post, and what suits them.
// The verdict is the same for everybody; only the question, the reason and the step fit the situation. Until the reader
// says which one, the wording fits anybody. Not reviewed by a practitioner.
import { unpaid } from './stage';
import type { Person } from './circle';
import { selfWords } from './self.zh';
import type { Words } from './words.zh';
import type { Reader } from './facts';
import type { Sign } from './luck';
import type { WorkStyle } from './reading';

/**
 * A verdict, then what to do: for anybody, for an employee, for a founder. The last pair replaces both for a reader
 * without paid work (raising children, studying, retired) where the first ones speak of a post or of pay.
 */
type Work = [title: string, anybody: string, employee: string, founder: string, unpaid?: [string, string]];
export const workText = ([title, any, employee, founder, alternate]: Work, who: Reader): [string, string] =>
  alternate && unpaid(who) ? alternate : [title, who.job === 0 ? employee : who.job === 1 ? founder : any];
/** Index in w.situations: employed, in business, raising children, job hunting, studying, retired. */
type ByJob<T> = Record<'any' | 0 | 1 | 2 | 3 | 4 | 5, T>;
export const byJob = <T>(table: ByJob<T>, { job }: Reader): T => table[(job ?? 'any') as keyof ByJob<T>];

export const situation = {
  parentVisits: {
    0: '平常和父母相处得来，各自忙起来就少联系。排班一出来，挑个休息日一起吃饭。',
    1: '和父母少有争执，也各有各的事。趁生意清淡的那天回去坐坐，别总等忙完才约。',
    4: '跟父母少有冲突，平日各忙各的。考试时间定了，就约好考完哪天一起吃饭。',
  },
  homeAdvice: [
    '每周留两小时给自己。',
    '每周挑一件喜欢的事，和家人一起做。',
    '家里的开销分两栏，先算必需的。',
    '家务先做最要紧的，剩下的分着做。',
    '碰到难题，先问有经验的人。',
  ],
  elderAdvice: [
    '把分工写清楚，少替人收尾。',
    '把拿手的做法教给新人。',
    '报酬先谈妥，再答应。',
    '挑最要紧的三件，其他的先放。',
    '挑一件熟悉的事带人做。',
  ],
  /** What the area of work is called. */
  workName: {
    any: '工作',
    0: '工作',
    1: '生意',
    2: '手上的事',
    3: '工作',
    4: '读书',
    5: '手上的事',
  } satisfies ByJob<string>,

  /** Work of a year by the god that decides it. */
  work: [
    {
      good: [
        '拉人一起做，赢面大',
        '有人邀你一起做就加入，分工先讲好。',
        '有合作的项目就加入，分工先讲好。',
        '找同行一起接大单，分成先写下来。',
      ],
      bad: [
        '有人跟你抢位',
        '同一个机会很多人要。别急着抢，先把手上的守好。',
        '同一个位置很多人要。想升想换，别急着抢，先把手上的守好。',
        '同行压价抢客人。先守住老客户，别跟着减价。',
        ['想要的名额有人抢', '先看清报名时间，别等到最后一天。'],
      ],
    },
    {
      good: [
        '好机会靠朋友介绍',
        '先问旧朋友，比自己到处找快。',
        '想换工作，问旧同事和朋友，比自己投履历快。',
        '新客人从老朋友那里来，先请他们介绍两个。',
      ],
      bad: [
        '有人会抢你的功',
        '做了什么，用讯息留记录，别只靠口头。',
        '做了什么，用邮件或讯息留记录，别只靠口头。',
        '合伙人和熟客的账，每一笔都留记录。',
        ['功劳算到别人头上', '出了力的事，让大家知道是你做的。'],
      ],
    },
    {
      good: [
        '口碑带来机会',
        '主动做你最拿手的那件，做好它，下一件会自己来。',
        '主动要那件你最会做的事，做好它，下一件会自己来。',
        '把最拿手的那一样做到最好，客人会替你介绍。',
      ],
      bad: [
        '拖下去，位置给了别人',
        '手上拖最久的那件先做完，再谈新的机会。',
        '手上拖最久的那件先交掉，再谈新的机会。',
        '欠客人的先交掉，再接新的单。',
        ['拖下去，机会给了别人', '手上拖最久的那件先做完，再开始新的。'],
      ],
    },
    {
      good: [
        '轮到你出头',
        '先做一个样品给人看，比口头说一百次有用。',
        '先做一个样品给上司看，比口头说一百次有用。',
        '新产品先做一个样品，拿去给三个客人试。',
      ],
      bad: [
        '一句话就能得罪人',
        '意见不同就私下说，重要的决定放一个星期。',
        '跟上司意见不同，就私下说。想辞职，先放一个星期再决定。',
        '客人难缠也别当场翻脸，隔天再回他。',
      ],
    },
    {
      good: [
        '成绩看得见',
        '靠成绩算钱的事，这一年数字最漂亮。',
        '跑业务、接项目的，这一年数字最漂亮。',
        '营业额这一年最漂亮，先把老客户的单谈下来。',
        ['成绩看得见', '花了力气的那一样，这一年看得到结果。'],
      ],
      bad: [
        '条件好听，里面有坑',
        '看起来赚很多的，先问清楚固定拿多少。',
        '看起来加薪的工作，先比底薪，奖金不要算进去。',
        '大单先收订金，没收到钱别开工。',
        ['条件好听，里面有坑', '听起来很划算的，先问清楚自己要付出什么。'],
      ],
    },
    {
      good: [
        '拿得出成绩，就谈得成',
        '把最近做成的事列出来，谈条件时先讲最有说服力的一件。',
        '谈加薪时，把上季做成的三件事和省下的成本列给上司看。',
        '老客户的价钱该调就调，他们会接受。',
        ['一步一步做，就有成果', '先定一个每周做得到的量，做满三个月再加。'],
      ],
      bad: [
        '事情加，钱没加',
        '有人加你事情，就当场问怎么算。别做免费的。',
        '有人加你工作，就当场问薪水怎么算。别做免费的。',
        '客人一直加要求，每加一样就报一次价。',
        ['事情越加越多', '有人再加你一件，就先问哪一件可以放下。'],
      ],
    },
    {
      good: [
        '越难越出头',
        '接一件别人不敢接的，做成了就有位置。',
        '接一件别人不敢接的，做成了就有位置。',
        '同行不敢接的难单，你接下来，名声就打开了。',
        ['越难越出头', '挑一件别人不敢碰的，做成了，没有人再看轻你。'],
      ],
      bad: [
        '吃力，还不讨好',
        '新的事先问三件：给多少、谁来帮、谁拍板。没有答案，就别接。',
        '新任务先问三件事：加不加薪、给不给人、谁拍板。没有答案，就别接。',
        '最难缠的客人这一年会来。期限和尾款没写清楚，就别接。',
        ['吃力，还不讨好', '有人找你帮忙，先问要做到什么时候、谁一起做。没有答案，就别接。'],
      ],
    },
    {
      good: [
        '可以往上走一步',
        '想要的位置，主动开口谈，别等人想起你。',
        '职位和头衔，主动开口谈，别等人想起你。',
        '大机构的合约，这一年主动去谈，拿得下来。',
        ['有人肯把事情交给你', '想负责的那一件，主动开口，别等人想起你。'],
      ],
      bad: [
        '管你的人变多',
        '规矩一直改，做之前先问清楚谁说了算。',
        '上面会换人，管得更严。想跳槽，先打听直属上司是怎样的人。',
        '执照、合约和税会来烦你，文件早一点补齐。',
        ['规矩变多', '做之前先问清楚谁说了算。'],
      ],
    },
    {
      good: [
        '学一样，身价就涨',
        '想学的那一样，这一年学得进去。',
        '考证或转专业，这一年学得进去。',
        '补一样同行不会的本事，价钱就能往上开。',
        ['学一样，成一样', '想学的那一样，这一年学得进去。'],
      ],
      bad: [
        '资料太多，反而定不下来',
        '把选项减到两个，问清楚了，再动手。',
        '把想去的地方减到两家，问清楚了，再开口。',
        '新方向只试一个，三个月没有客人就换。',
      ],
    },
    {
      good: [
        '上面有人保你',
        '想要什么机会，就找看重你的人帮你说一句。',
        '想调动，就找那个看重你的人帮你说一句。',
        '有老前辈肯替你牵线，早一点去拜访。',
        ['有人愿意指点', '碰到不懂的事，早点请教有经验的人。'],
      ],
      bad: [
        '答复来得慢，先做别的',
        '先把自己做得完的那一件做完。',
        '想调动、想加薪的，先把成绩整理好，等顺的年份再提。',
        '等大客户点头会等很久，小单先接着做。',
      ],
    },
  ] satisfies Record<'good' | 'bad', Work>[],
  /** Work that pulls both ways, by god. */
  mixed: [
    [
      '可以合作，丑话先说',
      '谁做什么、谁拿多少，先写下来。',
      '谁做什么、功劳算谁的，先写下来。',
      '谁出钱、谁出力、谁拿多少，先写下来。',
    ],
    [
      '人多，嘴也多',
      '还没谈成的事，先别讲出去。',
      '还没谈成的事，先别在公司讲。',
      '还没签的单，先别讲出去。',
    ],
    [
      '做得好，要自己讲出来',
      '做了什么，让能决定的人看到。',
      '每个月让上司看一次你做了什么。',
      '客人夸你的那一句，请他写下来给别人看。',
      ['做得好，要自己讲出来', '做了什么，让能帮你的人看到。'],
    ],
    [
      '新做法先小试，别一次全换',
      '提新做法之前，先拉一个能拍板的人站在你这边。',
      '提新做法之前，先拉一个能拍板的人站在你这边。',
      '看的人多，买的人少，先问清楚他们嫌什么。',
      ['新做法先小试，别一次全换', '提新做法之前，先拉一个说得上话的人站在你这边。'],
    ],
    [
      '可以动，看条件',
      '条件真的好过现在，再动。',
      '底薪更高、直属上司也合得来，再动。',
      '新生意先小做一单，赚了再放大。',
    ],
    [
      '稳，但没有惊喜',
      '这一年不会大变，按计划一步一步来。',
      '现在的工作没有大问题，就先把成绩累积起来。',
      '老客户撑得住，就趁空找一个新的客源。',
    ],
    [
      '硬仗可以打，先要人',
      '一个人扛不完的，接之前就说清楚谁来帮。',
      '一个人扛不完的，接之前就说清楚谁来帮。',
      '大单可以接，先找好帮手再签。',
    ],
    [
      '责任先来，好处要自己开口要',
      '责任加了，帮手和好处也要一起加。',
      '责任加了，人手和薪水也要一起加。',
      '客人要你多负责，价钱就要跟着加。',
      ['责任先来，帮手后到', '答应多做一样之前，先讲好谁来分担。'],
    ],
    [
      '差一样本事',
      '看你想做的事缺哪一样，这一年就补那一样。',
      '看你想去的职位缺哪一样，这一年就补那一样。',
      '客人最常问、你答不出的那一样，这一年补起来。',
    ],
    [
      '还在铺路',
      '先学、先认识人，机会来了再动。',
      '先学、先认识人，机会来了再动。',
      '先认识人、先养客源，不急着扩张。',
    ],
  ] satisfies Work[],
  /** A year that clashes with the birth month. */
  moves: {
    good: [
      '会有变动，越变越好',
      '换地方、换做法或搬家都有机会。先想好要去哪里，早点开口。',
      '换岗位、换公司或搬家都有机会。先想好要去哪里，早点开口。',
      '换店面、换产品或换客群都有机会，早点开始准备。',
    ],
    bad: [
      '会有变动，而且由不得你',
      '计划会被打乱。先存几个月开销，第二条路先想好。',
      '不是被调走，就是被逼着换工作。先存几个月开销，履历先更新好。',
      '大客户或店面会有变动。先存几个月开销，别只靠一个客人。',
    ],
    flat: [
      '会有变动，好坏看条件',
      '换地方、换做法或搬家都有机会。只有名好听、没有实际好处的，就别接。',
      '换岗位、换公司或搬家都有机会。头衔升了，薪水和决定权没升，就别接。',
      '换店面或换客群都可以谈，租金和账期算清楚再签。',
    ],
  } satisfies Record<Sign, Work>,

  /** The question about work that people in each situation come with, and the verdict by the sign of the year. */
  job: {
    any: {
      q: (y: number) => `${y}年，工作该不该动？`,
      good: '该动，而且要主动。',
      flat: '可以看，条件好很多才动。',
      bad: '别急着动，动了更累。',
      moves: '你不想动，也会有变动。',
    },
    0: {
      q: (y: number) => `${y}年能不能跳槽？`,
      good: '能，而且要主动。',
      flat: '可以谈，条件好很多才跳。',
      bad: '别急着跳，跳了更累。',
      moves: '你不想换，工作也会变。',
    },
    1: {
      q: (y: number) => `${y}年生意能不能做大？`,
      good: '能，而且要主动去抢。',
      flat: '可以试，先小做再放大。',
      bad: '先守住，别扩张。',
      moves: '你不想变，生意也会变。',
    },
    2: {
      q: (y: number) => `${y}年适不适合回去工作？`,
      good: '适合，而且要主动去谈。',
      flat: '可以看，时间合得来才接。',
      bad: '先别急，这一年出去更累。',
      moves: '家里的安排会变，计划要留空位。',
    },
    3: {
      q: (y: number) => `${y}年找不找得到好工作？`,
      good: '找得到，而且要主动。',
      flat: '找得到，条件没有那么理想。',
      bad: '不容易，先求有，再求好。',
      moves: '会找到，但做不长，当跳板。',
    },
    4: {
      q: (y: number) => `${y}年读书和考试顺不顺？`,
      good: '顺，放手去考。',
      flat: '平平，花多少时间就有多少分。',
      bad: '吃力，要比别人早开始。',
      moves: '会换科目、换学校或换方向。',
    },
    5: {
      q: (y: number) => `${y}年还能不能做点事？`,
      good: '能，会有人来请你。',
      flat: '可以做，挑轻松的。',
      bad: '别接，接了更累。',
      moves: '原来的安排会变，先别答应太多。',
    },
  } satisfies ByJob<Record<Sign | 'moves', string> & { q: (y: number) => string }>,
  /** The next step. Rows of five go by the thinnest side of the chart; one row serves everybody in that situation. */
  jobAct: {
    any: [
      {
        good: '先问两个做过的朋友，再动手。',
        flat: '先找个做过的人吃顿饭，问清楚。',
        bad: '先把一件事分给信得过的人。',
      },
      {
        good: '先把做成的三件事写下来，讲给人听。',
        flat: '先写下成绩，给能决定的人看。',
        bad: '挑最要紧的一件不满，私下说清楚。',
      },
      {
        good: '先想好一个数目，由你先开口。',
        flat: '先问清楚固定拿多少，再听他讲前景。',
        bad: '先存几个月的开销，才敢说不。',
      },
      {
        good: '今天就定一个日期，到了就开口。',
        flat: '给自己三个月，谈不成就先放下。',
        bad: '先做完拖得最久的那件事。',
      },
      {
        good: '先问做过的人，最难的是什么。',
        flat: '先补一样要用的本事。',
        bad: '先学一样新本事，以后才有人抢。',
      },
    ],
    0: [
      {
        good: '先问两个旧同事，再投履历。',
        flat: '先找个在那家公司做过的人吃顿饭。',
        bad: '先把一件事分给信得过的同事。',
      },
      {
        good: '先把做成的三件事背熟，再去面谈。',
        flat: '先写下成绩，给能决定的人看。',
        bad: '挑最要紧的一件不满，私下跟上司说。',
      },
      {
        good: '谈薪水先想好一个数目，由你先讲。',
        flat: '先问清楚底薪，再听他讲前景。',
        bad: '先存几个月的开销，才敢说不。',
      },
      {
        good: '今天就定一个日期，到了就开口。',
        flat: '给自己三个月，谈不成就安心留下。',
        bad: '先做完拖得最久的那件事。',
      },
      {
        good: '先问做过这行的人，最难的是什么。',
        flat: '先补一样那个职位要的本事。',
        bad: '先补一样新本事，要走的时候才有人抢。',
      },
    ],
    1: [
      {
        good: '找一个同行一起接大单。',
        flat: '先请两个老客户介绍朋友。',
        bad: '先把每天重复的那件事交给别人。',
      },
      {
        good: '把做成的三个案子整理好，拿去给新客人看。',
        flat: '先问三个客人，他们为什么选你。',
        bad: '客人投诉最多的那一样，先改好。',
      },
      {
        good: '报价往上调一点，新客人先用新价。',
        flat: '先看清楚哪一单真的赚钱。',
        bad: '先收回客人欠你的钱。',
      },
      {
        good: '今天就定一个开始的日期。',
        flat: '给新方向三个月，没有客人就停。',
        bad: '先砍掉最不赚钱的那一项。',
      },
      {
        good: '先问做得比你大的人，最容易亏在哪里。',
        flat: '先学会看懂自己的账。',
        bad: '先别签长约，把现金留在手上。',
      },
    ],
    2: [
      {
        good: '先问清楚每天要去几小时，再跟家里商量。',
        flat: '先排好家里的时间，再去谈。',
        bad: '先把每周固定的半天空出来，做自己的事。',
      },
    ],
    3: [
      {
        good: '先请两个熟人介绍，再投履历。',
        flat: '先定最低薪水，再去面试。',
        bad: '先接短期的，一边做一边找。',
      },
    ],
    4: [
      {
        good: '最难的那一科，先报名。',
        flat: '先做一份去年的考题，看差在哪里。',
        bad: '先把最弱的那一科补起来。',
      },
    ],
    5: [{ good: '挑一件你最喜欢的先答应。', flat: '一个星期最多两天。', bad: '有人来请，先说想一个星期。' }],
  } satisfies ByJob<Record<Sign, string>[]>,

  /** A post or an own business, by what the chart leans to. */
  boss: {
    any: {
      q: '打工好，还是自己当老板？',
      steady: ['打工，比当老板划算。', '真的想做生意，先留一份固定的收入，有人付钱了再说。'],
      free: ['当老板，比打工赚得多。', '但先有客人，才放下固定的收入。'],
      both: ['两样都行，先当副业试。', '先接一两单收费的。客人肯再来，才值得放手做。'],
    },
    0: {
      q: '打工好，还是自己当老板？',
      steady: ['打工，比当老板划算。', '真的想做生意，先留住正职，有人付钱了再说。'],
      free: ['当老板，比打工赚得多。', '但先有客人再辞职，不要裸辞。'],
      both: ['两样都行，先当副业试。', '先接一两单收费的。客人肯再来，才值得放手做。'],
    },
    1: {
      q: '该继续自己做，还是回去打工？',
      steady: [
        '做得下去，但要有靠山。',
        '单打独斗最吃亏。找一个大客户或一份长期合约来靠，两年还没赚，就回去上班。',
      ],
      free: ['继续自己做。', '比回去打工赚得多。下一步，是把一次性的客人变成长期的。'],
      both: ['两样都行，看赚不赚。', '生意有赚就继续，连着半年没赚，就接一份固定的收入撑着。'],
    },
    2: {
      q: '家里的事怎么安排最省力？',
      steady: ['分好工，照着做。', '把每周固定要做的事列出来，谁能接手，先说好。'],
      free: ['自己安排最顺。', '每天留一段时间，做自己想做的事。'],
      both: ['固定的事分开做，临时的事自己定。', '先试一周，忙不过来就换。'],
    },
    3: {
      q: '找工作好，还是自己当老板？',
      steady: ['先找工作，比当老板划算。', '挑制度清楚的大机构，进去以后再往上升。'],
      free: ['当老板赚得多，但先找工作。', '先有一份收入，边做边找客人，客人够了才出来。'],
      both: ['两样都行，先有收入再说。', '一边找，一边接一两单收费的，哪边先稳就走哪边。'],
    },
    4: {
      q: '跟着学好，还是自己摸索好？',
      steady: ['跟着学，进步快。', '找讲得清楚的老师，跟着练一遍。'],
      free: ['自己摸索，学得快。', '先动手试，卡住再问。'],
      both: ['两样都行。', '先听一遍，再自己做一遍。'],
    },
    5: {
      q: '跟人一起做，还是自己来？',
      steady: ['跟人一起做更顺。', '选分工清楚的事，做好自己那一份。'],
      free: ['自己安排更顺。', '挑喜欢的事，快慢自己定。'],
      both: ['两样都行。', '先试一次，做得开心才继续。'],
    },
  } satisfies ByJob<Record<WorkStyle, [string, string]> & { q: string }>,

  /** Beside the fields that suit the chart. */
  /** What an own business or a small job can be, by the god of the month. A post in a large firm is not one. */
  trades: [
    ['维修', '教练', '顾问', '加盟店'],
    ['代理销售', '活动策划', '运动用品', '中介'],
    ['餐饮', '烘焙', '设计', '内容创作'],
    ['产品设计', '写作', '咨询', '培训'],
    ['贸易', '中介', '市场推广', '代购'],
    ['记账服务', '开店', '仓储', '租赁'],
    ['工程承包', '保安服务', '维修', '清洁服务'],
    ['企业服务', '代办手续', '人力中介', '加盟店'],
    ['程序开发', '数据服务', '市场调查', '咨询'],
    ['补习', '托管和看护', '出版', '培训'],
  ],
  suits: {
    any: {
      steady: '打工比当老板划算，职位越高，赚得越稳。',
      free: '自己作主，或者按成绩拿钱，比领固定薪水赚得多。',
      both: '打工和自己做都行。想创业，先当副业试。',
    },
    1: {
      steady: '生意靠大客户和长期合约来撑，比做散客稳。',
      free: '自己做比领固定薪水赚得多，下面这几样，挑一样能自己收费的来做。',
      both: '自己做、接固定的合约都行，两样各占一半最稳。',
    },
  },
  /** Fields of large firms in a chart that leans to an own business, and the other way round. */
  firmFirst: '这种工作，机会在大机构里。想自己做，先在里面认识客人，再出来接，赚得更多。',
  postFirst: '下面这几样，挑有公司请你的职位，比自己接单稳。',
  /** The step for a strong chart. */
  strong: {
    steady: '去争更高的位置，去接别人不敢接的事',
    free: '去做作品、跑生意、自己开路',
    both: '去做作品、接项目、争位置',
  },
  strongFree: '去学新的、去带人、去做别人不敢做的事',
};

/** Mark an employment example for readers starting a business or looking for work. */
export const atWork = ({ text, work }: { text: string; work?: boolean }, { job }: Reader) =>
  work && (job === 1 || job === 3) ? '拿上班来讲，你会这样。' + text : text;

// Keep the closing mark with its sentence, even when quoted speech spans several sentences.
function sentences(text: string) {
  const lines: string[] = [];
  let start = 0,
    depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if ('“「'.includes(ch)) depth++;
    if ('”」'.includes(ch)) depth--;
    if (
      !depth &&
      (/[。！？]/.test(ch) || ('”」'.includes(ch) && /[。！？]/.test(text[i - 1]!) && text[i + 1] !== '。'))
    ) {
      lines.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < text.length) lines.push(text.slice(start));
  return lines;
}

// A story can mix a useful observation with an example about a customer, even without the workplace flag.
// Keep whole sentences only. Never edit the cached reading or invent a replacement trait.
export function forSituation(person: Person | null, who: Reader & { elder?: boolean }) {
  if (!person) return null;
  const outside =
    /上司|上班|老板|客户|客人|熟客|客源|顾客|开店|公司|同事|主管|薪水|工资|加薪|升职|奖金|加班|办公室|开会|工作|职位|生意|合伙|创业|接单|订单|跳槽|辞职/;
  const keep = (part: Person['core']) => {
    const lines = [part.title, ...sentences(part.text)].filter(
      (s) =>
        s &&
        (!who.elder || !/升职|上司|跳槽|换工作|第一笔钱|孩子|父母/.test(s)) &&
        (!unpaid(who) || !outside.test(s)) &&
        !/可能|多半|传统上|比较容易|较容易|倾向|不代表|不一定|看情况|仅供参考|未必|大方向/.test(s),
    );
    const title = lines.shift() ?? part.why.split('。')[0]!;
    return { ...part, title: title.replace(/。$/, ''), text: lines.join('') };
  };
  return {
    ...person,
    core: keep(person.core),
    single: keep(person.single),
    pair: keep(person.pair),
    money: keep(person.money),
    match: keep(person.match),
  };
}

// The first page names the trade. The deep card owns the list of examples.
function tradeOf(w: Words, god: number, who: Reader) {
  const title = unpaid(who)
    ? [
        '独立带队',
        '策划活动',
        '动手做东西',
        '写作和设计',
        '联络和推广',
        '管账和安排流程',
        '解决难题',
        '组织和协调',
        '研究和分析',
        '教人和照顾人',
      ][god]!
    : selfWords.work[god]![0];
  const jobs = unpaid(who)
    ? [
        ['维修', '带队', '指导', '策划'],
        ['运动', '活动统筹', '演讲', '联络'],
        ['烘焙', '手工', '绘画', '摄影'],
        ['设计', '写作', '辩论', '表演'],
        ['推广', '外语', '采访', '活动策划'],
        ['记账', '统计', '整理资料', '规划预算'],
        ['工程', '机械', '运动训练', '应急处理'],
        ['法律', '行政', '协调', '规划'],
        ['研究', '编程', '数据分析', '心理学'],
        ['教学', '护理', '编辑', '翻译'],
      ][god]!
    : who.job === 1
      ? situation.trades[god]!
      : w.jobs[god]!;
  return { title, jobs };
}

/** What suits this reader, so that the sentence, the fields beside it and the answer about an own business agree. */
function suits({ workGod, workStyle }: import('./reading').Self, { job }: Reader) {
  if (job === 1) return situation.suits[job][workStyle];
  // Steady income, killings and officer name large firms; peers and output name work on one's own.
  if (workStyle === 'free' && workGod >= 5 && workGod <= 7) return situation.firmFirst;
  if (workStyle === 'steady' && workGod <= 4) return situation.postFirst;
  return situation.suits.any[workStyle];
}

export function workCard(
  chart: import('./facts').Chart,
  s: import('./reading').Self,
  w: Words,
  who: Reader,
  direct: boolean,
  own: boolean,
) {
  const trade = tradeOf(w, s.workGod, who);
  const [workTitle, workText] = (direct ? selfWords : w).work[s.workGod]!;
  const branch = chart.pillars[1]!.branch;
  return {
    id: 'me-work',
    title: direct ? trade.title : workTitle,
    text: direct
      ? own || unpaid(who)
        ? []
        : [workText, suits(s, who)]
      : [workText, w.workStyle[s.workStyle]],
    jobs: direct ? trade.jobs : w.jobs[s.workGod]!,
    fields: s.helpElements.map((e) => w.fields[e]!).join(w.lang === 'zh-Hans' ? '；' : '; '),
    why: w.workWhy(w.branch(branch), w.stem(hidden[branch]![0]!), w.gods[s.workGod]!),
  };
}

// The same source of a loss appears in the yearly card and in the ten-year answer.
export function loanRisk({ job }: Reader): [string, string] {
  switch (job) {
    case 0:
      return ['熟人私下借钱', '别动下个月的生活费'];
    case 1:
      return ['替人担保和欠款没收回', '别签担保，先追旧账'];
    case 5:
      return ['家人开口要钱', '先留够自己的生活费'];
    case 2:
      return ['替亲友垫钱', '家用和人情钱分开'];
    case 4:
      return ['帮同学垫钱', '各付各的'];
    default:
      return ['人情借款', '别借出急用的钱'];
  }
}

// Each row follows the same subject as the verdict, then distinguishes an employee,
// a business owner, a retired reader and a student. Other situations keep the general examples.
const moneySteps = {
  good: [
    [
      '跟人一起做事，多拿的那份先存起来。',
      '一起接的单，扣掉成本再分账。',
      '跟家人一起买常用的东西，省下的钱留作家用。',
      '跟同学合买材料，先说好每人用多少。',
    ],
    [
      '朋友介绍的差事，先问清报酬。',
      '熟人介绍新客，谈好介绍费再接单。',
      '朋友带来省钱的消息，先看看自己用不用得上。',
      '同学介绍的活动，先问清能不能减免费用。',
    ],
    [
      '下班后用手艺挣的钱，扣掉材料费再存。',
      '把最拿手的服务单独列价。',
      '会动手做的东西，先用家里现成的材料。',
      '用手边的材料自己做，少买现成的。',
    ],
    [
      '把省时的办法整理出来，谈报酬时用得上。',
      '新点子先问老客户愿不愿意付钱。',
      '换个办法省下的家用，留给想学的东西。',
      '换个办法用旧书，省下的钱留给下学期。',
    ],
    [
      '额外拿到的钱另存，别算进每月的薪水。',
      '多收的一笔先补周转金。',
      '额外进账留作出门走走的旅费。',
      '额外拿到的钱，先留一部分买书。',
    ],
    [
      '发薪日安排自动转账，剩下的才拿来花。',
      '每次收款先扣成本，把结余存进另一个户口。',
      '每月先留够生活费，余钱分开存，别全贴给家里。',
      '生活费一到先存一笔，余下的再按周用。',
    ],
    [
      '接难活前把额外报酬问清楚。',
      '接急单，把赶工的成本也算进去。',
      '先查重复扣款，把多付的钱要回来。',
      '查清楚哪些杂费可以申请退回。',
    ],
    [
      '职责变多时，把薪水一起谈。',
      '多管一项，就在报价里多列一项。',
      '替家里垫的费用，留着单据一起对账。',
      '帮小组买了材料，凭收据把钱收齐。',
    ],
    [
      '把刚学会的本领用在手上的事，记下成果。',
      '把别人做不到的那一步写进报价。',
      '学会自己处理小问题，省下上门费。',
      '学会自己修理常用的小东西，省下维修费。',
    ],
    [
      '看看哪些开支可以报销，别错过期限。',
      '把能折抵的费用逐笔登记。',
      '出门前查清楚哪些地方有长者优惠。',
      '报名之前，先问有没有学生优惠。',
    ],
  ],
  bad: [
    [
      '一起做的事，先问清奖金怎么分。',
      '分成之前把每个人出的成本列清楚。',
      '跟亲友合买前，先问自己用得了多少。',
      '小组买材料，先问清楚费用怎样平分。',
    ],
    null,
    [
      '把每天买饮料和点心的钱加起来看。',
      '小笔杂费也记到账上，月底一起看。',
      '零碎家用分周留好，别动存款。',
      '随手买的零食，月底加起来算一算。',
    ],
    [
      '大件分开换，别让分期款挤在同一个月。',
      '设备要一起换，先换影响交货的。',
      '家里的大件先修，不能用的才换。',
      '电脑和课本都要换，先问哪些能借。',
    ],
    [
      '额外报酬到账前，别先拿薪水补。',
      '尾款没收到，别急着替下一单垫钱。',
      '家人说会还的钱，先别算进生活费。',
      '答应发的补贴还没到，先别花掉生活费。',
    ],
    [
      '把月供和薪水放在一起算，留出余地。',
      '淡月也要付的租金和货款，先留起来。',
      '固定账单先扣好，再决定能帮家里多少。',
      '交通费和住宿费先留够，才排其他活动。',
    ],
    [
      '每次发薪留一点，临时要用就不必借。',
      '留一笔周转金应付临时补货。',
      '临时要用的钱留在随时能取的户口。',
      '留点钱应付临时添购的学习用品。',
    ],
    [
      '收到缴费通知就定提醒，别忙到忘了。',
      '报税和续牌的日期都记进日历。',
      '把每年的缴费单按月份放好。',
      '学费和报名费的截止日期，提前设好提醒。',
    ],
    [
      '报课前先问能不能报销。',
      '算学费时也要算停工的时间。',
      '先试听，再问清材料另收多少钱。',
      '选课时，连教材和考试费一起算。',
    ],
    [
      '垫付的款项没退，先追单据。',
      '旧账没收齐，别继续赊货。',
      '答应给的家用还没来，先按手上的钱安排。',
      '借给同学的钱还没回来，别指望它交学费。',
    ],
  ],
  flat: [
    [
      '约饭前先说好各付各的。',
      '来往的账分开记，别用下一笔抵上一笔。',
      '亲友轮流请客，按自己的预算回礼。',
      '聚餐先问价钱，各自付自己的。',
    ],
    [
      '把礼金从每月薪水里另留出来。',
      '招待费定个上限，别跟家用混在一起。',
      '亲友办喜事，礼金量力而为。',
      '同学一起庆生，凑份子前先定上限。',
    ],
    [
      '按次算的报酬，别拿来供长期账单。',
      '每单都要扣掉工时才知道赚了多少。',
      '偶尔拿到的酬劳，留着添点喜欢的东西。',
      '假期赚来的钱留给下学期，不当固定生活费。',
    ],
    [
      '额外进账先存起来，别当天就花完。',
      '回款先付该付的货款。',
      '多进来一笔，不必马上分给家人。',
      '零用钱到账那天，先把车费分出来。',
    ],
    [
      '发薪后先留存款，再排这个月的花费。',
      '收款后先留货钱，再看能拿走多少。',
      '每月先留一笔备用，剩下的再安排。',
      '先定下学期要存多少，再决定这周花多少。',
    ],
    [
      '靠底薪安排生活，额外的钱另存。',
      '用固定进账付日常开支，别靠临时大单。',
      '日常开支照旧，多出来的留作备用。',
      '每周伙食照预算走，有结余才添文具。',
    ],
    [
      '多做几个钟，先算扣掉车费还剩多少。',
      '工时长的单，摊开算每小时赚多少。',
      '能省下的钱跟要花的力气一起算。',
      '课余帮人做事，先算扣掉交通费还剩多少。',
    ],
    [
      '薪水还没调，先别加月供。',
      '固定进账没增加，别先扩大开支。',
      '先照每月进账过日子，少添固定费用。',
      '生活费没增加，先别添每月扣费的订阅。',
    ],
    [
      '发薪先还利息高的欠款。',
      '把到期的欠款跟应收款排在一起。',
      '旧账逐笔核对，收据先别丢。',
      '整理跟同学互相垫付的账，把差额算清。',
    ],
    [
      '先存应急钱，再考虑长期的安排。',
      '留下周转的钱再决定要不要添设备。',
      '留够日常备用的钱，再考虑长远安排。',
      '留些钱应付临时开支，再安排假期活动。',
    ],
  ],
} as const;

const loveSteps = {
  both: [
    '把休息日空出来，看看彼此的日常合不合。',
    '忙的时候怎么留时间给彼此，趁现在谈。',
    '往后想住得近还是各有空间，趁现在说开。',
    '看看课业忙起来时，还能不能互相照应。',
  ],
  settle: [
    '把平日作息和休假计划摊开来谈。',
    '看看忙季时，彼此还约不约得到时间见面。',
    '先谈往后住哪里，再谈怎么照应家人。',
    '各自毕业后的打算，趁现在谈谈。',
  ],
  meet: [
    '下班后的邀约，有好感再答应，没意思就说清楚。',
    '谈事情时的客气和私下的好感要分清。',
    '在常去的活动里慢慢认识，先把界线讲清楚。',
    '参加感兴趣的社团，先从共同话题聊起。',
  ],
  clash: [
    '忙了一天先歇一歇，别在最累时谈感情。',
    '事情不顺时先缓一缓，别把火气带进感情里。',
    '先听完对方的打算，别替人作决定。',
    '别赶在考试前争个明白，等心静下来再谈。',
  ],
  strain: [
    '看对方忙起来还守不守约。',
    '临时有事要改约，主动说好下次什么时候见。',
    '家人的意见先听着，等自己想清楚再答复。',
    '先顾好课业，别让忽冷忽热的消息牵着走。',
  ],
  some: [
    '下班后聊得来，也要看看平常合不合拍。',
    '分清人情往来和真心关照。',
    '平常散步聊聊天，比热闹场合更能看出心意。',
    '课后聊得投机，也留意对方平常怎样待人。',
  ],
  quiet: [
    '给下班后的生活留点空，不必排满。',
    '忙完手上的事，留点心思给身边的人。',
    '找个平常愿意一起做的消遣，顺其自然。',
    '照自己的步调读书和交朋友。',
  ],
} as const;
const pairSteps = {
  both: [
    '挑个不用加班的晚上一起商量。',
    '避开忙季，把两个人的日子定好。',
    '散步时一起想想今后的安排。',
    '谈谈毕业后两个人的去向。',
  ],
  settle: [
    '两个人先对一对休假表。',
    '忙季的家务怎么分，先谈妥。',
    '把日常开支一起算一遍。',
    '把考试和见面的时间排开。',
  ],
  meet: [
    '下班后的私人饭局，先跟伴侣商量。',
    '生意上的往来和私下见面要分清。',
    '参加兴趣活动时，大方介绍自己的伴侣。',
    '同学之间的玩笑过了头，就当场叫停。',
  ],
  clash: [
    '下班先缓口气再谈。',
    '手上的事忙完再坐下来听对方说。',
    '各自出去走走，回来再谈。',
    '考试前先别争个输赢。',
  ],
  strain: [
    '加班要晚回，提早告诉对方。',
    '临时有事，别让对方一直等。',
    '先听彼此的意见，再听家人的。',
    '复习忙也别忘了回消息。',
  ],
  some: [
    '下班后留点时间说说今天的事。',
    '再忙也留一顿饭给两个人。',
    '一起挑个两个人都喜欢的活动。',
    '课后一起走一段路，聊聊近况。',
  ],
  quiet: [
    '休息日一起做件平常没空做的事。',
    '忙完一天，先听听对方过得怎样。',
    '固定一个早上一起喝茶。',
    '读书和相处的时间分开安排。',
  ],
} as const;
const context = ({ job }: Reader) => (job === 0 ? 0 : job === 1 ? 1 : job === 5 ? 2 : job === 4 ? 3 : null);
export function moneyStep(who: Reader, sign: Sign, god: number, base: string) {
  const steps = moneySteps[sign][god];
  if (!steps) {
    const [source, step] = loanRisk(who);
    return `钱漏在${source}，${step}。`;
  }
  const index = context(who);
  return index === null ? base : steps[index];
}
export function loveStep(who: Reader, kind: keyof typeof loveSteps) {
  const index = context(who);
  if (index === null) return '';
  if (who.love === null)
    return ['下班后再慢慢聊。', '避开最忙的时候谈。', '平时散步时聊两句就好。', '别让感情的事打乱复习计划。'][
      index
    ]!;
  return (who.love ? pairSteps : loveSteps)[kind][index];
}
