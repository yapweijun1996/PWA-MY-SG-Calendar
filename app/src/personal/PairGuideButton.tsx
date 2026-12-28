import { useEffect, useRef } from 'react';
import type { Locale } from '../data/repository';
import { tr } from './common';
import { mountGuideArt } from './pairGuideArt';
import './pairGuideButton.css';

type Props = {
  locale: Locale;
  board: boolean;
  active: boolean;
  onClick: () => void;
};

export function PairGuideButton({ locale, board, active, onClick }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ref.current) return mountGuideArt(ref.current);
  }, []);
  const text = active
    ? tr(locale, '回到讲解', 'Return', 'Kembali', 'திரும்பு')
    : tr(locale, '分步讲解', 'Guide', 'Panduan', 'வழிகாட்டி');
  const description = active
    ? tr(
        locale,
        '回到讲解控制区',
        'Return to guide controls',
        'Kembali ke kawalan panduan',
        'திரும்பு · வழிகாட்டி கட்டுப்பாடுகள்',
      )
    : tr(
        locale,
        '分步讲解',
        'Guide · Start the step-by-step explanation',
        'Panduan langkah demi langkah',
        'வழிகாட்டி · படிப்படியான விளக்கத்தைத் தொடங்கு',
      );
  return (
    <button
      type="button"
      ref={ref}
      className="pair-guide-button"
      data-board={board}
      data-active={active}
      lang={locale}
      aria-label={description}
      onClick={onClick}
    >
      <span className="pg-art" aria-hidden="true">
        <canvas />
        <svg className="pg-orbits" viewBox="0 0 140 108" fill="none">
          {board ? (
            <>
              <ellipse cx="53" cy="51" rx="46" ry="33" transform="rotate(45 53 51)" stroke="var(--pc-ink)" />
              <ellipse
                cx="87"
                cy="57"
                rx="46"
                ry="33"
                transform="rotate(-42 87 57)"
                stroke="var(--secondary)"
              />
            </>
          ) : (
            <>
              <ellipse
                cx="70"
                cy="54"
                rx="71"
                ry="15"
                transform="rotate(-24 70 54)"
                stroke="var(--secondary)"
              />
              <ellipse cx="70" cy="54" rx="71" ry="13" transform="rotate(28 70 54)" stroke="var(--pc-moon)" />
            </>
          )}
        </svg>
        <span className="pg-symbol">
          <svg viewBox="0 0 24 24" fill="currentColor">
            {active ? (
              <path d="M2 9h3v6H2zm6-6h3v18H8zm6 3h3v12h-3zm6 4h2v4h-2z" />
            ) : (
              <path d="M5 2.4Q5 .8 6.5 1.7l15.3 9.2q1.6 1.1 0 2.2L6.5 22.3Q5 23.2 5 21.6Z" />
            )}
          </svg>
        </span>
      </span>
      <span className="pg-label">{text}</span>
    </button>
  );
}
