import { useId, useState } from 'react';
import type { OverviewInput } from './pairOverviewRules';
import { relationship, scenes, type Scene } from './pairRelationshipRules';
import './pairRelationship.css';

export function PairRelationship({ print = false, ...input }: OverviewInput & { print?: boolean }) {
  const [active, select] = useState<Scene>('care');
  const id = useId();
  const { l, people, repair, evidence } = relationship(input);
  function show(scene: Scene) {
    const same =
      scene === 'care'
        ? input.needs[0] === input.needs[1]
        : people[0]!.actionId === people[1]!.actionId && people[0]!.source === people[1]!.source;
    return (
      <div key={scene} className="prel-scene" data-scene={scene}>
        <h4>
          {print && l.names[scene] + ' · '}
          {l.headings[scene]}
        </h4>
        {scene === 'care' && (
          <>
            <small>{input.needs.every(Boolean) ? l.careBasis : l.careOpen}</small>
            {people.map((person, i) =>
              same && i === 1 ? null : (
                <p key={i}>
                  <strong>
                    {same ? l.both : l.to[i]} · {person.want}
                  </strong>{' '}
                  {input.needs[i] && <>“{person.care}”</>}
                </p>
              ),
            )}
          </>
        )}
        {scene === 'change' && (
          <>
            {people.map((person, i) =>
              same && i === 1 ? null : (
                <p key={i}>
                  <strong>{same ? l.both : person.person}</strong> <small>({person.origin})</small>{' '}
                  {person.actionId && person.routine}
                </p>
              ),
            )}
            {input.responses.every(Boolean) && <p>{l.trial}</p>}
          </>
        )}
        {scene === 'repair' && (
          <>
            {evidence && <small>{evidence}</small>}
            <p>{repair}</p>
            {input.responses.every(Boolean) && <p>“{l.apology}”</p>}
          </>
        )}
      </div>
    );
  }
  return (
    <section
      className={'pair-relationship ' + (print ? 'is-print' : 'pc-panel')}
      lang={input.locale}
      aria-labelledby={id}
    >
      <h3 id={id}>{l.title}</h3>
      <p className="prel-intro">{l.intro}</p>
      <div className="prel-people">
        {people.map((person, i) => (
          <div className="prel-person" data-side={i} data-source={person.source} key={i}>
            <h4>
              {person.person} · {person.day}
            </h4>
            <small>
              {person.origin}
              {person.action && ' · ' + person.action}
            </small>
            <p>{person.pattern}</p>
            {person.gesture && (
              <p className="prel-gesture">
                <strong>{l.giving}</strong> · {person.gesture}
              </p>
            )}
          </div>
        ))}
      </div>
      {print ? (
        scenes.map(show)
      ) : (
        <>
          <div className="pc-switch prel-switch" role="group" aria-labelledby={id}>
            {scenes.map((scene) => (
              <button
                key={scene}
                type="button"
                data-scene={scene}
                aria-controls={id + '-choice'}
                aria-pressed={active === scene}
                onClick={() => select(scene)}
              >
                {l.names[scene]}
              </button>
            ))}
          </div>
          <div id={id + '-choice'} role="status" aria-atomic="true">
            {show(active)}
          </div>
        </>
      )}
    </section>
  );
}
