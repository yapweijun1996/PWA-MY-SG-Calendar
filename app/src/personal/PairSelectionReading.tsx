import type { Locale } from '../data/repository';
import { pairLabels } from './pairLabels';
import type { pairSelection } from './pairSelection';
import { readingLabels } from './readingLabels';
import './pairSelection.css';

type Props = {
  id: string;
  locale: Locale;
  reading: ReturnType<typeof pairSelection>;
  description: string;
  announce: boolean;
};

// The dial and matrix share one selection. Only announce the updated headline
// next to the control that changed it, never the off-screen copy or full lesson.
export function PairSelectionReading({ id, locale, reading, description, announce }: Props) {
  const labels = readingLabels(locale);
  return (
    <div className="pair-selection" id={id} lang={locale}>
      <div className="pdl-answer" aria-live={announce ? 'polite' : 'off'} aria-atomic="true">
        <h3 data-selection={reading.example ? 'example' : 'takeaway'}>
          {reading.example || reading.takeaway}
        </h3>
        <span className="pdl-selected">{description}</span>
      </div>
      <div className="pdl-meaning">
        <strong>{labels.check}</strong>
        {reading.example && <p data-selection="takeaway">{reading.takeaway}</p>}
        <p data-selection="check">{reading.check}</p>
      </div>
      <p data-selection="reason">
        <strong>{pairLabels(locale).whyDial}</strong> {reading.reason}
      </p>
      <p data-selection="scope">{reading.scope}</p>
    </div>
  );
}
