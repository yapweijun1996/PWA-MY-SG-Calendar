import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { surveyReady, type Survey } from './PairSurvey';
import { surveyLabels, surveyScenes } from './pairSurveyLabels';
import { pairLabels } from './pairLabels';
import { reading, PAIR_READING_METHOD, type Couple } from './pairReadingRules';
import { familyCases, familyLabels, familyTitle } from './pairFamilyLabels';
import './pairFamily.css';

export { familyTitle };

type Props = { locale: Locale; charts: Couple; survey: Survey; print?: boolean };
type Scene = ReturnType<typeof familyCases>[number];

function FamilySurvey({
  locale,
  survey,
  scene,
  print,
}: Pick<Props, 'locale' | 'survey' | 'print'> & {
  scene: Scene;
}) {
  const id = useId();
  const l = familyLabels(locale);
  if (!surveyReady(survey))
    return (
      <p className="pfm-survey" data-ready="false">
        {l.noAnswers}
      </p>
    );
  const names = pairLabels(locale).people;
  const labels = surveyLabels(locale);
  const scenes = surveyScenes(locale);
  const topics = print ? (['conflict', 'parents'] as const) : scene.topics;
  const rows = topics.map((topic) => {
    const index = scenes.findIndex((s) => s.id === topic);
    const item = scenes[index]!;
    const a = survey.answers[0][index]!,
      b = survey.answers[1][index]!;
    return { item, a, b, match: a === b, trial: item.actions[a === b ? a : 2] };
  });
  // Follow the scenario's question order, inviting a difference first when there is one.
  const focus = rows.find((row) => !row.match) ?? rows[0]!;
  return (
    <section className="pfm-survey" data-ready="true" aria-labelledby={id}>
      <h4 id={id}>{l.answers}</h4>
      <p className="pfm-caption">{l.note}</p>
      <div className="pfm-pairs">
        {rows.map(({ item, match, a, b }) => (
          <div className="pfm-answer" key={item.id} data-topic={item.id} data-match={match}>
            <strong>
              {item.topic} · {match ? labels.same : labels.different}
            </strong>
            <span>
              {names[0]} · {item.choices[a]}
            </span>
            <span>
              {names[1]} · {item.choices[b]}
            </span>
          </div>
        ))}
      </div>
      {!print && !focus.match && (
        <p className="pfm-bridge">
          <strong>{l.say}</strong> · {scene.bridge}
        </p>
      )}
      {!print && (
        <p className="pfm-practice">
          <strong>
            {l.start} · {focus.item.topic}
          </strong>{' '}
          {focus.trial}
        </p>
      )}
    </section>
  );
}

export function PairFamily({ locale, charts, survey, print = false }: Props) {
  const id = useId();
  const scenes = familyCases(locale);
  const [key, choose] = useState<Scene['id']>('couple');
  const current = scenes.find((scene) => scene.id === key)!;
  const l = familyLabels(locale);
  const r = reading(charts, locale);
  return (
    <section
      className={'pair-family ' + (print ? 'is-print' : 'pc-panel')}
      lang={locale}
      aria-labelledby={id}
    >
      <h3 id={id}>{familyTitle(locale)}</h3>
      {print ? (
        <p>
          {l.practice} · {l.overview}
        </p>
      ) : (
        <>
          <p className="pfm-caption">{l.guide}</p>
          <div className="pc-switch pfm-tabs" role="group" aria-label={l.practice}>
            {scenes.map(({ id: scene, tab }) => (
              <button
                key={scene}
                type="button"
                data-family={scene}
                aria-pressed={key === scene}
                aria-controls={id + '-detail'}
                onClick={() => choose(scene)}
              >
                {tab}
              </button>
            ))}
          </div>
        </>
      )}
      <div id={id + '-detail'} aria-live={!print ? 'polite' : undefined}>
        {(print ? scenes : [current]).map((scene) => (
          <article key={scene.id} className="pfm-detail" data-scene={scene.id}>
            <h4>
              {print && scene.tab + ' · '}
              {scene.issue}
            </h4>
            {!print && (
              <div className="pfm-voices">
                <p>
                  <strong>{l.say}</strong>
                  {scene.say}
                </p>
                <p>
                  <strong>{l.reply}</strong>
                  {scene.reply}
                </p>
              </div>
            )}
            <p className="pfm-practice">
              <strong>{l.trial}</strong> · {scene.trial}
            </p>
            <p>
              <strong>{l.review}</strong> · {scene.review}
            </p>
          </article>
        ))}
      </div>
      <FamilySurvey locale={locale} survey={survey} scene={current} print={print} />
      <section className="pfm-chart">
        <h4>
          {l.chart} <small>{PAIR_READING_METHOD}</small>
        </h4>
        <p className="pfm-caption">{l.limit}</p>
        {r.partial && <p>{r.partial}</p>}
        <p>{r.palace}</p>
        <p>
          <strong>{r.l.discuss}</strong> · {r.prompt}
        </p>
      </section>
      {!print && <p className="pfm-print-note">{l.privacy}</p>}
    </section>
  );
}
