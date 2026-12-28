// BaZi inside the ordinary calendar: one button in the Almanac that opens the reading over the page.
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { labels } from './labels';
import './charts.css';
import './ink.css';
import './private.css';
// After the shared chart styles, so its own rules win.
import { Life } from './life/Life';

export default function BaziEntry({ locale, dark }: { locale: Locale; dark: boolean }) {
  const [open, show] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button className="pc-entry" ref={opener} onClick={() => show(true)} aria-haspopup="dialog">
        <Icon name="sky" />
        {labels(locale).pillars}
        <Icon name="right" />
      </button>
      {open &&
        createPortal(
          <Life
            locale={locale}
            dark={dark}
            close={() => {
              show(false);
              requestAnimationFrame(() => opener.current?.focus());
            }}
          />,
          document.body,
        )}
    </>
  );
}
