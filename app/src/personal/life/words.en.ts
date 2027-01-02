// English wording for the BaZi reading. Same meaning as words.zh.ts; not yet reviewed by a practitioner.
import type { Words } from './words.zh';

const stems = [
  'Jia 甲',
  'Yi 乙',
  'Bing 丙',
  'Ding 丁',
  'Wu 戊',
  'Ji 己',
  'Geng 庚',
  'Xin 辛',
  'Ren 壬',
  'Gui 癸',
];
const branches = [
  'Zi 子',
  'Chou 丑',
  'Yin 寅',
  'Mao 卯',
  'Chen 辰',
  'Si 巳',
  'Wu 午',
  'Wei 未',
  'Shen 申',
  'You 酉',
  'Xu 戌',
  'Hai 亥',
];
const seats = ['year pillar', 'month pillar', 'day pillar', 'hour pillar'];
const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const gods = [
  'Peer 比肩',
  'Rob Wealth 劫财',
  'Eating God 食神',
  'Hurting Officer 伤官',
  'Indirect Wealth 偏财',
  'Direct Wealth 正财',
  'Seven Killings 七杀',
  'Direct Officer 正官',
  'Indirect Resource 偏印',
  'Direct Resource 正印',
];
const themes = [
  'Friends and rivals',
  'Ideas and expression',
  'Money and resources',
  'Work and duty',
  'Learning and support',
];
const places = [
  'your roots and elders',
  'work and home surroundings',
  'you and the person closest to you',
  'children and long-term plans',
];
const both = (list: string[]) =>
  list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : (list[0] ?? '');
const month = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' });
const link = {
  clash: 'clashes with',
  harm: 'harms',
  combine: 'pairs with',
  none: 'has no clash, pairing or harm with',
};

