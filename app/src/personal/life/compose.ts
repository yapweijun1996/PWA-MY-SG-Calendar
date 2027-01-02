// Puts the facts of reading.ts into sentences. Pages, cards, read-aloud and agent tools all use these results.
import { sidesOf } from './house';
import { dailyHabits } from './scenes.zh';
import { ageIn, mod, theme, type Chart, type Decade, type Reader } from './facts';
import { decadeAt, isKey, readPair, readSelf, readYear, type PairTone, type YearFacts } from './reading';
import { circleFor, personOf, pupilPage, youngOf } from './circle';
import { hidden } from '../baziStrengthRules';
import {
  monthYear,
  bringsDecade,
  directDecade,
  directFor,
  directPage,
  sayDecade,
  sayMeet,
  schoolTime,
  schoolThemes,
  yearOf,
} from './direct';
import { focusYear, lastDirect, loveYears as strongest } from './luck';
import { forOwner, ruleKind } from './relations';
import { en } from './words.en';
import { ms } from './words.ms';
import { personWords, pupilType, selfAreas, selfWords, strengthLine, typeCard } from './self.zh';
import { adult, isMinor, isChild, readerFor, showTrade, stageOf, unpaid } from './stage';
import { forSituation, situation, workCard } from './situation.zh';
import { plainOnly, zh, type Words } from './words.zh';

export type { Words };
export { ageIn };
/** Tamil has no reviewed BaZi wording, so it reads the English text. */
export const wordsFor = (locale: string): Words => (locale === 'zh-Hans' ? zh : locale === 'ms' ? ms : en);

export type Part = {
  id: string;
  title: string;
  text: string[];
  tip?: string;
  why: string;
  /** Names the chosen paragraph, so that "does it fit?" belongs to these words and not to the part. */
  mark?: string;
};
export type YearCard = Omit<Part, 'text'> & {
  year: number;
  when: string;
  text: string;
  tip: string;
  tag: string;
  key: boolean;
  /** The text beside the areas, without what they say themselves. Can be empty. */
  brief?: string;
  /** The areas explain the headline, so they come before `brief`. */
  areasFirst?: boolean;
  /** Work, money and love, where the direct wording has them. */
  areas?: { id: string; name: string; half?: string; verdict: string; text: string }[];
};

export const join = (w: Words, parts: string[]) => parts.join(w.lang === 'zh-Hans' ? '' : ' ');
const share = (w: Words, chart: Chart, t: number) => w.share(w.themes[t]!, chart.shares[t]!);
const elementOf = (stem: number) => Math.floor(stem / 2);
export const word = (w: Words, p: { stem: number; branch: number }) => w.pair(p.stem, p.branch);
export { monthYear };
export const span = (w: Words, d: { start: Date; end: Date }) =>
  `${monthYear(w, d.start)} – ${monthYear(w, d.end)}`;
export { isChild, isMinor };
const stemWhy = (w: Words, chart: Chart, stem: number) =>
  w.stemWhy(
    w.stem(chart.me),
    w.elements[elementOf(chart.me)]!,
    w.stem(stem),
    w.elements[elementOf(stem)]!,
    theme(chart.me, stem),
  );

// The generic period text assumes peers and support are welcome.
function followPeriod(chart: Chart, w: Words, t: number) {
  return chart.level === 'follow' && (t === 0 || t === 4) ? w.followPeriod[t] : null;
}

// Childhood in an adult retrospective, where there is no direct reading.
const schoolPast = [
  ['同伴多', '一起活动的机会多，彼此也爱比较。', '从家里走到人群里，开始学着跟同伴打交道。'],
  ['想法多', '有了新点子，就想亲手试一试。', '喜欢的东西变多了，也更愿意讲给别人听。'],
  ['学着安排', '手上的东西怎么分，开始自己拿主意。', '从收拾自己的东西开始，慢慢学会安排时间。'],
  ['规矩多', '家里和学校的要求都多了起来。', '习惯了按时做完该做的事，也开始帮家里的忙。'],
  ['有人教', '碰到不懂的地方，有人愿意慢慢讲。', '身边有人耐心示范，跟着做就能学会不少本领。'],
] as const;

