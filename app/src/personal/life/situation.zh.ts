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
    0: '排班一出来，挑个休息日一起吃饭。',
    1: '趁生意清淡的那天回去坐坐，别总等忙完才约。',
    4: '考试时间定了，就约好考完哪天一起吃饭。',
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
        '一起做的生意，把各自谈成的订单和负责的环节记下来。',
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
        '跟老客户续约，拿交货记录和成本明细谈报价，双方同意了再签。',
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
        '挑一件有把握解决的难事，先确认时间和人手够不够。',
        '挑一件有把握解决的难事，先确认时间和人手够不够。',
        '难单做得好能赢口碑，先核对成本、人手和交货时间再答复。',
        ['越难越出头', '挑一件拿手的难事，先试最有把握的部分。'],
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
        '想争取大机构的合约，先问清资格和交付要求。',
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
        '选一个方向试做，记下询价和成交的数目再比较。',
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
        '打算调岗或谈薪，先确认申请期限，把做成的事列好，按时提出。',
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
      '选一件小事试新做法，带着结果去找负责人谈。',
      '选一件小事试新做法，带着结果去找负责人谈。',
      '先用一笔订单试新办法，看看花费和回头客的反应再决定。',
      ['新做法先小试，别一次全换', '先改一个步骤，看看是否省事，再跟大家商量。'],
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
  /** Next steps address the same question and keep the same sign within a situation. */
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
        good: '今天就定一个日期，到了就去谈。',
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
        good: '请熟悉这一行的人帮你看履历，再挑合适的岗位投。',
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
        good: '今天就定一个日期，到了就去谈。',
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
        good: '接大单前，跟同行核对人手和分工。',
        flat: '先请两个老客户介绍朋友。',
        bad: '先把每天重复的那件事交给别人。',
      },
      {
        good: '把做成的三个案子整理好，拿去给新客人看。',
        flat: '先问三个客人，他们为什么选你。',
        bad: '客人投诉最多的那一样，先改好。',
      },
      {
        good: '先算出每单成本，再跟新客人谈价。',
        flat: '先看清楚哪一单真的赚钱。',
        bad: '先收回客人欠你的钱。',
      },
      {
        good: '今天就定一个开始的日期。',
        flat: '先订好试做的预算，用完就核对成本和销路。',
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
        good: '拿到时间表就谈好哪几天能去。',
        flat: '先试半天，看看回家来不来得及。',
        bad: '把家里最忙的那一段时间空出来。',
      },
      {
        good: '把有空的时段列给对方挑。',
        flat: '把来回路程算进去，看看一天还剩几小时。',
        bad: '别答应随叫随到，先留好自己的时间。',
      },
      {
        good: '先谈好每周固定休哪两天。',
        flat: '一周先排一天试试看。',
        bad: '有人来问，先把家里忙不过来的那几天说清。',
      },
      {
        good: '先问清楚每天要去几小时，再跟家里商量。',
        flat: '先排好家里的时间，再去谈。',
        bad: '先把每周固定的半天空出来，做自己的事。',
      },
    ],
    3: [
      {
        good: '把做得最好的一件事写到履历开头。',
        flat: '面试时问清试用期过后的待遇。',
        bad: '先问有没有短期空缺，边做边等。',
      },
      {
        good: '挑一家最想去的，直接约面谈。',
        flat: '先把来回车费从薪水里扣掉再比。',
        bad: '先找一份能准时发薪的，别等口头答复。',
      },
      {
        good: '带上自己做过的样本去面试。',
        flat: '答应之前问清每周要上几天班。',
        bad: '先争取一次试工，做得来再谈长久。',
      },
      {
        good: '先请两个熟人介绍，再投履历。',
        flat: '先定最低薪水，再去面试。',
        bad: '先接短期的，一边做一边找。',
      },
    ],
    4: [
      {
        good: '趁读得进去，拿最难的题练一次。',
        flat: '把上回错得最多的那一类重做一遍。',
        bad: '提早一周开练，别留到考前一晚。',
      },
      {
        good: '选一科最想学的，先去听一堂课。',
        flat: '每天做完一小组题，当天就对答案。',
        bad: '看不懂的地方当天就问，别攒到考前。',
      },
      {
        good: '把一直想考的那一门排进日历。',
        flat: '考前按正式时间做完一份卷子。',
        bad: '先练最常考的那一题，做熟再往下走。',
      },
      {
        good: '最难的那一科，先报名。',
        flat: '先做一份去年的考题，看差在哪里。',
        bad: '先把最弱的那一科补起来。',
      },
    ],
    5: [
      { good: '有兴趣的事，趁早把日子定下。', flat: '只答应半天能做完的事。', bad: '别把固定的差事揽下来。' },
      {
        good: '有熟人相邀，挑个方便的日子去。',
        flat: '先去帮一次忙，别排满整个月。',
        bad: '要人天天到场的就推掉。',
      },
      {
        good: '挑个自己熟悉的活动去帮忙。',
        flat: '先问清几点能回家，再答应。',
        bad: '把每个星期都得去的事先推掉。',
      },
      { good: '挑一件你最喜欢的先答应。', flat: '一个星期最多两天。', bad: '有人来请，先说想一个星期。' },
    ],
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
        '找几家能长期合作的客户，算算每月能留下多少，再跟受雇的收入比一比。',
      ],
      free: ['继续自己做。', '比回去打工赚得多。下一步，是把一次性的客人变成长期的。'],
      both: ['两样都行，看赚不赚。', '生意有赚就继续，收入不够应付开销，就考虑找份固定的差事。'],
    },
    2: {
      q: '家里的事怎么安排最省力？',
      steady: ['分好工，照着做。', '把每周固定要做的事列出来，谁能接手，先说好。'],
      free: ['自己安排最顺。', '费力的事放在精神最好的时候做，其余的随时换次序。'],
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
      free: ['先自己试，再找人教。', '动手试过才去问，学得最快。卡住了别硬撑。'],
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
  firmFirst: '这行在大机构里学得到完整的做法。日后想独立接活，先练好本领，自己开拓客源。',
  postFirst: '下面这几样，挑有公司请你的职位，比自己接单稳。',
  /** The step for a strong chart. */
  strong: {
    steady: '去争更高的位置，去接别人不敢接的事',
    free: '去做作品、跑生意、自己开路',
    both: '去做作品、接项目、争位置',
  },
  strongFree: '去学新的、去带人、去做别人不敢做的事',
};