export const en: Words = {
  lang: 'en',
  stem: (i) => stems[i]!,
  branch: (i) => branches[i]!,
  pair: (s, b) =>
    `${stems[s]!.slice(0, -2)} ${branches[b]!.slice(0, -2)} ${stems[s]!.slice(-1)}${branches[b]!.slice(-1)}`,
  seats,
  shortSeats: ['Year', 'Month', 'Day', 'Hour'],
  elements,
  gods,
  themes,
  shortThemes: ['Friends', 'Ideas', 'Money', 'Work', 'Learning'],
  animals: [
    'Rat',
    'Ox',
    'Tiger',
    'Rabbit',
    'Dragon',
    'Snake',
    'Horse',
    'Goat',
    'Monkey',
    'Rooster',
    'Dog',
    'Pig',
  ],
  list: both,
  monthName: (m, next) =>
    `${next ? 'the following ' : ''}${month.format(new Date(Date.UTC(2000, m - 1, 1)))}`,

  nature: [
    [
      'You are like a tall tree: once you pick a direction, you grow that way',
      'You have principles and keep your word. To change your mind, someone has to show you why.',
    ],
    [
      'You are like a vine: soft, but hard to break',
      'You find gaps and borrow support. You seem easygoing, yet you hold on to what matters.',
    ],
    [
      'You are like the sun: your warmth is hard to hide',
      'You are direct, generous and good at lifting a room. Being ignored hurts you more than most.',
    ],
    [
      'You are like a lamp: quiet, but you see the details',
      'You notice what others miss. You care about few people, and care deeply.',
    ],
    [
      'You are like a mountain: steady and hard to move',
      'People come to you when they panic. You take your time, but your decisions stay made.',
    ],
    [
      'You are like a field: you can take in almost anything',
      'You look after people and organise things. When you take on too much, you think of yourself last.',
    ],
    [
      'You are like a blade: sharp because it was tested',
      'You want things to be fair and you speak plainly. The harder the task, the more energy you find.',
    ],
    [
      'You are like fine jewellery: refined, and hurt by careless handling',
      'You are sensitive to quality and tact. A passing remark can stay with you for a long time.',
    ],
    [
      'You are like a great river: you keep moving',
      'Your mind is quick and wants to try everything. Doing the same thing forever wears you down.',
    ],
    [
      'You are like rain: quiet, and it reaches everywhere',
      'You are perceptive and feel the mood of a room. You think far more than you say.',
    ],
  ],
  followType: [
    'You rise by joining what already works',
    'Show you something that is going well and you pick it up at once.',
  ],
  followPeriod: {
    0: [
      'More competition',
      'The more people doing the same thing, the smaller your share.',
      'Agree on the split up front.',
    ],
    4: [
      'Too much advice',
      'Conflicting advice can make you miss your chance.',
      'More opinions make it harder to decide.',
    ],
  },
  followReason: 'You quickly pick up how people around you do things.',
  ground: {
    follow:
      'You do best when you go with the tide. In the right place with the right people, you thrive. Going it alone is harder.',
    ownRoots:
      'You have firm ground and rarely need approval to decide. The hard part is hearing a different view.',
    ownLight: 'You have plenty of drive, but you go further when someone stands with you.',
    outRoots:
      'A lot is asked of you, and you can carry it. People think it is easy because you do not say otherwise.',
    outLight: 'You adapt well to what is around you. The risk is forgetting what you want yourself.',
    carried: 'You stand firm because of the people around you. Without them you quickly feel lost.',
    loaded: 'You can take a lot, but you carry more than others do. Hand some of it over.',
  },
  coreWhy: (me, el, command, own, roots) =>
    `Your day master is ${me}, which is ${el}. Your birth month is led by ${command}, which ${own ? 'supports you' : 'does not support you directly'}. ${
      roots.length
        ? `The ${both(roots)} ${roots.length > 1 ? 'hide' : 'hides'} your own element. This is called having roots, so you ${roots.length > 1 ? 'stand firmly by yourself' : 'have some ground to stand on'}.`
        : 'No pillar hides your own element, so surroundings and people matter more to you.'
    }`,

  outer: [
    'Has their own mind and rarely asks for help',
    'Open-handed, loyal and competitive',
    'Easygoing, fun and unhurried',
    'Clever, outspoken and hard to defeat',
    'Generous, flexible and quick to spot a chance',
    'Down to earth, reliable and careful with numbers',
    'Forceful, fast and not to be crossed',
    'Steady, proper and reassuring',
    'A little mysterious, with unusual ideas',
    'Gentle, patient and caring',
  ],
  inner: [
    'You need your own space. Even the closest person cannot decide for you.',
    'You care about winning more than you admit, and dislike being outdone by those closest to you.',
    'You want comfort and ease. A good meal and a good talk are enough.',
    'You expect a lot of people close to you. When something looks wrong, you have to say it.',
    'You like variety. When life is too fixed, you want to get out.',
    'You need security. You relax once money and daily life are settled.',
    'You are strict with yourself. Even at home, your mind keeps rushing.',
    'You take promises seriously. One you did not keep stays on your mind.',
    'You often need time alone. When you think too much, others find it hard to reach you.',
    'You need to be understood. That matters more to you than being helped.',
  ],
  faceSame: 'You are much the same inside and out. What people see is roughly who you are.',
  faceApart: 'People who barely know you and people who live with you may describe two different persons.',
  faceWhy: (top, g1, branch, main, g2) =>
    `The top of your month pillar, ${top}, is ${g1}. Outsiders notice it first. Your day branch, ${branch}, is led by ${main}, which is ${g2} and stands for your private side.`,

  pull: {
    '01': [
      'Wanting to belong, and wanting your own path',
      'You like company and also want to make something of your own. Hiding ideas to fit in slowly wears you down.',
      'Say your idea first, then ask who wants to join.',
    ],
    '02': [
      'Loyal to friends, and realistic too',
      'You are generous but you keep count. When someone takes advantage, you say nothing and remember it.',
      'Agree on money and tasks at the start.',
    ],
    '03': [
      'Wanting freedom, yet unable to drop a duty',
      'You dislike being managed. But when a job lands on you, you do it well. In time it feels as if everyone leans on you.',
      'Before accepting a task, ask which parts you may decide.',
    ],
    '04': [
      'Independent, yet in need of backing',
      'You are used to coping alone, but you only open up when someone supports you. If you do not say so, nobody knows.',
      'Say “I need your help” instead of waiting for people to guess.',
    ],
    '12': [
      'Doing what you love, and wanting results',
      'You have ideas and think about what they can bring. It is hard to keep going without any return.',
      'Set one small goal for what you love, so you can see progress.',
    ],
    '13': [
      'Wanting to speak up without breaking the rules',
      'You see what is unreasonable but do not want a scene. Held in too long, it bursts out at once.',
      'Raise small issues early, one at a time.',
    ],
    '14': [
      'A deep thinker who can also explain',
      'You learn fast and express it well. But you keep studying and polishing, and never show it.',
      'Show it to someone when it is 70% ready.',
    ],
    '23': [
      'Wanting results, and taking responsibility',
      'You want to do it well and see the reward. People find you capable, but you rarely rest.',
      'Keep half a day each week without work or accounts.',
    ],
    '24': [
      'Wanting security, and wanting to learn more',
      'You want to be ready before you act, and worry that waiting will cost you the chance.',
      'Give your preparation an end date.',
    ],
    '34': [
      'Reliable, but often waiting for instructions',
      'You learn the rules first and then do it properly. You can be counted on, but you tend to wait for others to speak.',
      'When you see a better way, try one small step, then ask.',
    ],
  },
  share: (t, n) => `“${t}” is ${n}%`,
  pullWhy: (a, b) =>
    `In your chart, ${a} and ${b}. These are your two strongest areas, so they often pull against each other.`,

  stress: [
    [
      'You tough it out first, then lose your temper',
      'What angers you is often not the problem itself, but feeling that nobody is on your side.',
    ],
    ['You talk more, and more sharply', 'You often regret it later, though most of it was true.'],
    [
      'You try to hold everything yourself',
      'Money, time and details: you relax only after checking them all.',
    ],
    ['You do more and say less', 'People think you are fine and hand you a little more.'],
    ['You withdraw to think', 'You go quiet until it is clear, and others may think you do not care.'],
  ],
  ease: {
    follow: ['A change of scene helps you unwind.', 'Doing everything by yourself wears you out most.'],
    strong: [
      'Move, make something, talk to someone. You recover faster when you let energy out.',
      'Your chart has plenty of support, so tradition suggests releasing: using your energy.',
    ],
    weak: [
      'Sleep first, then find someone you trust. Recover your strength before you decide.',
      'Your chart has little support, so tradition suggests filling up: getting support first.',
    ],
    even: [
      'Pause and make two piles: what truly needs you, and what others can do.',
      'Support and pressure are about equal in your chart, so sort out priorities first.',
    ],
  },
  stressWhy: (a, ease) =>
    `In your chart, ${a}. It is your strongest area, so you reach for it under stress. ${ease}`,
  blind: [
    [
      'You are not used to talking things over',
      'Asking someone is never your first reaction. By the time you do, you are already tired.',
      'Talk to one person for ten minutes before you act.',
    ],
    [
      'You keep your thoughts inside',
      'You assume people can tell, but they cannot. Many misunderstandings start here.',
      'End a talk with “what I really think is…”.',
    ],
    [
      'You forget to count for yourself',
      'You think of the cost last. You can earn, you just do not plan for yourself first.',
      'Ask how much money and time it takes before you say yes.',
    ],
    [
      'Too many rules make you want to escape',
      'You want freedom. The price is that some things wait until the last moment.',
      'For anything important, agree on a date with someone.',
    ],
    [
      'You are not used to asking for help',
      'You would rather try alone than bother anyone. One question could save a long detour.',
      'When you learn something new, find someone who has done it.',
    ],
  ],
  blindWhy: (a) =>
    `In your chart, ${a}. It is your smallest area. That does not mean you lack the ability, only that you do not think of it first.`,

  types: [
    [
      'the self-made type',
      'You stand on your own feet. Whatever your family gives, you end up on your own road.',
      'Watch out for doing everything alone and forgetting to borrow strength.',
    ],
    [
      'the bold type',
      'You dare to push and compete. Rivals give you energy.',
      'Watch out for staking money and friendships on an impulse.',
    ],
    [
      'the easy-fortune type',
      'You live by skill, words and goodwill, without fighting too hard.',
      'Watch out for getting so comfortable that your talent sits idle.',
    ],
    [
      'the talented type',
      'Quick, outspoken and inventive, you turn old things into new ones.',
      'Watch out for offending people, especially those above you.',
    ],
    [
      'the opportunity finder',
      'You know many people and earn where others do not look.',
      'Watch out for spreading yourself too thin.',
    ],
    [
      'the steady builder',
      'You reap what you sow, and get steadier with time.',
      'Watch out for being too careful to act when it counts.',
    ],
    [
      'the heavy lifter',
      'The greater the pressure, the more your ability shows.',
      'Watch out for being too hard on yourself and tiring those around you.',
    ],
    [
      'the responsible type',
      'Orderly and trustworthy, you do well building a place over time.',
      'Watch out for living by others’ expectations.',
    ],
    [
      'the specialist',
      'Your ideas are unusual. Once you go deep, few can catch up.',
      'Watch out for overthinking and shutting yourself in.',
    ],
    [
      'the well-supported type',
      'You learn well and often meet people willing to teach or help.',
      'Watch out for leaning on others and putting off your own decisions.',
    ],
  ],
  typeName: (g, peer) =>
    peer
      ? {
          salary: 'Prosperity pattern 建禄格',
          blade: 'Month Blade pattern 月刃格',
          peer: 'Month Peer pattern 月劫格',
        }[peer]
      : `${gods[g]!.slice(0, -3)} pattern ${gods[g]!.slice(-2)}格`,
  typeRival: (level) => ` (some practitioners say ${level})`,
  helpRival: (mine, other, els) =>
    `Practitioners read your chart in two ways. Those who call it ${other} choose ${both(els)} instead. This page keeps to ${mine}.`,
  typeTitle: (_name, title) => `${title[0]!.toUpperCase()}${title.slice(1)}`,
  levels: { follow: 'going along', strong: 'strong', weak: 'gentle', even: 'balanced' },
  typeLine: (me, el, level, name) => `${me} ${el} day master, ${level}, ${name}`,
  typeWhy: (branch, stem, shown, g, name) =>
    `The chart type starts from the birth month. In ${branch}, ${shown ? `${stem} also appears on top of a pillar` : `${stem} leads`}. For you it is ${g}, which gives the ${name}.`,
  levelWhy: (side, level, firm) =>
    level === 'follow'
      ? `Going along suits you. Support accounts for ${side}%. Neither the day nor the hour branch has a root. Some practitioners read this the other way.`
      : `About ${side}% of your chart supports you. That share and any roots in the day or hour branch make it ${en.levels[level]}. ${firm ? 'The stricter month method agrees.' : 'Some practitioners may judge it the other way.'}`,

  work: [
    ['Work with your own clear area suits you', 'Friction starts when nobody knows who decides.'],
    ['Fast, competitive work on the move suits you', 'What you accept out of loyalty may become a burden.'],
    [
      'Work built slowly on craft, service or content suits you',
      'A rushed place takes the flavour out of what you do.',
    ],
    [
      'Creative work where you improve things and speak up suits you',
      'It is hard for you when a boss only wants obedience.',
    ],
    [
      'Varied work, finding clients and resources, suits you',
      'With too many chances, you may only start each one.',
    ],
    ['Careful, trusted, long-term work suits you', 'Playing safe, you may miss the time to negotiate.'],
    ['Challenging work that needs quick solutions suits you', 'You may treat everything as urgent.'],
    [
      'Work with clear rules and duties suits you',
      'You may adopt others’ standards and forget to ask what you want.',
    ],
    ['Research, specialist or independent work suits you', 'Unusual ideas need extra effort to explain.'],
    [
      'Teaching, caring or organising knowledge suits you',
      'Used to being guided, you may hesitate to decide alone.',
    ],
  ],
  jobs: [
    ['Technician', 'Coach', 'Independent consultant', 'Shop manager'],
    ['Sales', 'Business development', 'Sports', 'Events'],
    ['Food and drink', 'Teaching', 'Design', 'Content creation'],
    ['Product design', 'Writing', 'Law', 'Training'],
    ['Trading', 'Agency work', 'Marketing', 'Purchasing'],
    ['Accounting', 'Finance', 'Running a shop', 'Administration'],
    ['Project management', 'Engineering', 'Enforcement or security', 'Emergency care'],
    ['Civil service', 'Banking', 'Human resources', 'Management'],
    ['Research', 'Software', 'Data analysis', 'Counselling'],
    ['Teacher', 'Nursing', 'Publishing', 'Libraries and archives'],
  ],
  workStyle: {
    steady: 'Working in an organised place comes easier to you than starting a business.',
    free: 'You have more energy when you decide for yourself or are paid by results.',
    both: 'Employment and self-employment both suit you. It depends on whether you want security or freedom.',
  },
  fields: [
    'education, gardening, woodwork, textiles',
    'food, electronics, media, lighting',
    'property, building, farming, storage',
    'finance, machinery, law, jewellery',
    'logistics, trade, travel, seafood',
  ],
  workWhy: (branch, main, g) =>
    `The month pillar stands for work and surroundings. Your month branch, ${branch}, is led by ${main}, which is ${g}.`,

  money: {
    open: [
      'You are open about money and see chances',
      'Money mostly comes from going after it: clients, deals and opportunities. You earn fast and spend fast.',
    ],
    inside: [
      'You can earn, but rarely bring it up',
      'Money mostly comes slowly from doing things well. Remember to discuss your pay afterwards.',
    ],
    none: [
      'Money is seldom what drives you',
      'Money mostly follows duty, interest or trust, not from chasing it directly.',
    ],
  },
  keep: {
    friends:
      'Keeping it is about people. Put loans, partnerships and guarantees in writing, and lend only what you can afford to lose.',
    chase:
      'Keeping it is about size. There seem to be many chances, but do not outgrow your strength. Clear debts before expanding.',
    steady: 'Keeping it is about habit. Save a fixed sum automatically on payday, then spend the rest.',
  },
  moneyWhy: (el, mode, at) =>
    `For you, ${el} stands for money. ${mode === 'open' ? `It shows on top of the ${both(at)}, where others can see it.` : mode === 'inside' ? `It does not show on top and only hides in the ${both(at)}.` : 'It does not appear in your chart.'} The advice on keeping money looks at how much of your own element there is and how strong you are.`,

  need: [
    'You need someone who walks beside you and respects your space',
    'You need someone who gets what you say and can take a joke',
    'You need someone practical who does what they say',
    'You need someone responsible who does not keep controlling you',
    'You need someone willing to listen at your pace',
  ],
  close: {
    clash:
      'You and those close to you often move at different speeds: one wants to hurry, the other to wait.',
    harm: 'When you feel hurt, you do not say so at once. The other person often finds out later.',
    combine: 'You click easily with those close to you, and may treat their problems as your own.',
    none: 'Your relationships are fairly even. How you treat each other day to day decides most of it.',
  },
  loveYears: (years) =>
    `Traditionally, ${years} ${years.includes('and') ? 'are' : 'is'} better for settling or repairing a relationship.`,
  linkWords: { clash: 'clash', harm: 'harm', combine: 'pairing', none: 'no special link' },
  loveWhy: (branch, g, kind, seat, other) =>
    `The day branch stands for you and your partner. Yours, ${branch}, is led by ${g}. ${kind === 'none' ? 'It has no clash, pairing or harm with the other branches.' : `It ${link[kind]} ${other} in the ${seat}.`} Suitable years are judged by the partner star, a pairing with the day branch, and the red phoenix, joy and peach blossom years.`,

  home: [
    'You learned to manage by yourself early, and friends shaped you deeply',
    'You had your own ideas early and dared to say them',
    'You learned early what money and reality mean',
    'Your family expected a lot, so you grew up early',
    'Your family valued learning or care, and you knew someone was behind you',
  ],
  parents: {
    clash:
      'You and your parents often see things differently. A little distance can bring you closer. On big matters, listen to the end first.',
    harm: 'Care between you and your parents often goes unsaid. Clear up small misunderstandings early.',
    combine: 'You and your parents are close, and their opinion weighs heavily with you.',
    none: 'You and your parents each have your own pace. Regular contact keeps you from drifting apart.',
  },
  homeWhy: (branch, main, g, m, kind) =>
    `The year pillar stands for childhood and elders, the month pillar for parents and upbringing. Your year branch, ${branch}, is led by ${main}, which is ${g}. It ${link[kind]} your month branch, ${m}.`,

  later: [
    'Children or juniors are more like friends to you and dislike control',
    'Children or juniors are full of ideas and bring you joy',
    'You plan money early for your children or later life',
    'You expect a lot from children or juniors, and worry about them',
    'Children or juniors are considerate, and later you enjoy quiet learning',
  ],
  laterText: 'If you have no children, read this as the younger people you guide, or your own later years.',
  laterWhy: (branch, main, g) =>
    `The hour pillar stands for children and later life. Your hour branch, ${branch}, is led by ${main}, which is ${g}.`,

  helpTitle: (els) => `${both(els)} help${els.length > 1 ? '' : 's'} you most`,
  helpText: (level) =>
    ({
      follow: 'You thrive where the work and the people suit you.',
      strong: 'You have enough strength of your own. Use it: make things and turn them into results.',
      weak: 'You do not have much strength to spare. Fill up first: learn, and stay near people who support you.',
      even: 'You are balanced overall. Just add to your smallest area.',
    })[level],
  helpOpen: 'The stricter method does not confirm this reading, so treat it as an estimate.',
  helpWhy: (side, level, els) =>
    level === 'follow'
      ? `Going along with the strongest influence points to ${both(els)}.`
      : `About ${side}% of your chart supports you. Counting roots too, the chart is ${en.levels[level]}, so ${both(els)} ${els.length > 1 ? 'are' : 'is'} chosen. Practitioners call this the useful god (用神) and the favourable god (喜神).`,
  guideTitle: (animals) => `Traditionally, people born in the years of the ${both(animals)} tend to help you`,
  guideText: [
    'Your real helpers are often companions willing to work with you.',
    'Your real helpers are often people who enjoy your ideas.',
    'Your real helpers are often people who handle money well.',
    'Your real helpers are often people with experience and position.',
    'Your real helpers are often elders or teachers willing to guide you.',
  ],
  guideWhy: (me, list) =>
    `For the day master ${me}, the Heavenly Noble (天乙贵人) sits in ${both(list)}. The second sentence follows from your helpful elements.`,

  body: [
    'the liver, eyes and tendons',
    'the heart, circulation and sleep',
    'the stomach and digestion',
    'the lungs, airways and skin',
    'the kidneys, lower back, bones and ears',
  ],
  careHeavy: [
    'Avoid late nights, stretch often, and take a walk when you are angry.',
    'Put the phone away early and go easy on strong tea and coffee.',
    'Eat at regular times, less sweet and oily food, and walk ten minutes after meals.',
    'Spend time in fresh air and keep warm when the weather changes.',
    'Sit less, look after your lower back, and do not delay going to the toilet.',
  ],
  careLight: [
    'Look into the distance and at greenery each day to rest your eyes.',
    'Do some exercise that raises your heartbeat, starting gently.',
    'Do not work on an empty stomach. Have a warm breakfast.',
    'Practise slow, deep breathing a few times a day.',
    'Drink water regularly and slow down after dark.',
  ],
  vigour: {
    follow: ['You have energy when things go smoothly', 'Forcing something through tires you quickly.'],
    deep: [
      'Your base is solid and you recover fairly quickly',
      'Because you can take a lot, you may overlook small complaints.',
    ],
    even: [
      'Your base is average and depends on how you live',
      'With regular hours, you feel clearly better.',
    ],
    light: [
      'Your base is light, so spend your energy with care',
      'Building up slowly suits you better than one big push.',
    ],
  },
  healthText: (heavy, light) => `Traditionally, take extra care of ${heavy}, and keep an eye on ${light}.`,
  lifespan:
    'And how long will you live? Old books judge vitality by “roots”, but no method can tell how long anyone lives, so no age is given here.',
  healthNote:
    'This part is for reference and entertainment only. It is not a diagnosis. If you feel unwell, see a doctor, and keep your yearly check-ups.',
  healthWhy: (heavy, light, roots) =>
    `Tradition links Wood to the liver, Fire to the heart, Earth to digestion, Metal to the lungs and Water to the kidneys. Your chart has the most ${heavy} and the least ${light}. Vitality looks at how many pillars root your own element. You have ${roots}.`,

  luck: [
    [
      'green and teal',
      'east',
      'Keep a living plant where you often sit, and look after it.',
      'Walk every morning, or learn something new.',
    ],
    [
      'red and orange',
      'south',
      'Fix the lights, open the curtains and let the sun in.',
      'Greet people first and tell one person your idea.',
    ],
    [
      'yellow and beige',
      'the centre of the home',
      'Clear the floor and table first, and keep walkways free.',
      'Eat and sleep at the same time, and do what you promised on time.',
    ],
    [
      'white and metallic',
      'west',
      'Throw out broken and unused things. Repair locks and taps.',
      'Tidy money and papers weekly, and practise saying no once.',
    ],
    [
      'blue and black',
      'north',
      'Keep the bathroom and kitchen dry, and fix leaks at once.',
      'Keep some quiet time, and walk near water.',
    ],
  ],
  luckTitle: 'To shift your luck, start with small things',
  luckRow: (el, color, way) => `${el}: ${color}, ${way}`,
  luckNote: 'Treat these as daily habits. Do not spend money on them or buy any lucky items.',
  luckWhy: (els) =>
    `Based on your helpful ${both(els)}, matched to traditional colours, directions and habits. These are folk beliefs without scientific proof.`,

  situations: ['Employed', 'In business', 'Raising children', 'Job hunting', 'Studying', 'Retired'],
  loves: ['Single', 'With a partner'],
  advice: [
    [
      'Find one thing you can fully own, and agree on its limits with your boss.',
      'Put one improvement on a single page and hand it to the person who decides.',
      'Write down what you saved or earned for the company. Use it when you discuss pay.',
      'List your tasks and ask your boss which three matter most. Park the rest.',
      'Do not wait until you are ready. Take a small project and learn on the way.',
    ],
    [
      'Before a partnership, write down money, work and how to leave.',
      'Push one product first. Sell ten, then think of the second.',
      'Check cash on a fixed day each week, not turnover.',
      'You will want to run everything. Hand over one daily task first.',
      'Find someone who has run the same business and ask them once a month.',
    ],
    [
      'Keep two hours a week for yourself. Let family take over, with no explanation.',
      'Do something with your child that you enjoy too. It need not be useful.',
      'Split home spending into needs and wants, and look at it together.',
      'Not everything needs full marks. Pick one thing today and settle for sixty.',
      'Ask a parent whose child is a few years older. It beats searching all night.',
    ],
    [
      'Ask people you know to introduce you, not only job sites.',
      'Prepare one piece of work or story you can tell in three minutes.',
      'Set your lowest salary before the interview, not during it.',
      'You tend to look only for security. Apply for one or two jobs you truly want.',
      'Stop polishing your résumé. Send three today.',
    ],
    [
      'Study regularly with one or two classmates. It works better than struggling alone.',
      'After each chapter, explain it to someone. If you cannot, you have not got it yet.',
      'See which subjects matter most and put your time there first.',
      'You will overfill your schedule. Leave one hour empty every day.',
      'Do not only read. For every hour, do twenty minutes of exercises.',
    ],
    [
      'Meet old friends on a fixed day. It gives life more energy.',
      'Teach your skill to a young person.',
      'Split money into daily use, emergencies and things you want to do.',
      'You like being needed. Take on one small duty, not everything.',
      'Take a class in something you have never studied.',
    ],
  ],
  nowTheme: [
    'In this decade, the people around you matter a great deal.',
    'In this decade, you strongly want to express and change things.',
    'In this decade, money takes up much of your energy.',
    'In this decade, your responsibilities are growing.',
    'This decade is a good time to learn and recharge.',
  ],
  loveAdvice: [
    {
      clash: 'With someone new, see first whether you feel at ease. Do not rush to settle.',
      harm: 'If something feels wrong, say it gently the first time.',
      combine: 'You get involved quickly. Watch for three months before deciding how much to give.',
      none: 'You are likely to meet someone in daily life. Join one regular activity.',
    },
    {
      clash: 'You move at different speeds. Raise big matters a week ahead, not on the day.',
      harm: 'Do not store up hurt. Find a time each week to clear the air.',
      combine: 'You understand each other well, but keep some time for yourselves.',
      none: 'Everyday care keeps you close. Share one regular meal.',
    },
  ],
  nowWhy: (decade, t, share) =>
    `${decade ? `You are in the ${decade} decade. ` : ''}The strongest area in your chart is ${t}, at ${share}%, so the advice starts there.`,

  decade: [
    [
      'A decade of moving forward with others',
      'People around you matter a lot. More chances to work together, and more comparison too.',
      'Agree first who does what and who decides.',
    ],
    [
      'A decade of making your ideas real',
      'You have more to say and do. A good time to start your own work or a new path.',
      'Finish one thing before starting the next.',
    ],
    [
      'A decade busy with money and resources',
      'Earning, spending and managing all increase. You care more about what you hold.',
      'Check regularly where the money goes.',
    ],
    [
      'A decade of more weight and more notice',
      'Duties grow and people expect more. Done well, your position gets firmer.',
      'Agree on limits before taking on something new.',
    ],
    [
      'A decade to slow down, learn and be supported',
      'Good for study or preparing a change. You are more likely to meet people who teach you.',
      'If you do not know, ask early.',
    ],
  ],
  before: [
    'Before the first decade',
    'Traditionally the ten-year periods have not started in early childhood, so look at each year.',
  ],
  turnLabels: { past: 'The last decade', now: 'This decade', next: 'The next decade' },
  turn: {
    same: (t) => `The theme is still ${t.toLowerCase()}. What you learned last decade starts to pay off.`,
    low: (t) =>
      `${t} is one of your smaller areas, and this decade keeps pushing you to learn it. It feels hard, but you grow most here.`,
    mid: (t) => `${t} is familiar to you. This decade gives you more chances to use it.`,
    high: (t) =>
      `${t} is already a strong area, and this decade adds more. People notice your ability, and it is easy to overdo it.`,
  },
  turnWhy: (label, word, t, share) =>
    `${label} is ${word}, which brings ${t.toLowerCase()}. You had ${share}% of it. `,
  year: [
    ['More contact with friends and colleagues', 'More chances to work together, and to compare yourselves.'],
    ['A good year to start something new', 'You have more ideas and want them to be seen.'],
    [
      'A year of more money in and out',
      'Income and spending may both change. A good time to rearrange them.',
    ],
    ['A year of higher demands at work', 'More tasks and rules, and good work is noticed more easily.'],
    ['A good year to learn and rest', 'You can slow down and strengthen the basics.'],
  ],
  yearName: (y) => `${y}`,
  places,
  clash: [
    'Family roots or elders may need more of you',
    'Your work or home may change',
    'More change between you and those close to you',
    'Long-term plans may need rethinking',
  ],
  combine: [
    'Closer to elders and old friends',
    'Easier to find partners at work',
    'Closer to someone important',
    'Long-term plans are easier to agree on',
  ],
  clashText: 'Existing plans are more easily disrupted.',
  combineText: 'A better year to talk things through.',
  clashTip: 'Leave extra time for big decisions. Do not rush.',
  combineTip: 'Reach out to people you want to work or make up with.',
  calmTip: 'Just keep your usual pace.',
  tags: { clash: 'Change', combine: 'Closer', decade: 'New decade' },
  stemWhy: (me, mine, stem, it, t) =>
    `Your day master is ${me}, which is ${mine}. ${stem} is ${it}. ${[`It is the same element as you`, `${mine} feeds ${it}`, `${mine} controls ${it}`, `${it} controls ${mine}`, `${it} feeds ${mine}`][t]}, which tradition reads as ${themes[t]!.toLowerCase()}.`,
  decadeWhy: (word) => `From here your ten-year pillar changes to ${word}.`,
  yearWhy: (y, word) => `${y} is a ${word} year.`,
  linkWhy: (b, seat, other, kind) =>
    `${b} and ${other} in your ${seats[seat]} ${kind === 'clash' ? 'are opposites, called a clash (冲)' : 'form a pair, called a combination (合)'}. This pillar stands for ${places[seat]}.`,
  liChun: 'A BaZi year starts at Li Chun, around 4 February.',

  tools: {
    years: 'Compare years',
    months: 'Month by month',
    shares: 'Five areas',
    topic: 'Find years',
    part: 'Personal reading',
    yearsTitle: (y) => `${y} deserves the most attention`,
    yearsCalm: 'These years look fairly calm',
    yearsSay: (y, title) => `Of these years, ${y} deserves the most attention: ${title}.`,
    yearsCalmSay: 'None of these years stands out. Just keep your usual pace.',
    yearsWhy:
      'Each year is compared with your four pillars. A year that starts a new decade counts most, then years that clash or pair with your pillars.',
    monthsTitle: (y, a, b) => `${y}: more change in ${a}, good talks in ${b}`,
    monthsSay: (y, a, b) =>
      `Looking at ${y} in twelve months, ${a} brings more change, so do not rush anything important. ${b[0]!.toUpperCase()}${b.slice(1)} is better for talking things through.`,
    monthsWhy: (day, a, b) =>
      `Your day branch is ${day}. ${a[0]!.toUpperCase()}${a.slice(1)} clashes with it and ${b} pairs with it. Each month here starts around the 5th.`,
    sharesTitle: (t) => `Your strongest area is ${t.toLowerCase()}`,
    sharesSay: (a, x, z, y) =>
      `${a} takes the largest share of your chart, about ${x}%. ${z} takes the smallest, about ${y}%.`,
    sharesWhy:
      'Every character in the four pillars earns points, the birth month counts double, and the points are added up in five areas. A small share is not bad, only less visible.',
    topicTitle: (t, years) => (years ? `${t}: ${years}` : `${t}: none stands out in the coming years`),
    topics: {
      love: 'Years for closeness',
      money: 'Years with more money movement',
      work: 'Years with higher demands at work',
      study: 'Years for learning and rest',
    },
    followStudy: [
      'Years when choosing what to study gets harder',
      'Too much advice can make you switch courses halfway through.',
    ],
    topicSay: {
      love: 'These years carry more relationship signs and are better for settling or repairing one. That is no promise of marriage.',
      money: 'These years bring your money element. Income and spending may both change.',
      work: 'These years bring your duty element. Good work is noticed more easily.',
      study: 'These years bring your support element and suit study and rest.',
    },
    topicWhy: 'Ten years are compared one by one with your four pillars, and the matching years are listed.',
  },
  ai: {
    greet: (name, next) =>
      `Hello ${name}. Your chart is ready. ${next ? `Your next clear turning point is ${next.when}: ${next.title}. ` : ''}What would you like to talk about first?`,
    left: (points) => `${points} free points`,
    timeLeft: (time) => `${time} left`,
    mute: 'Mute',
    unmute: 'Unmute',
    notice: 'AI can be wrong. It receives your words and the calculated pillars, not your name or birthday.',
    more: 'What does the AI receive?',
    privacy:
      'The AI receives what you type, your voice during a call, and your calculated pillars and reading. An outside AI company processes them. If you ask about two people, it also receives your relationship and the calculated comparison. This page does not send anyone’s name, birthday or place of birth, but the four pillars can reveal the approximate time of birth. The conversation is not saved and is gone when you close this page. You do not need an account: every browser has 100 free points. A typed question usually takes a few points, and a minute of talking about 35. The points belong to a random number that has nothing to do with your BaZi data, so clearing your data does not start them again.',
    closed: {
      unavailable: 'The AI is not available now. The ready questions above still work.',
      offline: 'You are offline, so the AI is not available. The ready questions above still work.',
    },
    log: 'Conversation with the AI',
    box: 'Ask the AI',
    childHint: 'Example: How can I help my child learn?',
    teenHint: 'Example: How can I study more effectively?',
    parentGreet: 'Hello. Your child’s chart is ready. What would you like to ask first?',
    parentThinking: 'Reading the child’s chart',
    parentHello: 'Hello. I can explain your child’s BaZi. What would you like to know?',
    hint: 'Example: change jobs next year?',
    send: 'Ask',
    thinking: 'The AI is reading your chart',
    made: 'Saved with the cards on the page',
    call: 'Talk to the AI',
    callName: 'Call with the AI',
    hangUp: 'Hang up',
    hello:
      'Hello, I am the voice assistant here, and I can explain your BaZi. What would you like to know most?',
    phases: {
      connecting: 'Connecting',
      listening: 'Listening',
      thinking: 'Reading your chart',
      speaking: 'Speaking',
    },
    trouble: {
      RELOAD: 'This page changed in the meantime. Please try again.',
      NO_CREDIT: 'The AI points are used up. The ready questions still work and need no points.',
      FREE_LIMIT:
        'Too many devices on this network got free points today. Please try tomorrow, or use another network.',
      FREE_USED_UP:
        'The free points for this month have all been given out. There will be more next month. The ready questions still work.',
      VOICE_CREDIT: 'The points left are not enough for a minute of talking. You can still type.',
      BUSY: 'Too many requests right now. Please try again shortly.',
      VOICE_LIMIT:
        'The call ended: the time or credit reached its limit, or the AI was switched off for now.',
      NOT_FOUND: 'The call has ended. Please call again.',
      OTHER: 'That did not work. Please try again.',
      lost: 'The call dropped. Check your connection and call again.',
      noMic: 'No microphone was found. You can type instead.',
      micDenied: 'The microphone is not allowed. Allow it in your browser settings, or type instead.',
    },
  },

  questions: {
    compare: (years) => `Compare ${years}`,
    one: (year) => `How is ${year}?`,
    next3: 'Which of the next three years matters most?',
    months: (y) => `How is each month of ${y}?`,
    shares: 'Where does my energy go?',
    love: 'Which years are good for love?',
    money: 'Which years move my money?',
    work: 'Which years are demanding at work?',
    study: 'Which years are good for study?',
  },

  pairKinds: [
    'Partner',
    'Child',
    'Parent',
    'Friend',
    'Colleague',
    'Other family',
    'Sibling',
    'Classmate',
    'Grandparent',
  ],
  pairStem: [
    [
      'Alike in thinking, and both reluctant to give in',
      'You get along well in talk. When you disagree, let one person finish first.',
    ],
    ['You are usually the one who takes care', 'You give a lot. Say so when you are tired.'],
    ['You tend to take the lead', 'You like to arrange everything. Ask them once more before deciding.'],
    ['They push you forward', 'With them, you ask more of yourself, and sometimes feel the pressure.'],
    ['They often support you', 'With them, you feel at ease. Remember to give something back.'],
  ],
  pairCombine:
    'Your day masters form one of the traditional five combinations. You are easily drawn to each other, and may change yourselves for each other.',
  pairFrom: (name, t) =>
    `From ${name}’s side: ${['they feel you are the same kind of person.', 'they are usually the one who takes care of you.', 'they tend to take the lead.', 'they feel you push them forward.', 'they feel you often support them.'][t]}`,
  pairCoreWhy: (a, b, name, t1, t2) =>
    `Your day master is ${a} and ${name}’s is ${b}. To you, they stand for ${t1.toLowerCase()}. To them, you stand for ${t2.toLowerCase()}.`,
  pairDay: {
    same: [
      'Very similar habits',
      'You also get tired at the same time. Take turns to rest instead of pushing on together.',
    ],
    clash: [
      'Different daily rhythms',
      'One hurries, one waits. Raise important things early, not on the day.',
    ],
    combine: [
      'Your rhythms match easily',
      'You understand much without words. Still, say the important things aloud.',
    ],
    harm: [
      'Small hurts tend to stay inside',
      'It looks fine, but it is not. Set a time each week to clear up small things.',
    ],
    none: [
      'Your rhythm depends on practice',
      'No special match and no special clash. You two decide how you live together.',
    ],
  },
  pairDayWhy: (a, b, kind) =>
    `The day branch stands for you and your partner. Yours is ${a} and theirs is ${b}. ${kind === 'same' ? 'They are the same.' : `Yours ${link[kind]} theirs.`}`,
  pairZodiac: {
    clash: [
      'Your animals clash, but do not worry',
      'Tradition expects more arguments. How you talk to each other matters far more.',
    ],
    combine: ['Your animals match', 'Tradition says you grow close easily, which also pleases the elders.'],
    harm: [
      'Your animals call for patience',
      'Tradition expects misunderstandings. If something sounds wrong, ask first.',
    ],
    none: ['No clash and no match', 'Tradition calls this ordinary. There is nothing to worry about.'],
  },
  pairZodiacWhy: (a, b) =>
    `You are a ${a} and they are a ${b}. Animals only look at the birth year, so this is the roughest view. The other areas look closer.`,
  tones: { easy: 'Easy', work: 'Needs care', plain: 'Up to you' },
  pairGive: {
    both: [
      'You fill each other’s gaps',
      'They have what you need, and you have what they need. Let each do what comes easily.',
    ],
    toYou: [
      'They fill your gaps more',
      'They have the strength you need. Give back in other ways, such as time and patience.',
    ],
    toThem: [
      'You fill their gaps more',
      'You have the strength they need. Look after yourself first so you can keep giving.',
    ],
    neither: [
      'You lack similar things',
      'When both of you have a hard time, do not rely only on each other. Each needs a friend to lean on.',
    ],
  },
  pairGiveWhy: (mine, theirs) =>
    `${both(mine)} help${mine.length > 1 ? '' : 's'} you, and ${both(theirs)} help${theirs.length > 1 ? '' : 's'} them. This compares how much of each other’s helpful elements you carry.`,
  pairMoney: {
    same: [
      'You see money in a similar way',
      'You agree easily, and can be impulsive together. Wait three days before a big purchase.',
    ],
    a: [
      'You care more about money',
      'You count carefully, and they may feel controlled. Agree on shared costs and let each decide the rest.',
    ],
    b: [
      'They care more about money',
      'Questions do not mean distrust. Look at the accounts together once a month.',
    ],
  },
  pairTalk: {
    same: [
      'You communicate in a similar way',
      'You chat easily, and can also go silent together. Either of you can speak first.',
    ],
    a: ['You talk more, they talk less', 'Silence is not agreement. Wait a little, then ask again.'],
    b: [
      'They talk more, you talk less',
      'If you stay silent, they will guess. Just say “I am still thinking”.',
    ],
  },
  pairDuty: {
    same: [
      'Similar sense of duty',
      'Either both of you do it, or both of you wait. Write tasks down and share them.',
    ],
    a: [
      'You tend to take everything on',
      'In time it feels unfair. Hand over one thing, and do not take it back even if it is imperfect.',
    ],
    b: [
      'They tend to take everything on',
      'Not saying they are tired does not mean they are not. Take over one regular task.',
    ],
  },
  pairShareWhy: (t, a, b) => `${t} is ${a}% of your chart and ${b}% of theirs.`,
  pairAreas: {
    core: 'Your relationship',
    day: 'Daily rhythm',
    give: 'What you give each other',
    talk: 'Communication',
    money: 'Money',
    duty: 'Sharing duties',
    zodiac: 'Zodiac animals',
    years: 'The next ten years',
  },
  pairCount: (total, easy, work) =>
    `Of ${total} areas, ${easy} come${easy === 1 ? 's' : ''} easily and ${work} need${work === 1 ? 's' : ''} more care.`,
  pairAdvice: [
    [
      'Keep one evening a week for the two of you, without phones.',
      'In a quarrel, pause for twenty minutes, then return to the same topic.',
      'Raise big things early and small things the same day.',
    ],
    [
      'Let your child finish before you give your view.',
      'Set just three rules and keep them.',
      'Spend ten minutes a day simply being there, teaching nothing.',
    ],
    [
      'Call once a week. Do not wait for a reason.',
      'When you disagree, say “I understand” first, then give your view.',
      'If you are thankful for something, say it aloud.',
    ],
    [
      'Fix a regular day to meet. Do not wait for a reason.',
      'Set limits before lending money or helping.',
      'If a remark hurts, ask what they meant.',
    ],
    [
      'Before you start, write down who does what by when.',
      'Raise concerns in private first, not in front of others.',
      'Be clear about whose credit and whose problem it is.',
    ],
    [
      'Eat together now and then, and argue less.',
      'Settle money matters face to face, not through others.',
      'Take a complaint to the person first, not to the rest of the family.',
    ],
  ],
  pairAdviceTitle: 'What you can do',
  pairYear: {
    both: 'Busy for both, do not rush big matters',
    a: 'More change for you, ask for patience',
    b: 'More change for them, be patient',
    near: 'Good for talking about important things',
    calm: 'Fairly calm',
  },
  pairYearsWhy:
    'Each year is compared with both charts. Years with a major change are marked busy. Years that pair with either day branch are marked good for talks.',
  otherPairNote:
    'This describes how you usually get along. How well things go depends on how you treat each other.',
  pairNote: 'This shows how you tend to get along. It cannot decide whether two people should be together.',

  ui: {
    you: 'You',
    switch: 'Switch',
    whose: 'Whose reading?',
    viewing: 'Showing',
    self: 'Me',
    goPerson: 'Add',
    removeAsk: (n) => `Remove ${n}?`,
    removeText: 'Their birth details, cards and answers will be deleted for good.',
    lunarParts: ['Lunar year', 'Month', 'Day'],
    brief:
      'Please answer my questions using the BaZi key points below. The pillars and numbers are already calculated, so use them as they are. Speak of tendencies, not certainties, and do not predict lifespan or illness.',
    title: 'BaZi',
    back: 'Back to Almanac',
    close: 'Close',
    formTitle: 'See your past, present and future',
    formSub: 'Enter it once. Next time it opens right away.',
    name: 'Name',
    nameHint: 'For example: Jia Ming',
    me: 'Me',
    date: 'Date of birth',
    lunar: 'I only know my lunar birthday',
    leap: 'Leap month',
    time: 'Time of birth (leave empty if unknown)',
    sex: 'Sex',
    male: 'Male',
    female: 'Female',
    place: 'Place of birth',
    solar: 'Use true solar time',
    solarHint:
      'Corrects the clock to the sun’s position at the place of birth, as traditional charts expect.',
    lateRule: 'Born after 11 pm',
    lateRules: [
      'Count as the same day',
      'Same day, next day for the hour pillar (most common)',
      'Count as the next day',
    ],
    go: 'Read my BaZi',
    example: 'Try Jia Ming’s example first',
    cancel: 'Cancel',
    exampleName: 'Jia Ming',
    privacy:
      'The reading is free, with no sign-in. Birth details stay in this browser and can be cleared any time.',
    birthPlaces: { SG: 'Singapore', MY: 'Peninsular Malaysia', EAST: 'East Malaysia' },
    errRequired: 'Enter a date of birth.',
    errInvalid: 'This date does not exist. Please check it.',
    errDate: 'The date of birth must be between 1900 and today.',
    errSex: 'Choose male or female. The ten-year periods depend on it',
    errTime: 'Enter a valid time of birth',
    errBoundary:
      'You were born right around a change of solar month, where minutes change the result. Check the time on your birth certificate and try again.',
    errClock: 'Clocks were changed there at that time. Please check the time of birth.',
    errOther: 'The calculation did not finish. Please try again.',
    working: 'Calculating',
    tabs: ['Timeline', 'About me', 'Two people'],
    edit: 'Edit birth details',
    data: (n) => `${n}’s details`,
    saved: 'Saved in this browser.',
    unsaved: 'This browser does not allow saving. Closing it removes everything.',
    clear: 'Clear all BaZi data',
    clearAsk: 'Clear all BaZi data?',
    clearText: 'Birth details, other people, cards and your answers will be deleted for good.',
    clearYes: 'Clear',
    clearNo: 'Keep',
    clearFail: 'Could not clear it. Please try again.',
    look: 'Change look',
    looks: { paper: 'Paper', clean: 'Clean', night: 'Night' },
    done: 'Done',
    full: 'See the full chart',
    unknownTime: 'time unknown',
    solarClock: (clock, sun) => `Clock ${clock}, solar ${sun}`,
    baby: 'Your child is still little. These habits may start to show around age two or three.',
    solarEdge:
      'Your birth time is right at the change of a two-hour period. A few minutes could change the result. Check your birth certificate.',
    afterDecades: 'This year is after the last ten-year period, so only the single year is read.',
    noonTurn:
      'The solar month or year changed on the date of birth. Without a time, the ten-year periods assume noon, so their characters, order and dates may all differ.',
    noonDecades: 'Without a birth time, the dates of the ten-year periods may be off by a few months.',
    noonMonth:
      'The solar month changed on the date of birth. Without a time, the month pillar is set from noon.',
    noDecades:
      'The birth time is too close to a change of solar month to tell when the ten-year periods start. Only single years are shown.',
    child: 'This is a child’s chart. Work and money describe tendencies for later.',
    nextKey: (when) => `Next highlight, ${when}`,
    play: 'Play highlights',
    now: 'Now',
    age: (n) => `Age ${n}`,
    monthsLeft: (n) => `${n} month${n === 1 ? '' : 's'} until the next decade`,
    eachDecade: 'Decades',
    thisDecade: 'This decade',
    dot: 'A dot marks a key year',
    key: 'key year',
    why: 'Why?',
    whyHide: 'Hide reason',
    fitAsk: 'Looking back, does it fit?',
    fits: ['Fits', 'Not really', 'Not sure'],
    monthly: 'Month by month',
    who: 'What you are like',
    deeper: 'More about me',
    andPull: (t) => ` You also often feel a pull: ${t[0]!.toLowerCase()}${t.slice(1)}.`,
    cards: 'Your question cards',
    cardsEmpty: 'Tap a question. The result appears here as a card.',
    remove: 'Remove',
    listen: 'Read it to me',
    stop: 'Stop reading',
    noVoice: 'This device has no voice for this language.',
    /** Only shown where a build has wording for the signs. */
    sky: 'Star signs',
    ziwei: 'Zi Wei',
    house: 'Home',
    jumps: [
      'You now',
      'Type',
      'Character',
      'Elements',
      'Work',
      'Money',
      'Love',
      'Family',
      'Health',
      'Luck',
      'Time',
    ],
    nowTitle: 'For you, right now',
    nowSub: 'Choose what applies and the advice changes',
    yourType: 'Your chart type',
    faceTitle: 'What others see, and your private side',
    faceOut: 'Others see',
    faceIn: 'In private',
    pullHead: 'The pull inside you',
    stressHead: 'When stress comes',
    blindHead: 'What you may overlook',
    life: 'You in daily life',
    areas: {
      help: 'Helpful elements (用神)',
      work: 'Career',
      money: 'Money',
      love: 'Love and marriage',
      home: 'Parents and childhood',
      kids: 'Children and later life',
      guide: 'Helpful people (贵人)',
      health: 'Health and lifespan',
      luck: 'Luck and feng shui',
    },
    consider: 'Worth considering',
    helpFields: 'Fields that help you',
    timeHead: 'How time changes you',
    healthOpen: 'Show health and lifespan',
    healthWarn:
      'This part worries some people. It is only a traditional view, for reference and entertainment, and does not replace a doctor.',
    fitCount: (n, of) => `Of ${of} parts, you said ${n} fit${n === 1 ? 's' : ''} you.`,
    foot: 'A traditional view, for reference and entertainment only. Do not rely on it fully or use it in place of professional advice. We take no responsibility for decisions based on it.',
    pillars: 'What are these eight characters?',
    pillarsHide: 'Hide explanation',
    pillarsWhy: (me) =>
      `The year, month, day and hour of birth are each written as two characters. The top of the day pillar, ${me}, stands for you. The readings compare it with the others.`,
    ask: 'Any question? Ask the AI',
    askTitle: 'Ask about BaZi',
    copy: 'Copy to ask another AI',
    copyText:
      'Copies the key points of the chart so you can paste them into the AI you use. It has no name or birthday, but the four pillars can reveal the approximate time of birth.',
    copied: 'Copied',
    copyFail: 'Could not copy. Please try again.',
    story: 'Highlights',
    prev: 'Back',
    next: 'Next',
    end: 'See the timeline',
    past: 'Past',
    future: 'Future',
    page: (a, b) => `Page ${a} of ${b}`,
    pairTitle: 'Who do you want to look at with?',
    pairSub: 'Enter their birth details. The result stays in this browser.',
    pairName: 'Their name',
    pairGo: 'Compare',
    pairExample: 'Use Mei Ling’s example',
    pairExampleName: 'Mei Ling',
    other: 'Them',
    addPair: 'Add a person',
    removePair: 'Remove this person',
    childType: 'Your child’s chart type',
    childLunar: 'I only know my child’s lunar birthday',
    childEdge:
      'Your child was born right at the change of a two-hour period. A few minutes could change the result. Check the birth certificate.',
    childBoundary:
      'Your child was born near a change of solar month. Please check the time on the birth certificate.',
    childName: 'Child',
    childKind: 'Who are they to the child?',
    childTab: 'About the child',
    childGo: 'Read the child’s BaZi',
    kind: 'Who are they to you?',
    timeUnknownPair: 'Their time of birth is unknown, so the hour pillar is left out.',
  },
};