export function yearCard(chart: Chart, y: YearFacts, w: Words, now: Date, who: Reader): YearCard {
  const card = composeYear(chart, y, w, now, who);
  if (aboutChild(w, chart, now))
    return {
      ...card,
      title: childVoice(card.title),
      text: childVoice(card.text),
      tip: childVoice(card.tip),
      why: childVoice(plainOnly(card.why)),
      ...(card.areas && {
        areas: card.areas.map((a) => ({ ...a, verdict: childVoice(a.verdict), text: childVoice(a.text) })),
      }),
    };
  return { ...card, why: plainOnly(card.why) };
}
function composeYear(chart: Chart, y: YearFacts, w: Words, now: Date, who: Reader): YearCard {
  const d = directFor(w, chart, y.year, now);
  if (d) {
    const { id, year, when, title, text, brief, tip, tag, why, whyYoung, areas, areasFirst } = yearOf(
      chart,
      y.year,
      w,
      d,
      readerFor(chart, now, who),
      isMinor(chart, now) ? undefined : chart.decades[decadeAt(chart, now)],
    );
    const card = { id, year, when, key: isKey(y), title, text, tip, tag };
    return isMinor(chart, now)
      ? { ...card, why: whyYoung, areas: areas.filter((a) => a.id !== 'love') }
      : { ...card, why, brief, areas, areasFirst };
  }
  const { lead } = y;
  const base = {
    id: `year-${y.year}`,
    year: y.year,
    when: w.yearName(y.year),
    key: isKey(y),
  };
  const school = schoolTime(chart, w, now, y.year);
  if (school) return { ...base, ...school };
  // Adults looking back at their school years also have no workplace there.
  if (w.lang === 'zh-Hans' && !isMinor(chart, now) && unpaid(readerFor(chart, now, who))) {
    const [title, text] = followPeriod(chart, w, y.theme) ?? schoolPast[y.theme]!;
    return {
      ...base,
      title,
      text,
      tip: w.calmTip,
      tag: schoolThemes[y.theme]!,
      why: w.yearWhy(y.year, word(w, y)) + stemWhy(w, chart, y.stem) + w.liChun,
    };
  }
  const [title, text] = followPeriod(chart, w, y.theme) ?? w.year[y.theme]!;
  const own = [w.yearWhy(y.year, word(w, y)), stemWhy(w, chart, y.stem)];
  if (!lead)
    return {
      ...base,
      title,
      text,
      tip: w.calmTip,
      tag: w.shortThemes[y.theme]!,
      why: join(w, [...own, w.liChun]),
    };
  if (lead.kind === 'decade') {
    const [head, body, tip] = followPeriod(chart, w, lead.decade.theme) ?? w.decade[lead.decade.theme]!;
    return {
      ...base,
      title: head,
      text: body,
      tip,
      tag: w.tags.decade,
      why: join(w, [w.decadeWhy(word(w, lead.decade)), stemWhy(w, chart, lead.decade.stem)]),
    };
  }
  const { kind, seat } = lead;
  const seatWhy = w.linkWhy(w.branch(y.branch), seat, w.branch(chart.pillars[seat]!.branch), kind);
  return {
    ...base,
    title: w[kind][seat]!,
    text: join(w, [kind === 'clash' ? w.clashText : w.combineText, text]),
    tip: kind === 'clash' ? w.clashTip : w.combineTip,
    tag: w.tags[kind],
    why: join(w, [own[0]!, seatWhy, own[1]!, w.liChun]),
  };
}
export const cardOf = (chart: Chart, year: number, w: Words, now: Date, who: Reader) =>
  yearCard(chart, readYear(chart, year), w, now, who);

/** A year for an agent, which reads the text and the areas together. */
export const yearForAgent = ({ brief, ...card }: YearCard) => ({
  ...card,
  text: brief ?? card.text,
  areasFirst: undefined,
});

export function decadeCard(
  chart: Chart,
  d: Decade,
  w: Words,
  now: Date,
  who: Reader = { job: null, love: null },
): Omit<Part, 'text'> & { when: string; text: string } {
  const card = periodCard(chart, d, w, now, who);
  if (!aboutChild(w, chart, now)) return card;
  return {
    ...card,
    title: childVoice(card.title),
    text: childVoice(card.text),
    why: childVoice(card.why),
    ...(card.tip && { tip: childVoice(card.tip) }),
  };
}
function periodCard(chart: Chart, d: Decade, w: Words, now: Date, who: Reader) {
  const school = schoolTime(chart, w, now, d);
  if (school) return { id: `decade-${d.start.getUTCFullYear()}`, when: span(w, d), ...school };
  const plain = directDecade(w, chart, d, now);
  if (plain) {
    const { id, title, text, tip, why } = sayDecade(chart, d, w, plain, { who: readerFor(chart, now, who) });
    return { id, when: span(w, d), title, text, tip, why };
  }
  if (w.lang === 'zh-Hans' && !isMinor(chart, now) && unpaid(readerFor(chart, now, who))) {
    const [title, , text] = followPeriod(chart, w, d.theme) ?? schoolPast[d.theme]!;
    return {
      id: `decade-${d.start.getUTCFullYear()}`,
      when: span(w, d),
      title,
      text,
      tip: w.calmTip,
      why: plainOnly(w.decadeWhy(word(w, d)) + stemWhy(w, chart, d.stem)),
    };
  }
  const [title, text, tip] = followPeriod(chart, w, d.theme) ?? w.decade[d.theme]!;
  return {
    id: `decade-${d.start.getUTCFullYear()}`,
    when: span(w, d),
    title,
    text,
    tip,
    why: plainOnly(join(w, [w.decadeWhy(word(w, d)), stemWhy(w, chart, d.stem)])),
  };
}

