import { useState } from 'react';
import type { Locale } from '../data/repository';
import { tr } from './common';
import './readingSize.css';
export function ReadingSize({ locale }: { locale: Locale }) {
  const [size, set] = useState(0);
  const name = tr(locale, '阅读字号', 'Reading size', 'Saiz bacaan', 'எழுத்தளவு');
  return (
    <div className="pc-reading-size" data-size={size}>
      <span>{name}</span>
      <div className="pc-switch" role="group" aria-label={name}>
        {['100%', '115%', '130%'].map((label, i) => (
          <button key={label} type="button" aria-pressed={size === i} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
