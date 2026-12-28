// Shared contract for the beginner BaZi lesson (BZ-THEME-1). Specification: docs/BAZI-THEME-SPEC.md.
import type { Locale } from '../../data/repository';
import type { BranchRelation } from '../baziRelationsRules';
import type { BaziResult } from '../protocol';

export const THEME_VERSION = 'BZ-THEME-1';
// Order = (theme element - day element + 5) % 5, with elements Wood, Fire, Earth, Metal, Water.
export const themeIds = ['peers', 'expression', 'wealth', 'work', 'support'] as const;
export const topicIds = [...themeIds, 'relationship'] as const;
export const stageIds = ['child', 'adult', 'elder'] as const;
export const learnLocales = ['zh-Hans', 'en', 'ms'] as const;
export const bandIds = ['low', 'mid', 'high'] as const;
// 'absent' has no points at all. 'open' depends on an unknown birth time.
export const stateIds = ['absent', 'low', 'mid', 'high', 'open'] as const;
export const relationIds = ['combine', 'clash', 'punish', 'harm'] as const satisfies BranchRelation[];
export const termIds = [
  'pillar',
  'stem',
  'branch',
  'dayMaster',
  'element',
  'hiddenStem',
  'generate',
  'control',
  'band',
  'borderline',
  'share',
  ...relationIds,
] as const;

export type ThemeId = (typeof themeIds)[number];
export type TopicId = (typeof topicIds)[number];
export type StageId = (typeof stageIds)[number];
export type LearnLocale = (typeof learnLocales)[number];
export type Band = (typeof bandIds)[number];
export type ThemeState = (typeof stateIds)[number];
export type TermId = (typeof termIds)[number];

/** One counted character. `pillar` is 0 year, 1 month, 2 day, 3 hour. `points` uses the month weight 2. */
export type Evidence = { pillar: number; part: 'stem' | 'branch'; stem: number; points: number };
export type Theme = {
  id: ThemeId;
  /** Element 0 to 4: Wood, Fire, Earth, Metal, Water. */
  element: number;
  state: ThemeState;
  /** Known birth time only: the band changes with the month weight. */
  borderline: boolean;
  /** Percent, lowest and highest. Equal when the birth time is known. */
  share: readonly [number, number];
  /** From known pillars, in year, month, day, hour order, stem before branch. */
  evidence: Evidence[];
};
/** `a < b` are pillar positions. */
export type Relation = { kind: BranchRelation; a: number; b: number };
export type LearnChart = {
  /** Stem and branch per pillar, null when unknown. The day pillar is always present. */
  pillars: readonly ({ stem: number; branch: number } | null)[];
  hourKnown: boolean;
  /** All five, in themeIds order. */
  themes: readonly Theme[];
  leading: ThemeId | null;
  /** Every relation between known branches. */
  relations: readonly Relation[];
};
/** Lane A. Null when the year, month or day pillar is unknown. */
export type Analyse = (result: BaziResult, policy: number) => LearnChart | null;

export type Text = Readonly<Record<LearnLocale, string>>;
/** Every reading sentence is a card. Nothing else may interpret a chart. */
export type Card = {
  id: string;
  text: Text;
  /** Key of `sources`. */
  source: string;
  /** shared: common to Zi Ping texts. school: disputed. project: our own teaching wording. */
  certainty: 'shared' | 'school' | 'project';
  review: 'pending' | 'approved';
};
export type Quiz = { question: Text; choices: readonly Text[]; answer: number; why: Text };
export type LearnContent = {
  sources: Readonly<Record<string, { title: string; url?: string }>>;
  /** What each pillar stands for, year to hour. */
  pillars: readonly { name: Text; meaning: Card }[];
  elements: readonly { name: Text; picture: Card }[];
  /** The ten day masters, Jia to Gui: an everyday picture. */
  dayMasters: readonly Card[];
  terms: Readonly<Record<TermId, { name: Text; meaning: Text }>>;
  topics: Readonly<Record<TopicId, { name: Text; question: Text; how: Card }>>;
  /** What the topic is about at this stage. */
  meanings: Readonly<Record<TopicId, Readonly<Record<StageId, Card>>>>;
  /** What the count does and does not say. */
  states: Readonly<Record<ThemeId, Readonly<Record<ThemeState, Card>>>>;
  /** Shown whenever the relation is shown. `none` covers a day branch without relations. */
  relations: Readonly<Record<BranchRelation | 'none', Card>>;
  /** A gentle question to think about. Never advice, never a forecast. */
  reflections: Readonly<Record<TopicId, Readonly<Record<StageId, Card>>>>;
  /** General knowledge about BaZi, not about the reader's chart. At least five. */
  quizzes: readonly Quiz[];
};

export type Person = {
  id: string;
  name: Text;
  /** Stage suggested for a demonstration person. The reader always chooses their own. */
  stage: StageId;
  /** Localised place, date and time line. */
  birth: Text;
  chart: LearnChart;
};
/** Lane C. The screen receives everything and calculates nothing. */
export type BaziLearnProps = {
  /** App locale. Tamil opens in English. The reader can switch inside the lesson. */
  locale: Locale;
  content: LearnContent;
  demos: readonly Person[];
  /** Set after the reader entered their own birth details. */
  own: Omit<Person, 'stage'> | null;
  onEnterOwn: () => void;
  /** Opens the full reading of `own`. Offered only while the reader studies their own chart. */
  onDeeper: (() => void) | null;
};