export type SelfPage = ReturnType<typeof composeSelf>;
// Only authored Chinese reading text goes through this function. Names and user input never do.
export const childVoice = (text: string) =>
  text.replaceAll('你们', '孩子和身边的人').replaceAll('你', '孩子');
export const aboutChild = (w: Words, chart: Chart, now: Date) => w.lang === 'zh-Hans' && isChild(chart, now);
// A default name is stored in the language used when the record was created.
export const defaultName = (name: string) => [zh.ui.me, en.ui.me, ms.ui.me].includes(name);
export const displayName = (name: string, chart: Chart, w: Words, now: Date) =>
  isChild(chart, now) && defaultName(name) ? w.ui.childName : name;
export function selfFor(w: Words, chart: Chart, now: Date): Words {
  if (directPage(w, chart, now))
    return { ...w, ...selfWords, ui: { ...w.ui, areas: selfAreas, healthWarn: personWords.care } };
  if (!isChild(chart, now)) return w;
  return { ...w, ui: parentUi(w) };
}
export function parentUi(w: Words): Words['ui'] {
  const u = w.ui;
  const parent = {
    ...u,
    you: u.childName,
    self: u.childName,
    kind: u.childKind,
    deeper: u.childTab,
    tabs: [u.tabs[0]!, u.childTab, u.tabs[2]!],
    go: u.childGo,
    formTitle: u.childGo,
    solarEdge: u.childEdge,
    errBoundary: u.childBoundary,
    lunar: u.childLunar,
    yourType: u.childType,
    who: u.childTab,
  };
  if (w.lang !== 'zh-Hans') return parent;
  return {
    ...parent,
    formTitle: '看看孩子的过去、现在和未来',
    noonMonth: childVoice(u.noonMonth),
    copyText: u.copyText.replace('你的八字', '孩子的八字'),
    pullHead: '孩子心里的拉扯',
    blindHead: '孩子容易忽略的地方',
    helpFields: '对孩子有帮助的行业',
    life: '孩子的日常',
    areas: { ...u.areas, help: '什么对孩子有帮助' },
    cards: '关于孩子的问题',
    who: '孩子的性格',
    andPull: (t) => childVoice(u.andPull(t)),
    fitCount: (n, of) => `${of}处里有${n}处像孩子。`,
    pillarsWhy: (me) => `「日」那一栏上面的「${me}」代表孩子，其他七个字合起来看。`,
    noonTurn: childVoice(u.noonTurn),
    noDecades: childVoice(u.noDecades),
  };
}
/**
 * Everything a reading usually covers, in one fixed order. Where a build has the personal reading, only that says what the reader is like: older sentences about the same subject stay out.
 */
