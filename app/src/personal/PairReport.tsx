import { lazy, Suspense, useState } from 'react';
import { addDays } from '../domain/civil-date';
import { cityName, clock } from './BirthForm';
import { offsetLabel } from './birthCalendar';
import { baziLabels } from './baziLabels';
import { branches, tr } from './common';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { pairPanelLabels } from './pairPanelLabels';
import { readingLabels } from './readingLabels';
import { pairFirstLook } from './pairFirstLook';
import { pairDayGuide } from './pairDayGuide';
import { pairEveryday } from './pairEveryday';
import { readingLabels as pairTerms } from './pairReadingLabels';
import { pairInsight } from './pairInsight';
import type { PairSource } from './PairPanels';
import { glyph, pairEvidence } from './PairResult';
import { PairTrends } from './PairTrends';
import { trendLabels } from './pairTrendsLabels';
import { PairRelationship } from './PairRelationship';
import { relationshipLabels } from './pairRelationshipLabels';
import { History } from './History';
import { PairFamily, familyTitle } from './PairFamily';
import { PairLetters, letterTitle } from './PairLetters';
import { PairPortrait, portraitTitle } from './PairPortrait';
import { PairSurvey, emptySurvey, surveyReady, surveyTitle, type Survey } from './PairSurvey';
import { PairCover, CoverChoice, type CoverArt } from './PairCover';
import { PairAdvice } from './PairAdvice';
import { PairDynamics, type Responses } from './PairDynamics';
import { dynamicsLabels } from './pairDynamicsLabels';
import { PairTopics } from './PairTopics';
import { PairDecade } from './PairDecade';
import { PairRadar } from './PairRadar';
import { PairSeal } from './PairSeal';
import { pairReadingLines } from './PairReading';
import { pairZiweiLines } from './PairZiwei';
import { PairBook, type Chapter } from './PairBook';
import { PairNeeds, type Needs } from './PairNeeds';
import { needsLabels } from './pairNeedsLabels';
import { PairOverview } from './PairOverview';
import { PairSpouse } from './PairSpouse';
import { overviewLabels } from './pairOverviewLabels';
import { spouseLabels } from './pairSpouseLabels';
import { PairFinance } from './PairFinance';
import { financeLabels } from './pairFinanceLabels';
import { PairLife } from './PairLife';
import { hasWeddingContext, type WeddingContext } from './pairWeddingsContext';
import { PairWeddings } from './PairWeddings';
import { pairWeddingsLabels } from './pairWeddingsLabels';
import { timelineBounds } from './timelineRules';
import type { ZiweiResult } from './protocol';
import { reportLabels, reportClockRule } from './reportLabels';

// The ordinary builds have no order UI or API. Missing rehearsal assets cannot hide the free report.
const OrderLab = __PAIR_REHEARSAL__
  ? lazy(() =>
      import('./OrderLab').catch(() => ({
        default: ({ children }: { children: (extra?: Chapter) => React.ReactElement }) => children(),
      })),
    )
  : null;

type Props = PairSource & {
  needs: Needs;
  survey: Survey;
  dates: string[];
  wedding: WeddingContext;
  responses: Responses;
  stars: [ZiweiResult, ZiweiResult] | null;
  rule: number;
  timing: string[];
  year: number | null;
  manualYear: boolean;
  start: number | null;
};

function Lines({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="pair-sheet-lines">
      <h3>{title}</h3>
      <ul>
        {lines.map((text, i) => (
          <li key={i}>{text}</li>
        ))}
      </ul>
    </div>
  );
}

