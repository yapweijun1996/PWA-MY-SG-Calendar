import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../../Icons';
import {
  bandIds,
  learnLocales,
  stageIds,
  topicIds,
  type BaziLearnProps,
  type Card,
  type LearnChart,
  type LearnContent,
  type LearnLocale,
  type Person,
  type StageId,
  type TermId,
  type TopicId,
} from './contract';
import { languageLabels, learnLabels as l, stageLabels } from './learnLabels';
import { BranchPair, CardText, Character, localText, PillarTiles, ShareStrip } from './parts/LessonChart';
import './baziLearn.css';

type Step =
  | 'choose'
  | 'pillars'
  | 'meHeading'
  | 'questions'
  | 'element'
  | 'places'
  | 'visibility'
  | 'touches'
  | 'takeaway'
  | 'quiz';
type LearnerChart = Omit<Person, 'stage'>;
type Scene = { body: ReactNode; cards?: Card[]; terms?: TermId[] };

const progress: Record<Step, number> = {
  choose: 1,
  pillars: 2,
  meHeading: 3,
  questions: 4,
  element: 5,
  places: 5,
  visibility: 5,
  touches: 5,
  takeaway: 6,
  quiz: 6,
};
const elementCharacters = '木火土金水';
const choiceIcons = ['heart', 'sun', 'planner', 'layers', 'document', 'heart'] as const;

function relevantLinks(chart: LearnChart, positions: readonly number[]) {
  const touches = (a: number, b: number, pillars: ReadonlySet<number>) => pillars.has(a) || pillars.has(b);
  const pillars = new Set(positions);
  // If a combine is included, include the other links of both of its pillars.
  let size: number;
  do {
    size = pillars.size;
    for (const { kind, a, b } of chart.relations) {
      if (kind === 'combine' && touches(a, b, pillars)) {
        pillars.add(a);
        pillars.add(b);
      }
    }
  } while (size !== pillars.size);
  return chart.relations.filter(({ a, b }) => touches(a, b, pillars));
}

function WordHelp({
  terms,
  content,
  lang,
}: {
  terms: readonly TermId[];
  content: LearnContent;
  lang: LearnLocale;
}) {
  const [open, setOpen] = useState<TermId | null>(null);
  const id = useId();
  return (
    <div className="bl-word-help">
      <div className="bl-row" role="group" aria-label={l.terms[lang]}>
        {terms.map((term) => (
          <button
            type="button"
            className="pc-text bl-term"
            aria-expanded={open === term}
            aria-controls={id}
            key={term}
            onClick={() => setOpen(open === term ? null : term)}
          >
            {localText(content.terms[term].name[lang], lang)} <Icon name="down" />
          </button>
        ))}
      </div>
      <div id={id} aria-live="polite">
        {open && <p className="bl-note">{localText(content.terms[open].meaning[lang], lang)}</p>}
      </div>
    </div>
  );
}