export function composeSelf(chart: Chart, words: Words, now: Date, who: Reader) {
  const w = selfFor(words, chart, now);
  const s = readSelf(chart);
  const { pillars, me, shares } = chart;
  const element = w.elements[elementOf(me)]!;
  const main = (seat: number) => w.stem(hidden[pillars[seat]!.branch]![0]!);
  const branch = (seat: number) => w.branch(pillars[seat]!.branch);
  const level = w.levels[chart.level];
  const helps = s.helpElements.map((e) => w.elements[e]!);
  const themeOf = (g: number) => Math.floor(g / 2);
  const [natureTitle, nature] = w.nature[me]!;
  const ground =
    chart.level === 'follow'
      ? 'follow'
      : !s.ownSeason && !s.rooted && chart.level === 'strong'
        ? 'carried'
        : s.ownSeason && s.rooted && chart.level === 'weak'
          ? 'loaded'
          : (`${s.ownSeason ? 'own' : 'out'}${s.rooted ? 'Roots' : 'Light'}` as const);
  // The verdict that some practitioners give instead, and what would help then.
  const rival = !chart.contested ? null : chart.level === 'strong' ? ('weak' as const) : ('strong' as const);
  const rivalHelps = (rival === 'weak' ? [4, 0] : [1, 2]).map((t) => w.elements[(elementOf(me) + t) % 5]!);
  const direct = directPage(words, chart, now) !== null;
  const young = youngOf(chart, words, now)?.map(({ key, title, text, why }): Part => ({
    id: 'me-' + key,
    title,
    text: [text],
    why,
  }));
  const reader = readerFor(chart, now, who);
  if (direct) who = reader;
  const own = forSituation(personOf(chart, words, now, who), who);
  const pupil = pupilPage(chart, w, now);
  const career = !young && !pupil && (!direct || showTrade(stageOf(chart, now), who.job));
  const personal = own || young || pupil;
  const said = (id: string, key: 'core' | 'money' | 'match'): Part => {
    const { title, lines, why } = own![key];
    return { id, title, text: lines, why, mark: own!.ids[key] };
  };
  const core: Part =
    young?.[0] ??
    (own
      ? said('me-core', 'core')
      : {
          id: 'me-core',
          title: natureTitle,
          text: [nature, w.ground[ground]],
          why:
            chart.level === 'follow'
              ? w.followReason
              : w.coreWhy(
                  w.stem(me),
                  element,
                  w.elements[(elementOf(me) + s.command) % 5]!,
                  s.ownSeason,
                  chart.roots.map((i) => w.seats[i]!),
                ),
        });
  const [typeTitle, typeText, typeTip] = chart.level === 'follow' ? w.followType : w.types[s.type.god]!;
  const typeName = w.typeName(s.type.god, s.type.peer);
  const pattern =
    w.typeLine(w.stem(me), element, level, typeName) + (rival ? w.typeRival(w.levels[rival]) : '');
  // Whole sentences for an adult. The technical name stays in the reason, and character belongs to the personal reading.
  const stands = own
    ? typeCard(s.type.god, chart.level, !!reader.elder || who.job === 5, chart.help[0]!)
    : null;
  const growing = pupil
    ? pupilType[chart.level === 'follow' ? s.first : themeOf(s.type.god)]!.map((t) =>
        isChild(chart, now) ? t.replace('你', '孩子') : t,
      )
    : null;
  const type: Part & { line: string } = {
    id: 'me-type',
    title: growing?.[0] ?? stands?.title ?? w.typeTitle(typeName, typeTitle),
    line: growing?.[1] ?? stands?.line ?? (direct ? strengthLine[chart.level] : pattern),
    text: growing ? [] : [stands?.text ?? typeText],
    ...(!personal && typeTip && { tip: typeTip }),
    why: join(w, [
      ...(direct || personal ? ['⟦' + pattern + '。⟧'] : []),
      pupil && chart.level === 'follow'
        ? '你出生的年、月、日、时里，「' + ['朋友', '想法', '安排', '规矩', '学习'][s.first] + '」占得最多。'
        : pupil
          ? '八字里，每个出生月份都代表一样东西。你那个月代表的是「' +
            ['朋友', '想法', '安排', '规矩', '学习'][themeOf(s.type.god)] +
            '」，所以先讲这一样。'
          : w.typeWhy(branch(1), w.stem(s.type.stem), s.type.shown, w.gods[s.type.god]!, typeName),
      // The card of a pupil says nothing about strength.
      ...(pupil ? [] : [w.levelWhy(chart.side, chart.level, chart.firm)]),
    ]),
  };
  const face: (Part & { outer: string; inner: string }) | null = personal
    ? null
    : {
        id: 'me-face',
        title: w.ui.faceTitle,
        outer: w.outer[s.outer]!,
        inner: w.inner[s.inner]!,
        text: [themeOf(s.outer) === themeOf(s.inner) ? w.faceSame : w.faceApart],
        why: w.faceWhy(w.stem(pillars[1]!.stem), w.gods[s.outer]!, branch(2), main(2), w.gods[s.inner]!),
      };
  const [pullTitle, pullText, pullTip] = w.pull[[s.first, s.second].sort().join('')]!;
  const pull: (Part & { sides: number[] }) | null = personal
    ? null
    : {
        id: 'me-pull',
        title: pullTitle,
        text: [pullText],
        tip: pullTip,
        sides: [s.first, s.second],
        why: w.pullWhy(share(w, chart, s.first), share(w, chart, s.second)),
      };
  const [stressTitle, stressText] = w.stress[s.first]!;
  const [ease, easeWhy] = w.ease[chart.level];
  const stress: Part | null = personal
    ? null
    : {
        id: 'me-stress',
        title: stressTitle,
        text: [stressText],
        tip: ease,
        why: w.stressWhy(share(w, chart, s.first), easeWhy, s.first),
      };
  const [blindTitle, blindText, blindTip] = w.blind[s.last]!;
  const blind: Part | null =
    personal || (chart.level === 'follow' && (s.last === 0 || s.last === 4))
      ? null
      : {
          id: 'me-blind',
          title: blindTitle,
          text: [blindText],
          tip: blindTip,
          why: w.blindWhy(share(w, chart, s.last)),
        };
  const plain = w.lang === 'zh-Hans';
  const other = rival ? w.helpRival(level, w.levels[rival], rivalHelps) : '';
  const help: Part = {
    id: 'me-help',
    title: w.helpTitle(helps, chart.level),
    text: [
      w.helpText(
        chart.level,
        helps,
        (who.job ?? 0) > 1 ? situation.strongFree : situation.strong[s.workStyle],
      ),
      ...(rival && !plain ? [other] : []),
    ],
    // The card gives one advice. Who would say the opposite is told in the reason.
    why: join(w, [
      w.helpWhy(chart.side, chart.level, helps),
      ...(rival && plain ? [other] : []),
      ...(chart.helpAgreed ? [] : [w.helpOpen]),
    ]),
  };
  // The direct wording speaks of living parents and of having children, which must fit the reader.
  const older = direct && ['later', 'elder'].includes(stageOf(chart, now));
  const work = workCard(chart, s, w, who, direct, !!own);
  const [moneyTitle, moneyText] = w.money[s.money];
  const money: Part = own
    ? said('me-money', 'money')
    : {
        id: 'me-money',
        title: moneyTitle,
        text: [moneyText],
        tip: w.keep[s.keep],
        why: w.moneyWhy(
          w.elements[(elementOf(me) + 2) % 5]!,
          s.money,
          s.moneySeats.map((i) => w.seats[i]!),
        ),
      };
  const from = focusYear(now);
  const loveYears = own ? [] : strongest(chart, from, lastDirect(from)).settle;
  const named = w.list(loveYears.map((y) => w.yearName(y)));
  const couple = who.love === 1 && w.lang === 'zh-Hans';
  const settle = loveYears.length ? [couple ? personWords.pairYears(named) : w.loveYears(named)] : [];
  const love: Part | null = isMinor(chart, now)
    ? null
    : own
      ? sayStatus(own, who)
      : {
          id: 'me-love',
          title: couple ? '两个人怎样相处更合拍' : w.need[themeOf(s.inner)]!,
          text: [
            direct && who.love === 0
              ? personWords.singleClose[s.love.kind]
              : direct && !couple
                ? '有伴时，' + w.close[s.love.kind]
                : w.close[s.love.kind],
            ...settle,
          ],
          why: w.loveWhy(
            branch(2),
            w.gods[s.inner]!,
            s.love.kind,
            w.seats[s.love.seat] ?? '',
            s.love.seat < 0 ? '' : branch(s.love.seat),
          ),
        };
  const match = own && said('me-match', 'match');
  const family = direct && !older && s.parents === 'none' ? null : themeOf(s.homeGod);
  const home: Part = {
    id: 'me-home',
    title: family === null ? '跟父母少有争执，忙起来就少见面' : w.home[family]!,
    text: older
      ? []
      : [
          direct && s.parents === 'none' && (who.job === 0 || who.job === 1 || who.job === 4)
            ? situation.parentVisits[who.job]
            : w.parents[s.parents],
        ],
    why: w.homeWhy(branch(0), main(0), w.gods[s.homeGod]!, branch(1), s.parents),
  };
  const kids: Part | null =
    s.childGod === null || isMinor(chart, now) || (direct && (reader.elder || unpaid(who)))
      ? null
      : {
          id: 'me-kids',
          title: w.later[themeOf(s.childGod)]!,
          text: [direct && themeOf(s.childGod) === 2 ? personWords.laterSave : w.laterText],
          why: w.laterWhy(branch(3), main(3), w.gods[s.childGod]!),
        };
  const guides = pupil
    ? ['一起练习的同学', '愿意听新点子的人', '会安排时间的人', '有耐心讲清规矩的老师', '愿意示范的长辈']
    : w.guideText;
  const guide: Part | null = own
    ? null
    : {
        id: 'me-guide',
        title: w.guideTitle(s.nobles.map((b) => w.animals[b]!)),
        text: [
          pupil ? `身边没有的话，就找${guides[chart.help[0]!]}，一样帮得上忙。` : guides[chart.help[0]!]!,
        ],
        why: w.guideWhy(
          w.stem(me),
          s.nobles.map((b) => w.branch(b)),
        ),
      };
  const [vigourTitle, vigourText] = w.vigour[s.vigour];
  const health: Part = {
    id: 'me-health',
    title: vigourTitle,
    text: [
      vigourText,
      w.healthText(w.body[s.heavyElement]!, w.body[s.lightElement]!),
      w.careHeavy[s.heavyElement]!,
      pupil && s.lightElement === 2 ? '吃过早餐再出门。' : w.careLight[s.lightElement]!,
      ...(!direct && !pupil ? [w.lifespan] : []),
    ],
    tip: w.healthNote,
    why: w.healthWhy(
      w.elements[s.heavyElement]!,
      w.elements[s.lightElement]!,
      chart.roots.length,
      chart.level,
    ),
  };
  const age = ageIn(chart, now);
  const circle = circleFor(words);
  const sides = own && age >= adult ? sidesOf(chart) : null;
  const map = sides && circle?.house?.({ sex: chart.sex, age, sides });
  const house =
    map && sides
      ? {
          ...map,
          id: 'me-house',
          first: sides.indexOf(0),
          text: [map.text],
          why: plainOnly(map.why),
        }
      : null;
  const luck: Part & { rows: { name: string; habits: string[] }[] } = {
    id: 'me-luck',
    title: circle ? `想转运，多亲近${helps.join('和')}` : w.luckTitle,
    text: [],
    rows: s.helpElements.map((e) => {
      const [color, way, place, habit] = w.luck[e]!;
      return {
        name: w.luckRow(w.elements[e]!, color, house ? '' : way),
        habits: pupil || direct ? dailyHabits(chart, e, reader.stage) : [place, habit],
      };
    }),
    tip: w.luckNote,
    why: w.luckWhy(helps, !house),
  };

  const at = decadeAt(chart, now);
  const met: string[] = [];
  const turns = personal
    ? []
    : (['past', 'now', 'next'] as const).flatMap((when, i) => {
        const d = at < 0 ? undefined : chart.decades[at - 1 + i];
        // The years of a child had no work and no money of their own.
        if (!d || (when === 'past' && d.age + 10 <= adult)) return [];
        const t = d.theme;
        const wording = directDecade(w, chart, d, now);
        const plain =
          wording &&
          sayDecade(chart, d, w, wording, {
            who,
            beside: direct && when === 'past' ? chart.decades[at] : undefined,
          });
        const meet = wording ? sayMeet(chart, d, wording, met) : null;
        if (direct && wording && !meet) return [];
        if (meet) met.push(meet);
        const caution = followPeriod(chart, w, t);
        const place = s.order.indexOf(t);
        const how =
          chart.decades[at - 1]?.theme === t ? 'same' : place < 2 ? 'high' : place === 4 ? 'low' : 'mid';
        return [
          {
            now: when === 'now',
            label: w.turnLabels[when],
            when: span(w, d),
            title: plain?.title ?? caution?.[0] ?? w.decade[t]![0],
            ...(direct && (when !== 'past' || unpaid(who)) && { summaryOnly: true }),
            text: meet ?? caution?.[1] ?? (when === 'now' ? w.turn[how](w.themes[t]!) : w.decade[t]![1]),
            why: wording
              ? `${w.turnLabels[when]}：${bringsDecade(chart, d, wording)}`
              : w.turnWhy(w.turnLabels[when], word(w, d), w.themes[t]!, shares[t]!),
          },
        ];
      });
  const time: (Part & { turns: typeof turns }) | null = turns.length
    ? {
        id: 'me-time',
        title: w.ui.timeHead,
        text: [],
        turns,
        why: join(
          w,
          turns.map((x) => x.why.trim()),
        ),
      }
    : null;
  const result =
    own && age >= adult && chart.hourKnown && chart.stars
      ? circle?.ziwei?.({ sex: chart.sex, age, stars: chart.stars, ids: own.ids, family })
      : null;
  // Western signs, where a build has their wording.
  const above = own && {
    ids: own.ids,
    cards: [
      `level-${chart.level}`,
      ...(family === null ? [] : [`family-${family}`]),
      ...(career ? [`month-${s.type.god}`] : []),
      ...(older ? [] : [`parents-${s.parents}`]),
      ...(result?.cards ?? []).map(({ topic, group }) => `${topic}-${group}`),
    ],
  };
  const sky = (chart.signs && circle?.sky.person(chart.signs, age, above)) ?? null;
  const ziwei = result?.cards.length
    ? {
        head: result.head,
        note: result.note,
        parts: result.cards.map(({ topic, area, title, text, why }) => ({
          id: `me-zw-${topic}`,
          area,
          title,
          text: [text],
          why,
        })),
      }
    : null;
  const parts = [
    ...(young ?? [core]),
    type,
    face,
    pull,
    stress,
    blind,
    help,
    ...(career ? [work] : []),
    ...(!young && !pupil ? [money] : []),
    love,
    match,
    young || pupil ? null : home,
    kids,
    guide,
    health,
    luck,
    sky,
    ...(ziwei?.parts ?? []),
    house && {
      id: house.id,
      title: house.title,
      why: house.why,
      text: [
        ...house.text,
        ...house.sides.flatMap(({ name, lines }) =>
          lines.map(({ place, good, text }) => `${name} · ${place} ${good ? '✓' : '✗'} ${text}`),
        ),
      ],
    },
    time,
  ];
  if (aboutChild(w, chart, now)) {
    for (const p of parts) {
      if (!p || p === sky || young?.includes(p)) continue;
      p.title = childVoice(p.title);
      p.text = p.text.map(childVoice);
      p.why = childVoice(p.why);
      if ('tip' in p && p.tip) p.tip = childVoice(p.tip);
    }
    if (face) {
      face.outer = childVoice(face.outer);
      face.inner = childVoice(face.inner);
    }
    for (const t of turns) {
      t.title = childVoice(t.title);
      t.text = childVoice(t.text);
      t.why = childVoice(t.why);
    }
    if (time) time.title = '孩子的成长阶段';
  }
  for (const p of parts) if (p) p.why = plainOnly(p.why);
  for (const x of turns) x.why = plainOnly(x.why);
  return {
    core,
    young,
    pupil,
    career,
    sky,
    ziwei,
    house,
    type,
    face,
    pull,
    stress,
    blind,
    help,
    work,
    money,
    love,
    match,
    home,
    kids,
    guide,
    health,
    luck,
    time,
    all: parts.filter((p) => p !== null) as Part[],
  };
}
/** Love as it is for this reader. Before the reader says which, both, each with its condition. */
function sayStatus(own: NonNullable<ReturnType<typeof forSituation>>, who: Reader): Part {
  const status = who.love;
  const part = { id: 'me-love', why: own.pair.why };
  if (status !== null) {
    const key = status ? 'pair' : 'single';
    const { title, lines, why } = own[key];
    return {
      ...part,
      title,
      text: lines,
      why,
      mark: own.ids[key],
    };
  }
  // Both verdicts without their scenes: two stories in one card leave the reader lost.
  return {
    ...part,
    title: personWords.either[1] + own.pair.title,
    text: [`${personWords.either[0]}${own.single.title}。`, own.pair.mate].filter(Boolean),
    mark: `${own.ids.pair} ${own.ids.single}`,
  };
}
/** The plain sentences of a part, including the pieces a page draws on their own. */
export function sayPart(p: Part, w: Words) {
  const { outer, inner, jobs, rows, turns, line } = p as Partial<
    NonNullable<SelfPage['face']> &
      SelfPage['work'] &
      SelfPage['luck'] &
      SelfPage['type'] &
      NonNullable<SelfPage['time']>
  >;
  const stop = w.lang === 'zh-Hans' ? '。' : '.';
  const end = (s: string) => (/[。.？?！!：:]$/.test(s) ? s : s + stop);
  return join(
    w,
    [
      p.title,
      line,
      outer && `${w.ui.faceOut}${w.lang === 'zh-Hans' ? '：' : ': '}${outer}`,
      inner && `${w.ui.faceIn}${w.lang === 'zh-Hans' ? '：' : ': '}${inner}`,
      ...p.text,
      jobs &&
        `${w.ui.consider}${w.lang === 'zh-Hans' ? '：' : ': '}${jobs.join(w.lang === 'zh-Hans' ? '、' : ', ')}`,
      ...(rows ?? []).flatMap((r) => [r.name, ...r.habits]),
      ...(turns ?? []).flatMap((x) =>
        [
          x.summaryOnly ? x.label : `${x.label}${w.lang === 'zh-Hans' ? '，' : ', '}${x.title}`,
          x.text,
        ].filter(Boolean),
      ),
      p.tip,
    ]
      .filter((x) => !!x)
      .map((x) => end(x!)),
  );
}