export function PairReport({
  locale,
  charts,
  members,
  policy,
  needs,
  survey,
  dates,
  wedding,
  responses,
  stars,
  rule,
  timing,
  year,
  manualYear,
  start,
}: Props) {
  const l = pairPanelLabels(locale),
    pair = pairLabels(locale),
    r = reportLabels(locale),
    base = labels(locale),
    b = baziLabels(locale);
  const [art, setArt] = useState<CoverArt>('cranes');
  const ready = surveyReady(survey);
  const [selected, toggle] = useState({
    cover: true,
    overview: false,
    letterA: false,
    letterB: false,
    family: false,
    portrait: false,
    survey: false,
    relationship: false,
    dynamics: false,
    needs: false,
    life: false,
    finance: false,
    topics: false,
    reading: false,
    stars: false,
    spouse: false,
    timing: false,
    weddings: false,
    weddingDetails: false,
    decade: false,
    trends: false,
    include: false,
  });
  const insight = pairInsight(charts, locale);
  const rl = readingLabels(locale);
  const intro = pairFirstLook(insight.facts, locale);
  const guide = pairDayGuide(insight.facts, locale);
  const example = selected.cover ? pairEveryday(insight.facts, locale) : intro?.example;
  const { grid, joined, partial } = insight.facts.comparison;
  const [left, right] = charts;
  const plain = locale === 'zh-Hans';
  const dayLine = insight.facts.day
    ? insight.dayLine
    : pairEvidence(left.pillars[2]!, right.pillars[2]!, 2, 2, grid[2]![2]!, locale).join(' / ');
  const matches = grid.flatMap((row, i) =>
    row.flatMap((links, j) =>
      links?.length
        ? [
            [
              b.names[i],
              glyph(left.pillars[i]!),
              '×',
              b.names[j],
              glyph(right.pillars[j]!),
              '·',
              links.map((k) => pair.links[k]).join(' / '),
            ].join(' '),
          ]
        : [],
    ),
  );
  const ziweiBasis = [
    base.leap + ' · ' + base.policies.ziwei[rule],
    ...(year === null ? [] : [(manualYear ? l.manual : l.linked) + ' · ' + year]),
  ];
  const printStars = stars && selected.stars;
  const printDate = selected.timing && timing.length > 0;
  const [a, birthB] = members.map((m) => m.birth.data.date) as [string, string];
  const bounds = timelineBounds(a > birthB ? a : birthB, true);
  const names = {
    ...l,
    letterA: letterTitle(locale, 0),
    letterB: letterTitle(locale, 1),
    family: familyTitle(locale),
    portrait: portraitTitle(locale),
    survey: surveyTitle(locale),
    relationship: relationshipLabels(locale).title,
    trends: trendLabels(locale).title,
    overview: overviewLabels(locale).title,
    spouse: spouseLabels(locale).title,
    needs: needsLabels(locale).title,
    life: l.life,
    finance: financeLabels(locale).title,
    dynamics: dynamicsLabels(locale).title,
    weddings: pairWeddingsLabels(locale).title,
  };
  const chapters: Chapter[] = [];
  if (selected.cover)
    chapters.push({
      id: 'cover',
      title: l.cover,
      body: <PairCover art={art} locale={locale} charts={charts} members={members} />,
    });
  chapters.push({
    id: 'main',
    title: l.report,
    body: (
      <>
        <header className="pair-sheet-header">
          <PairSeal />
          <div>
            <small>
              {pair.title} · {l.private}
            </small>
            <h2>{l.report}</h2>
          </div>
        </header>
        <div className="pair-sheet-day">
          <h3>{intro?.title ?? insight.title}</h3>
          {intro && <p>{intro.finding}</p>}
          {intro && (
            <h4>
              {rl.evidence} · {insight.title}
            </h4>
          )}
          <strong>{dayLine}</strong>
          {guide && (
            <p>
              {guide.labels} {guide.calculation}
            </p>
          )}
          {guide && (
            <>
              <h4>{rl.meaning}</h4>
              <p>
                {guide.meaning} {guide.method}
              </p>
            </>
          )}
          {insight.exchange && <p>{insight.exchange}</p>}
          <p>{insight.takeaway}</p>
          {example && (
            <p>
              <b>{rl.example}</b> · {example}
            </p>
          )}
        </div>
        {!selected.cover && <PairAdvice charts={charts} locale={locale} print inReport omitExample />}
        {!selected.reading && (
          <section className="pair-sheet-insight">
            <h3>{l.reading}</h3>
            <p>{pairTerms(locale).basis}</p>
            {insight.perspectives.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
            {insight.context && !insight.opening.includes(insight.context) && <p>{insight.context}</p>}
          </section>
        )}
        <div className="pair-sheet-block">
          <h3>{l.caption}</h3>
          <p>{reportClockRule(locale, policy)}</p>
          <table aria-label={l.caption}>
            <thead>
              <tr>
                <td></td>
                {b.names.map((n, i) => (
                  <th key={i} scope="col">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {charts.map(({ pillars }, i) => (
                <tr key={i}>
                  <th scope="row">
                    {pair.people[i]}
                    {members[i]!.sample && <small className="pair-example-tag">{base.example}</small>}
                  </th>
                  {pillars.map((p, j) => (
                    <td key={j} lang="zh-Hans">
                      {glyph(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {members.map(({ birth }, i) => {
            const chart = charts[i]!;
            return (
              <div key={i}>
                {selected.include && (
                  <p className="pair-sheet-private">
                    {pair.people[i]} · {cityName(birth.city, locale)} · {birth.data.date} ·{' '}
                    {clock(birth.data.minute) ?? base.unknown} · {offsetLabel(birth.offsetSeconds)}
                  </p>
                )}
                {chart.solarMinute !== null && (
                  <p>
                    {pair.people[i]} · {r.solar}
                    {selected.include &&
                      ' · ' + addDays(birth.data.date, chart.solarDayShift) + ' ' + clock(chart.solarMinute)}
                  </p>
                )}
                {chart.pillars.map(
                  (p, j) =>
                    'unavailable' in p && (
                      <p key={j}>
                        {pair.people[i]} · {b.names[j]} · {b.reason(p, j)}
                      </p>
                    ),
                )}
              </div>
            );
          })}
        </div>
        <PairRadar charts={charts} locale={locale} print />
        <div className="pair-sheet-links">
          <h3>
            {plain ? '年、月、日、时逐项看' : pair.cross} · {pair.people[0]} × {pair.people[1]}
          </h3>
          {plain && (
            <p>
              每行先看男方，再看女方。「合」表示两个字能配成一对。「冲、刑、害」是古人描述摩擦的几种说法，不能据此断定谁会伤害谁。
            </p>
          )}
          {partial && <p>{pair.partial}</p>}
          {matches.length ? (
            <ul>
              {matches.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          ) : (
            !partial && <p>{pair.noLink}</p>
          )}
          {joined.map((t) => (
            <p key={t.element}>
              {pair.trio} · {t.branches.map((n) => branches[n]).join(' · ')} · {b.elements[t.element]}
            </p>
          ))}
          <p>
            {plain
              ? '同一组字可能有几种说法。这里按传统规则逐项列出，不把合和冲加减成婚配分数。'
              : pair.scope}
          </p>
        </div>
      </>
    ),
  });
  if (selected.overview)
    chapters.push({
      id: 'overview',
      title: names.overview,
      body: <PairOverview charts={charts} locale={locale} responses={responses} needs={needs} print />,
    });
  for (const side of [0, 1] as const) {
    const id = side === 0 ? 'letterA' : 'letterB';
    if (selected[id])
      chapters.push({
        id,
        title: names[id],
        body: <PairLetters locale={locale} charts={charts} needs={needs} responses={responses} side={side} />,
      });
  }
  if (selected.family)
    chapters.push({
      id: 'family',
      title: names.family,
      body: (
        <PairFamily
          locale={locale}
          charts={charts}
          survey={selected.survey && ready ? survey : emptySurvey()}
          print
        />
      ),
    });
  if (selected.portrait)
    chapters.push({
      id: 'portrait',
      title: names.portrait,
      body: <PairPortrait charts={charts} locale={locale} responses={responses} needs={needs} print />,
    });
  if (selected.survey && ready)
    chapters.push({
      id: 'survey',
      title: names.survey,
      body: <PairSurvey survey={survey} locale={locale} />,
    });
  if (selected.relationship)
    chapters.push({
      id: 'relationship',
      title: names.relationship,
      body: <PairRelationship charts={charts} locale={locale} responses={responses} needs={needs} print />,
    });
  if (selected.dynamics)
    chapters.push({
      id: 'dynamics',
      title: names.dynamics,
      body: <PairDynamics locale={locale} charts={charts} responses={responses} />,
    });
  if (selected.needs)
    chapters.push({ id: 'needs', title: names.needs, body: <PairNeeds locale={locale} needs={needs} /> });
  if (selected.life)
    chapters.push({ id: 'life', title: names.life, body: <PairLife locale={locale} print /> });
  if (selected.finance)
    chapters.push({
      id: 'finance',
      title: names.finance,
      body: <PairFinance charts={charts} locale={locale} print />,
    });
  if (selected.reading || selected.topics)
    chapters.push({
      id: 'conversation',
      title: selected.topics ? l.topics : l.reading,
      extraClass: 'pair-conversation',
      body: (
        <>
          {selected.topics && <PairTopics charts={charts} locale={locale} print />}
          {selected.reading && (
            <>
              <p>{pairTerms(locale).basis}</p>
              <Lines title={l.reading} lines={pairReadingLines(charts, locale)} />
            </>
          )}
        </>
      ),
    });
  if (printStars || printDate)
    chapters.push({
      id: 'timing',
      title: [printStars && l.stars, printDate && l.timing].filter(Boolean).join(' · '),
      body: (
        <>
          {printStars && (
            <Lines title={l.stars} lines={[...ziweiBasis, ...pairZiweiLines(stars, locale, year)]} />
          )}
          {printDate && <Lines title={l.timing} lines={timing} />}
        </>
      ),
    });
  if (selected.spouse && stars)
    chapters.push({
      id: 'spouse',
      title: names.spouse,
      body: (
        <>
          <p className="ps-basis">{ziweiBasis.join(' · ')}</p>
          <PairSpouse charts={stars} locale={locale} year={year} print />
        </>
      ),
    });
  if (selected.weddings && bounds && dates.length)
    chapters.push({
      id: 'weddings',
      title: names.weddings,
      body: (
        <PairWeddings
          {...bounds}
          charts={charts}
          dates={dates}
          locale={locale}
          {...(selected.weddingDetails ? { wedding } : {})}
        />
      ),
    });
  if (selected.decade && stars && start !== null)
    chapters.push({
      id: 'decade',
      title: l.decade,
      extraClass: 'pair-ten',
      body: (
        <>
          <p>
            {base.leap} · {base.policies.ziwei[rule]}
          </p>
          <PairDecade charts={stars} locale={locale} start={start} year={year} print />
        </>
      ),
    });
  if (selected.trends && stars && start !== null)
    chapters.push({
      id: 'trends',
      title: names.trends,
      extraClass: 'pair-ten',
      body: (
        <>
          <p>{ziweiBasis[0]}</p>
          <PairTrends charts={stars} locale={locale} start={start} print />
        </>
      ),
    });
  function book(extra?: Chapter) {
    const edition =
      locale + art + JSON.stringify(selected) + chapters.map((ch) => ch.id).join() + (extra?.id ?? '');
    return (
      <>
        <div className="pair-reading-brief">
          <strong>{intro?.title ?? insight.title}</strong>
          <p>{intro?.question ?? insight.takeaway}</p>
          <p className="pair-proof">
            {rl.evidence} · {dayLine}
          </p>
        </div>
        <details className="pair-options">
          <summary>
            {r.options} · {Object.values(selected).filter(Boolean).length}{' '}
            {tr(locale, '项已选', 'selected', 'dipilih', 'தேர்வு')}
            {selected.include && ' · ' + names.include}
          </summary>
          <fieldset>
            <legend>{r.options}</legend>
            {(Object.keys(selected) as (keyof typeof selected)[]).map((option) => (
              <label key={option}>
                <input
                  type="checkbox"
                  data-include={option}
                  checked={selected[option]}
                  disabled={
                    option === 'survey'
                      ? !ready
                      : option === 'weddingDetails'
                        ? !selected.weddings || !hasWeddingContext(wedding)
                        : option === 'weddings'
                          ? !bounds || !dates.length
                          : option === 'decade' || option === 'trends'
                            ? !stars || start === null
                            : option === 'stars' || option === 'spouse'
                              ? !stars
                              : option === 'timing'
                                ? !timing.length
                                : false
                  }
                  onChange={() =>
                    toggle({
                      ...selected,
                      [option]: !selected[option],
                      ...(option === 'weddings' ? { weddingDetails: false } : {}),
                    })
                  }
                />
                {names[option]}
                {(['overview', 'relationship', 'portrait', 'survey', 'letterA', 'letterB'].includes(option) ||
                  (option === 'family' && selected.survey && ready)) &&
                  ' · ' + l.withAnswers}
                {(option === 'decade' || option === 'trends') && start !== null
                  ? ' · ' + start + '–' + (start + 9)
                  : ''}
              </label>
            ))}
            {ready && selected.family && <p>{l.familyNote}</p>}
            {!ready && <p>{l.unlock}</p>}
            {(!stars || !timing.length) && <p>{l.hint}</p>}
          </fieldset>
          {selected.cover && <CoverChoice locale={locale} art={art} choose={setArt} />}
        </details>
        <History key={'history' + edition} locale={locale} kind="pair" />
        <PairBook key={edition} locale={locale} chapters={extra ? [...chapters, extra] : chapters} />
      </>
    );
  }
  return (
    <div className="pair-report">
      {OrderLab ? (
        <Suspense fallback={book()}>
          <OrderLab key={locale} locale={locale} needs={needs}>
            {book}
          </OrderLab>
        </Suspense>
      ) : (
        book()
      )}
    </div>
  );
}