export function BaziLearn({ locale, content, demos, own, onEnterOwn, onDeeper }: BaziLearnProps) {
  const [lang, setLang] = useState<LearnLocale>(locale === 'ta' ? 'en' : locale);
  const [step, setStep] = useState<Step>(own ? 'pillars' : 'choose');
  const [person, setPerson] = useState<LearnerChart | null>(own);
  const [lastOwn, setLastOwn] = useState(own);
  const [stage, setStage] = useState<StageId | null>(null);
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [pillar, setPillar] = useState<number | null>(null);
  const [elementTap, setElementTap] = useState<number | null>(null);
  const [elementFound, setElementFound] = useState(false);
  const [found, setFound] = useState<readonly number[]>([]);
  const [placeTap, setPlaceTap] = useState<number | 'all' | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [completed, setCompleted] = useState<readonly TopicId[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  function clearTrail() {
    setElementTap(null);
    setElementFound(false);
    setFound([]);
    setPlaceTap(null);
    setAnswer(null);
  }

  function start(nextPerson: LearnerChart | null, nextStage: StageId | null) {
    setPerson(nextPerson);
    setStage(nextStage);
    setTopic(null);
    setPillar(null);
    clearTrail();
    setStep(nextPerson ? 'pillars' : 'choose');
  }

  // Accept chart arrivals while keeping “try another person” usable with the same own prop.
  if (lastOwn !== own) {
    setLastOwn(own);
    if (own && (own.id !== lastOwn?.id || own.chart !== lastOwn.chart)) start(own, null);
  }

  useLayoutEffect(() => {
    const node = heading.current;
    const dialog = node?.closest('dialog.pc');
    if (dialog) dialog.scrollTop = 0;
    node?.focus({ preventScroll: true });
  }, [step, person]);

  const chart = person?.chart;
  const day = chart?.pillars[2];
  const theme = chart?.themes.find((item) => item.id === topic);
  const stateCard = theme && content.states[theme.id][theme.state];
  const positions = [...new Set(theme?.evidence.map((item) => item.pillar))];
  const links = chart ? relevantLinks(chart, topic === 'relationship' ? [2] : positions) : [];
  const route: Step[] = ['choose', 'pillars', 'meHeading', 'questions'];
  if (topic === 'relationship') route.push('touches');
  if (theme) {
    route.push('element');
    if (positions.length) route.push('places');
    route.push('visibility');
    if (theme.state !== 'absent') route.push('touches');
  }
  route.push('takeaway', 'quiz');

  function move(delta: number) {
    const next = route[route.indexOf(step) + delta];
    if (next) setStep(next);
  }

  function tapPlace(index: number) {
    setPlaceTap(index);
    if (positions.includes(index) && !found.includes(index)) setFound([...found, index]);
  }

  function pickTopic(nextTopic: TopicId) {
    if (nextTopic === topic) return;
    setTopic(nextTopic);
    clearTrail();
  }

  function elementRelation(id: TopicId, me: number, target: number) {
    const name = (index: number) => content.elements[index]!.name[lang];
    const space = lang === 'zh-Hans' ? '' : ' ';
    if (id === 'peers') return `${l.sameAs[lang]}${space}${name(me)}`;
    const verb = id === 'expression' || id === 'support' ? l.generates[lang] : l.controls[lang];
    const fromMe = id === 'expression' || id === 'wealth';
    return [name(fromMe ? me : target), verb, name(fromMe ? target : me)].join(space);
  }

  function afterQuiz(nextStep: 'questions' | 'choose') {
    setQuizIndex((quizIndex + 1) % content.quizzes.length);
    if (nextStep === 'choose') {
      start(null, null);
    } else {
      setTopic(null);
      clearTrail();
      setStep(nextStep);
    }
  }

  function scene(): Scene {
    switch (step) {
      case 'choose':
        return {
          body: (
            <>
              <p className="bl-intro">{l.intro[lang]}</p>
              <div className="bl-people">
                {demos.map((demo) => (
                  <button
                    type="button"
                    className="pc-panel bl-person"
                    key={demo.id}
                    onClick={() => start(demo, demo.stage)}
                  >
                    <span
                      className="bl-person-icon"
                      data-element={Math.floor(demo.chart.pillars[2]!.stem / 2)}
                      aria-hidden="true"
                    >
                      <Character part="stem" index={demo.chart.pillars[2]!.stem} lang="zh-Hans" />
                    </span>
                    <span>
                      <strong>{localText(demo.name[lang], lang)}</strong>
                      <small>{localText(demo.birth[lang], lang)}</small>
                    </span>
                    <Icon name="right" />
                  </button>
                ))}
              </div>
              {own && (
                <button type="button" className="pc-go" onClick={() => start(own, null)}>
                  {localText(own.name[lang], lang)} <Icon name="right" />
                </button>
              )}
              <button type="button" className="pc-text" onClick={onEnterOwn}>
                <Icon name="calendar" /> {l.own[lang]}
              </button>
            </>
          ),
        };
      case 'pillars': {
        const selected = pillar === null ? null : chart!.pillars[pillar];
        const card = pillar === null ? null : content.pillars[pillar]!.meaning;
        return {
          cards: card ? [card] : [],
          terms: ['pillar', 'stem', 'branch'],
          body: (
            <>
              <PillarTiles chart={chart!} content={content} lang={lang} selected={pillar} onTap={setPillar} />
              <div className="pc-panel bl-note" aria-live="polite">
                {pillar === null ? (
                  <p>{l.tapPillar[lang]}</p>
                ) : (
                  <>
                    <strong>{localText(content.pillars[pillar]!.name[lang], lang)}</strong>
                    {selected ? (
                      <p className="bl-row">
                        {localText(content.terms.stem.name[lang], lang)}{' '}
                        <Character part="stem" index={selected.stem} lang={lang} />
                        {localText(content.terms.branch.name[lang], lang)}{' '}
                        <Character part="branch" index={selected.branch} lang={lang} />
                      </p>
                    ) : (
                      <p>{l.unknownPillar[lang]}</p>
                    )}
                    {card && <CardText card={card} lang={lang} />}
                  </>
                )}
              </div>
            </>
          ),
        };
      }
      case 'meHeading': {
        const element = Math.floor(day!.stem / 2);
        const master = content.dayMasters[day!.stem]!;
        const { name, picture } = content.elements[element]!;
        return {
          cards: [master, picture],
          terms: ['dayMaster', 'element'],
          body: (
            <div className="pc-panel bl-master" data-element={element}>
              <Character part="stem" index={day!.stem} lang={lang} />
              <div>
                <strong>
                  {localText(content.terms.dayMaster.name[lang], lang)} · {localText(name[lang], lang)}
                </strong>
                <CardText card={master} lang={lang} />
                <CardText card={picture} lang={lang} />
              </div>
            </div>
          ),
        };
      }
      case 'questions':
        return {
          body: (
            <>
              <div>
                <strong>{l.stage[lang]}</strong>
                <div className="pc-switch bl-stages" role="group" aria-label={l.stage[lang]}>
                  {stageIds.map((id) => (
                    <button type="button" aria-pressed={stage === id} key={id} onClick={() => setStage(id)}>
                      {stageLabels[id][lang]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bl-topics" role="group" aria-label={l.topics[lang]}>
                {topicIds.map((id, index) => (
                  <button
                    type="button"
                    className="pc-panel bl-topic"
                    aria-pressed={id === topic}
                    key={id}
                    onClick={() => pickTopic(id)}
                  >
                    <Icon name={choiceIcons[index]!} />
                    <strong>{localText(content.topics[id].name[lang], lang)}</strong>
                    <span>{localText(content.topics[id].question[lang], lang)}</span>
                    {completed.includes(id) && (
                      <small>
                        <Icon name="check" /> {l.done[lang]}
                      </small>
                    )}
                  </button>
                ))}
              </div>
            </>
          ),
        };
      case 'element': {
        const me = Math.floor(day!.stem / 2);
        const target = theme!.element;
        const how = content.topics[topic!].how;
        const terms: TermId[] = ['element'];
        if (topic === 'expression' || topic === 'support') terms.push('generate');
        if (topic === 'work' || topic === 'wealth') terms.push('control');
        return {
          cards: [how],
          terms,
          body: (
            <>
              <div className="bl-ring" role="group" aria-label={l.element[lang]}>
                {content.elements.map(({ name }, index) => (
                  <button
                    type="button"
                    className="pc-panel bl-element"
                    data-element={index}
                    data-target={index === target && elementTap !== null}
                    data-me={index === me}
                    aria-pressed={index === elementTap}
                    key={index}
                    onClick={() => {
                      setElementTap(index);
                      if (index === target) setElementFound(true);
                    }}
                  >
                    <span lang="zh-Hans">{elementCharacters[index]}</span>
                    {name[lang] !== elementCharacters[index] && (
                      <strong>{localText(name[lang], lang)}</strong>
                    )}
                    {index === me && <small>{l.me[lang]}</small>}
                    {index === target && elementTap !== null && <small>{l.target[lang]}</small>}
                  </button>
                ))}
              </div>
              <div className="pc-panel bl-note">
                <CardText card={how} lang={lang} />
                {topic && topic !== 'relationship' && <p>{l.ringRule[topic][lang]}</p>}
              </div>
              <p className="bl-feedback" role="status">
                {elementTap === target && <strong>{elementRelation(topic!, me, target)} · </strong>}
                {
                  l[
                    elementTap === null
                      ? 'elementHint'
                      : elementTap === target
                        ? 'elementFound'
                        : 'elementTry'
                  ][lang]
                }
              </p>
            </>
          ),
        };
      }
      case 'places': {
        const feedback =
          placeTap === null
            ? 'placesHint'
            : placeTap === 'all'
              ? 'shown'
              : !chart!.pillars[placeTap]
                ? 'unknownTry'
                : positions.includes(placeTap)
                  ? 'hit'
                  : 'miss';
        return {
          body: (
            <>
              <PillarTiles
                chart={chart!}
                content={content}
                lang={lang}
                selected={typeof placeTap === 'number' ? placeTap : null}
                found={found}
                onTap={tapPlace}
              />
              <p className="bl-feedback" role="status">
                {typeof placeTap === 'number' && (
                  <strong>{localText(content.pillars[placeTap]!.name[lang], lang)} · </strong>
                )}
                {l[feedback][lang]} {l.hits[lang]} {found.length}/{positions.length}
              </p>
              <button
                type="button"
                className="pc-text"
                onClick={() => {
                  setFound(positions);
                  setPlaceTap('all');
                }}
              >
                <Icon name="check" /> {l.show[lang]}
              </button>
            </>
          ),
        };
      }
      case 'visibility': {
        const { state, borderline, evidence, share } = theme!;
        const [low, high] = share;
        const format = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 });
        const shareText =
          low === high
            ? format.format(low / 100)
            : `${format.format(low / 100)}–${format.format(high / 100)}`;
        const terms: TermId[] = ['band', 'share'];
        if (borderline) terms.push('borderline');
        if (evidence.some(({ part }) => part === 'branch')) terms.push('hiddenStem');
        return {
          cards: [stateCard!],
          terms,
          body: (
            <>
              <div className="pc-panel bl-note">
                <ol className="bl-scale" aria-label={l.visibilityScale[lang]}>
                  {bandIds.map((band) => (
                    <li key={band} aria-current={state === band ? 'true' : undefined}>
                      {state === band && <Icon name="check" />} {l[band][lang]}
                    </li>
                  ))}
                </ol>
                {low === high && <ShareStrip chart={chart!} content={content} lang={lang} topic={topic!} />}
                <CardText card={stateCard!} lang={lang} />
                {!positions.length && <p>{l[state === 'absent' ? 'absent' : 'noKnown'][lang]}</p>}
                {!chart!.hourKnown && <p>{l.unknownTime[lang]}</p>}
                {borderline && <p>{l.borderline[lang]}</p>}
              </div>
              <details className="pc-panel bl-count">
                <summary>{l.counted[lang]}</summary>
                <div>
                  {!chart!.hourKnown && <p>{l.knownEvidence[lang]}</p>}
                  {evidence.length > 0 && (
                    <ul>
                      {evidence.map(({ pillar: index, part, stem, points }) => (
                        <li key={`${index}-${part}-${stem}`}>
                          <span>
                            {localText(content.pillars[index]!.name[lang], lang)} ·{' '}
                            {localText(
                              content.terms[part === 'stem' ? 'stem' : 'hiddenStem'].name[lang],
                              lang,
                            )}
                          </span>
                          <Character part="stem" index={stem} lang={lang} />
                          <span>
                            {points} {l.points[lang]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p>
                    <strong>
                      {l.share[lang]} · {shareText}
                    </strong>
                  </p>
                </div>
              </details>
            </>
          ),
        };
      }
      case 'touches': {
        const relationship = topic === 'relationship';
        const none = relationship && links.length === 0 ? content.relations.none : null;
        const how = relationship ? content.topics.relationship.how : null;
        return {
          cards: [
            ...links.map(({ kind }) => content.relations[kind]),
            ...(none ? [none] : []),
            ...(how ? [how] : []),
          ],
          terms: [
            ...new Set<TermId>([
              ...(relationship ? ['branch' as const] : []),
              ...links.map(({ kind }) => kind),
            ]),
          ],
          body: (
            <>
              {how && (
                <div className="pc-panel bl-note">
                  <div className="bl-row">
                    <strong>{l.dayBranch[lang]}</strong>{' '}
                    <Character part="branch" index={day!.branch} lang={lang} />
                  </div>
                  <CardText card={how} lang={lang} />
                </div>
              )}
              {links.length ? (
                <ul className="bl-links">
                  {links.map((relation) => (
                    <BranchPair
                      key={`${relation.a}-${relation.b}-${relation.kind}`}
                      chart={chart!}
                      content={content}
                      lang={lang}
                      relation={relation}
                    />
                  ))}
                </ul>
              ) : none ? (
                <CardText card={none} lang={lang} />
              ) : (
                <p>{l.noLinks[lang]}</p>
              )}
            </>
          ),
        };
      }
      case 'takeaway': {
        const meaning = content.meanings[topic!][stage!];
        const reflection = content.reflections[topic!][stage!];
        const stems = new Set(theme?.evidence.map(({ stem }) => stem));
        const branches = new Set<number>();
        if (topic === 'relationship') {
          branches.add(day!.branch);
          for (const { a, b } of links) {
            branches.add(chart!.pillars[a]!.branch);
            branches.add(chart!.pillars[b]!.branch);
          }
        } else {
          for (const item of theme!.evidence) {
            if (item.part === 'branch') branches.add(chart!.pillars[item.pillar]!.branch);
          }
        }
        return {
          cards: [meaning, reflection, ...(stateCard ? [stateCard] : [])],
          body: (
            <>
              <div className="pc-panel bl-note">
                <strong>
                  {localText(content.topics[topic!].name[lang], lang)} · {stageLabels[stage!][lang]}
                </strong>
                <small>{l.inLife[lang]}</small>
                <CardText card={meaning} lang={lang} />
                <small>{l.inChart[lang]}</small>
                {stateCard && <CardText card={stateCard} lang={lang} />}
                {stems.size + branches.size > 0 ? (
                  <div className="bl-row">
                    <strong>{l.characters[lang]}</strong>
                    {[...stems].map((stem) => (
                      <Character key={`stem-${stem}`} part="stem" index={stem} lang={lang} />
                    ))}
                    {[...branches].map((branch) => (
                      <Character key={`branch-${branch}`} part="branch" index={branch} lang={lang} />
                    ))}
                  </div>
                ) : (
                  <p>{l[theme?.state === 'absent' ? 'absent' : 'noKnown'][lang]}</p>
                )}
              </div>
              <div className="bl-think">
                <small>{l.think[lang]}</small>
                <CardText card={reflection} lang={lang} />
              </div>
            </>
          ),
        };
      }
      case 'quiz': {
        const quiz = content.quizzes[quizIndex]!;
        return {
          body: (
            <>
              <strong>{localText(quiz.question[lang], lang)}</strong>
              <div className="bl-quiz">
                {quiz.choices.map((choice, index) => (
                  <button
                    type="button"
                    className="pc-panel"
                    aria-pressed={answer === index}
                    key={index}
                    onClick={() => {
                      setAnswer(index);
                      if (!completed.includes(topic!)) setCompleted([...completed, topic!]);
                    }}
                  >
                    {localText(choice[lang], lang)}
                  </button>
                ))}
              </div>
              <div className="bl-feedback" role="status">
                {answer !== null && (
                  <>
                    <strong>
                      {answer === quiz.answer
                        ? l.correct[lang]
                        : localText(`${l.retry[lang]} “${quiz.choices[quiz.answer]![lang]}”`, lang)}
                    </strong>
                    <p>{localText(quiz.why[lang], lang)}</p>
                  </>
                )}
              </div>
            </>
          ),
        };
      }
    }
  }

  const { body, cards, terms } = scene();
  const nextDisabled =
    (step === 'pillars' && pillar === null) ||
    (step === 'questions' && (!stage || !topic)) ||
    (step === 'element' && !elementFound) ||
    (step === 'places' && found.length < positions.length);

  return (
    <section className="bazi-learn" lang={lang}>
      <div className="bl-header">
        <div className="pc-switch" role="group" aria-label={l.language[lang]}>
          {learnLocales.map((id) => (
            <button type="button" lang={id} aria-pressed={lang === id} key={id} onClick={() => setLang(id)}>
              {languageLabels[id]}
            </button>
          ))}
        </div>
        <progress aria-label={l.progress[lang]} max={6} value={progress[step]} />
      </div>
      <div className="bl-scene" key={step}>
        <h2 ref={heading} tabIndex={-1}>
          {l[step][lang]}
        </h2>
        {cards?.some(({ review }) => review === 'pending') && <p className="bl-draft">{l.draft[lang]}</p>}
        {body}
        {step !== 'choose' && (
          <div className="bl-actions">
            <button type="button" className="pc-text" onClick={() => move(-1)}>
              <Icon name="left" /> {l.back[lang]}
            </button>
            {step !== 'quiz' ? (
              <button type="button" className="pc-go" disabled={nextDisabled} onClick={() => move(1)}>
                {l.next[lang]} <Icon name="right" />
              </button>
            ) : (
              answer !== null && (
                <button type="button" className="pc-go" onClick={() => afterQuiz('questions')}>
                  {l.anotherTopic[lang]}
                </button>
              )
            )}
          </div>
        )}
        {step === 'quiz' && answer !== null && (
          <div className="bl-row">
            <button type="button" className="pc-text" onClick={() => afterQuiz('choose')}>
              {l.anotherPerson[lang]}
            </button>
            {onDeeper && person === own && (
              <button type="button" className="pc-text" onClick={onDeeper}>
                {l.deeper[lang]} <Icon name="right" />
              </button>
            )}
          </div>
        )}
        {!!terms?.length && <WordHelp terms={terms} content={content} lang={lang} />}
        <p className="bl-scope">{l.tradition[lang]}</p>
      </div>
    </section>
  );
}