/** Advice for the reader's present situation. `job` and `love` index w.situations and w.loves. */
export function adviceNow(chart: Chart, words: Words, now: Date, job: number | null, love: number | null) {
  const w = selfFor(words, chart, now);
  const s = readSelf(chart);
  const own = personOf(chart, words, now, { job, love });
  const direct = directPage(words, chart, now);
  const reader = readerFor(chart, now, { job, love });
  if (direct) job = reader.job;
  const link = !own ? s.love.kind : love === 0 ? 'none' : own.link;
  const d = chart.decades[decadeAt(chart, now)];
  const wording = d ? directDecade(w, chart, d, now) : null;
  return {
    id: 'me-now',
    lead:
      !d || own || (direct && (job !== null || love !== null))
        ? null
        : wording
          ? sayDecade(chart, d, w, wording, { who: reader }).text
          : (followPeriod(chart, w, d.theme)?.[1] ?? w.nowTheme[d.theme]!),
    job:
      job === null
        ? null
        : {
            name: direct && job === 2 ? '在家' : w.situations[job]!,
            text:
              direct && reader.elder && job === 0
                ? situation.elderAdvice[s.first]!
                : direct && job === 2
                  ? situation.homeAdvice[s.first]!
                  : w.advice[job]![s.first]!,
          },
    love:
      love === null || isMinor(chart, now)
        ? null
        : {
            name: w.loves[love]!,
            text: love === 0 && own?.single.tip ? own.single.tip : w.loveAdvice[love]![link]!,
          },
    why: plainOnly(w.nowWhy(d ? word(w, d) : null, w.themes[s.first]!, chart.shares[s.first]!)),
  };
}

