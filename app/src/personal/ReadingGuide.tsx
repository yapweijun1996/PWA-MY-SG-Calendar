import { useId, useState } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { tr } from './common';
import type { ReadingLesson } from './readingLesson';
import './readingGuide.css';

type Props = {
  locale: Locale;
  lesson: ReadingLesson;
  expanded?: boolean;
};

function Practice({ quiz, locale }: { quiz: NonNullable<ReadingLesson['quiz']>; locale: Locale }) {
  const [answer, choose] = useState<number | null>(null);
  const id = useId();
  const correct = answer === quiz.answer;
  return (
    <>
      <p id={id}>{quiz.question}</p>
      <div className="pc-choices" role="group" aria-labelledby={id}>
        {quiz.choices.map((choice, index) => (
          <button
            type="button"
            key={index}
            lang={/^\p{Script=Han}+$/u.test(choice) ? 'zh-Hans' : undefined}
            aria-pressed={index === answer}
            onClick={() => choose(index)}
          >
            {choice}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {answer !== null && (
          <div className="pc-example" data-correct={correct}>
            <strong>
              {correct
                ? tr(locale, '答对了', 'Correct', 'Betul', 'சரி')
                : tr(locale, '再看一下', 'Look again', 'Lihat semula', 'மீண்டும் பாருங்கள்')}
            </strong>
            {quiz.why}
          </div>
        )}
      </div>
    </>
  );
}

// Lessons share no state with the report, the vault or the chart calculation.
export function ReadingGuide({ locale, lesson, expanded = false }: Props) {
  const { title, topics, quiz } = lesson;
  const [open, toggle] = useState(expanded);
  const [step, select] = useState<number | 'quiz'>(0);
  const id = useId();
  const active = step === 'quiz' && quiz ? 'quiz' : typeof step === 'number' && topics[step] ? step : 0;
  const topic = active === 'quiz' ? null : topics[active];
  return (
    <div className="pc-lesson">
      <button
        type="button"
        className="pc-lesson-open"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => toggle(!open)}
      >
        <Icon name="layers" />
        <span>{title}</span>
        <Icon name="down" />
      </button>
      <div hidden={!open} id={id}>
        {open && (
          <>
            <div className="pc-choices" role="group" aria-label={title}>
              {topics.map((item, index) => (
                <button
                  type="button"
                  key={index}
                  data-lesson={index}
                  aria-controls={id + '-answer'}
                  aria-pressed={active === index}
                  onClick={() => select(index)}
                >
                  {item.label}
                </button>
              ))}
              {quiz && (
                <button
                  type="button"
                  data-lesson="quiz"
                  aria-controls={id + '-answer'}
                  aria-pressed={active === 'quiz'}
                  onClick={() => select('quiz')}
                >
                  {tr(locale, '试一题', 'Quick quiz', 'Cuba jawab', 'பயிற்சி')}
                </button>
              )}
            </div>
            <div className="pc-lesson-answer" id={id + '-answer'}>
              {topic ? (
                <div aria-live="polite" aria-atomic="true">
                  <p>{topic.explanation}</p>
                  <div className="pc-example">{topic.example}</div>
                </div>
              ) : (
                quiz && <Practice key={JSON.stringify(quiz)} locale={locale} quiz={quiz} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