const outside =
  /上司|上班|老板|客户|客人|熟客|客源|顾客|开店|公司|同事|主管|薪水|工资|加薪|升职|奖金|加班|办公室|开会|工作|职位|生意|合伙|创业|接单|订单|跳槽|辞职/;
const early = /升职|上司|跳槽|换工作|第一笔钱|孩子|父母/;
/** Words that make a story wrong for this reader: no work, or an old age. */
const wrongFor = (who: Reader & { elder?: boolean }) => {
  const list = [...(unpaid(who) ? [outside.source] : []), ...(who.elder ? [early.source] : [])];
  return list.length ? new RegExp(list.join('|')) : null;
};

/**
 * Sets one personal paragraph out as a reading: the verdict, what it means, then the scene, announced as an example.
 * Without "比如" a scene reads like a story that starts from nowhere. A scene that does not fit the reader goes as a
 * whole: single sentences taken out of it leave a story that nobody can follow. Never invent a replacement trait.
 */
export function forSituation(person: Person | null, who: Reader & { elder?: boolean }) {
  if (!person) return null;
  const wrong = wrongFor(who);
  const lay = (part: Person['core']) => {
    const scene = (text: string) =>
      !text || wrong?.test(text)
        ? ''
        : (!part.scene ? '' : part.work && (who.job === 1 || who.job === 3) ? '拿上班来讲，' : '比如，') +
          text;
    const title = wrong?.test(part.title) ? part.why.split('。')[0]! : part.title;
    // "You meet such a person, and it goes like this": how it goes is the verdict that the scene shows. The person is a
    // second fact, so it comes last and on its own. As a title it promised an example that never came.
    const [, mate, how] = title.match(/^(你容易遇到.+?的人)，(.+)$/) ?? [];
    // Who fits comes first, then who does not.
    const at = part.text.search(/(会吵|合不来)的，是/);
    const [, other, rest] = at < 0 ? [] : (part.text.slice(at).match(/^.+?的，是(.+?)。(.*)$/s) ?? []);
    const partner = mate ? mate.replace('你容易遇到', '你容易遇到的，是') + '。' : '';
    const lines = [
      scene(at < 0 ? part.text : part.text.slice(0, at)),
      other ? `跟你合不来的，是${other}。${scene(rest!)}` : '',
      partner,
    ].filter(Boolean);
    return { ...part, title: how ?? title, mate: partner, lines, text: lines.join('') };
  };
  return {
    ...person,
    core: lay(person.core),
    single: lay(person.single),
    pair: lay(person.pair),
    money: lay(person.money),
    match: lay(person.match),
  };
}

// The first page names the trade. The deep card owns the list of examples.
function tradeOf(w: Words, god: number, who: Reader) {
  const title = unpaid(who)
    ? [
        '自己带一队人做事',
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
    : who.job === 1 && god === 7
      ? '跟公司和单位打交道、讲规矩的生意'
      : selfWords.work[god]![0];
  const jobs = unpaid(who)
    ? [
        ['教练', '领队', '维修组长', '活动策划'],
        ['运动', '活动统筹', '演讲', '联络'],
        ['烘焙', '手工', '绘画', '摄影'],
        ['设计', '写作', '辩论', '表演'],
        ['推广', '翻译', '采访', '活动策划'],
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