export type PairPart = Part & { area: string; tone: PairTone };
/** Both the page and the tools apply the owner's choices and never pair a minor romantically. */
export const pairKind = (a: Chart, b: Chart, kind: number, now: Date) =>
  kind === 0 && isMinor(b, now) ? 3 : forOwner(kind, isMinor(a, now));

export function composePair(a: Chart, b: Chart, name: string, asked: number, w: Words, now: Date) {
  const kind = pairKind(a, b, asked, now);
  const f = readPair(a, b, now.getFullYear());
  const names = w.pairAreas;
  const child = aboutChild(w, a, now);
  // Insert the saved name after changing the voice of the authored text.
  const other = child ? '\0' : name;
  const voice = (line: string) =>
    child
      ? line
          .replaceAll(/你们(?:两个人|两个)?/g, '两个人')
          .replaceAll('你', '孩子')
          .replaceAll(other, () => name)
      : line;
  const helps = (c: Chart) => c.help.map((t) => w.elements[mod(elementOf(c.me) + t, 5)]!);
  const part = (
    id: keyof typeof f.tones,
    [title, text]: readonly [string, string],
    why: string,
    more: string[] = [],
  ): PairPart => ({
    id: `pair-${id}`,
    area: voice(names[id]),
    title: voice(title),
    text: [text, ...more].map(voice),
    why: voice(plainOnly(why)),
    tone: f.tones[id],
  });
  const shareWhy = (t: number) => w.pairShareWhy(w.themes[t]!, a.shares[t]!, b.shares[t]!);
  const dayA = a.pillars[2]!.branch,
    dayB = b.pillars[2]!.branch;
  const animal = (c: Chart) => w.animals[c.pillars[0]!.branch]!;
  const give = f.fromA && f.fromB ? 'both' : f.fromB ? 'toYou' : f.fromA ? 'toThem' : 'neither';
  const parts = [
    part(
      'core',
      w.pairStem[f.toA]!,
      w.pairCoreWhy(w.stem(a.me), w.stem(b.me), other, w.themes[f.toA]!, w.themes[f.toB]!),
      [w.pairFrom(other, f.toB), ...(f.stem ? [w.pairCombine] : [])],
    ),
    part('day', w.pairDay[f.day], w.pairDayWhy(w.branch(dayA), w.branch(dayB), f.day)),
    part('zodiac', w.pairZodiac[f.year], w.pairZodiacWhy(animal(a), animal(b))),
    part('give', w.pairGive[give], w.pairGiveWhy(helps(a), helps(b))),
    part('talk', w.pairTalk[f.talk], shareWhy(1)),
    // Shared money says little about a parent and a child.
    ...(kind === 1 || kind === 2 ? [] : [part('money', w.pairMoney[f.money], shareWhy(2))]),
    part('duty', w.pairDuty[f.duty], shareWhy(3)),
  ];
  const count = (tone: PairTone) => parts.filter((p) => p.tone === tone).length;
  return {
    relation: w.pairKinds[kind]!,
    summary: w.pairCount(parts.length, count('easy'), count('work')),
    parts,
    advice: w.pairAdvice[ruleKind(kind)]!.map(voice),
    years: f.years.map((y) => ({ ...y, text: voice(w.pairYear[y.state]) })),
    yearsWhy: w.pairYearsWhy,
    note: kind === 0 ? w.pairNote : w.otherPairNote,
    hourKnown: b.hourKnown,
  };
}
export type PairPage = ReturnType<typeof composePair>;
