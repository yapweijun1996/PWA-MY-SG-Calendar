import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../Icons';
import type { Locale } from '../data/repository';
import { tr } from './common';
import { PairGuideButton } from './PairGuideButton';
import type { GuideStep } from './pairGuideSteps';
import { followGuideMark } from './guideMark';
import { LiveQuestion } from './LiveQuestion';
import './pairGuide.css';

type Host = { root: HTMLElement; dialog: HTMLDialogElement };
type Props = { locale: Locale; steps: GuideStep[] };
const reduced = '(prefers-reduced-motion: reduce)';

export function PairGuide({
  locale,
  board,
  screen,
  steps,
}: Props & { board: boolean; screen: RefObject<HTMLElement | null> }) {
  const [host, open] = useState<Host | null>(null);
  function start() {
    const root = screen.current,
      dialog = root?.closest('dialog');
    if (!root || !dialog) return;
    if (host) dialog.querySelector<HTMLElement>('.pair-guide-tray button:not(:disabled)')?.focus();
    else open({ root, dialog });
  }
  return (
    <>
      <PairGuideButton locale={locale} board={board} active={!!host} onClick={start} />
      {host &&
        createPortal(<GuidePlayer {...host} locale={locale} steps={steps} dismiss={open} />, host.dialog)}
    </>
  );
}

function GuidePlayer({
  locale,
  root,
  dialog,
  steps,
  dismiss,
}: Props & Host & { dismiss: (host: null) => void }) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const [index, move] = useState(0);
  const [auto, play] = useState(() => !window.matchMedia(reduced).matches);
  const [live, ask] = useState(false);
  const tray = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const step = steps[index]!;
  const last = index === steps.length - 1;
  const stopped = !auto || last;
  function next(to: number) {
    play(false);
    move(to);
  }
  function toggle() {
    if (last) move(0);
    play(stopped);
  }
  const finish = useCallback(() => {
    dismiss(null);
    const trigger = root.querySelector<HTMLElement>('.pair-guide-button');
    trigger?.focus({ preventScroll: true });
    trigger?.scrollIntoView({ block: 'nearest' });
  }, [dismiss, root]);
  useLayoutEffect(() => {
    const panel = tray.current!;
    const button = root.querySelector('.pair-guide-button');
    function escape(event: Event) {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event.type === 'cancel' && event.target !== dialog) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (live) ask(false);
      else finish();
    }
    function leave() {
      dismiss(null);
    }
    function outside(event: Event) {
      const el = event.target;
      if (el instanceof Node && !panel.contains(el) && !button?.contains(el) && el !== dialog) leave();
    }
    function hidden() {
      if (document.hidden) leave();
    }
    function reduce() {
      if (window.matchMedia(reduced).matches) play(false);
    }
    const media = window.matchMedia(reduced);
    document.addEventListener('keydown', escape, true);
    dialog.addEventListener('cancel', escape, true);
    dialog.addEventListener('pointerdown', outside, true);
    dialog.addEventListener('focusin', outside, true);
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('chart-home', leave);
    window.addEventListener('pagehide', leave);
    window.addEventListener('beforeprint', leave);
    media.addEventListener('change', reduce);
    panel
      .querySelector<HTMLElement>(live ? '[data-live-title]' : '[data-guide-action=toggle]')
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', escape, true);
      dialog.removeEventListener('cancel', escape, true);
      dialog.removeEventListener('pointerdown', outside, true);
      dialog.removeEventListener('focusin', outside, true);
      document.removeEventListener('visibilitychange', hidden);
      document.removeEventListener('chart-home', leave);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('beforeprint', leave);
      media.removeEventListener('change', reduce);
    };
  }, [dialog, root, dismiss, finish, live]);

  useLayoutEffect(() => {
    if (!tray.current || !path.current) return;
    return followGuideMark(dialog, root, tray.current, path.current, step);
  }, [dialog, root, step, live]);
  useEffect(() => {
    if (stopped || live) return;
    const length = Array.from(step.caption).length;
    const delay = Math.min(26000, Math.max(8000, 2300 + length * (locale === 'zh-Hans' ? 245 : 80)));
    const timer = window.setTimeout(() => move(index + 1), delay);
    return () => window.clearTimeout(timer);
  }, [index, live, stopped, locale, step.caption]);

  const label = last
    ? t('从头讲解', 'Replay', 'Ulang', 'மீண்டும்')
    : stopped
      ? t('继续讲解', 'Resume', 'Teruskan', 'தொடர்க')
      : t('暂停讲解', 'Pause', 'Jeda', 'இடைநிறுத்து');
  const close = t('关闭讲解', 'Close guide', 'Tutup panduan', 'வழிகாட்டியை மூடு');
  return (
    <>
      <svg className="pair-guide-mark" aria-hidden="true" fill="none">
        <path key={index} ref={path} pathLength="1" />
      </svg>
      <aside
        className="pair-guide-tray"
        ref={tray}
        data-guide-step={index + 1}
        data-live={live}
        lang={locale}
        aria-label={t('分步讲解', 'Reading guide', 'Panduan bacaan', 'வாசிப்பு வழிகாட்டி')}
      >
        {__PAIR_LIVE__ && live ? (
          <LiveQuestion locale={locale} step={step} onBack={() => ask(false)} onClose={finish} />
        ) : (
          <>
            <div className="pair-guide-line" aria-live="polite" aria-atomic="true">
              <span className="pair-guide-portrait" aria-hidden="true" />
              <p
                key={index}
                tabIndex={0}
                onPointerDown={() => play(false)}
                onFocus={() => play(false)}
                onWheel={() => play(false)}
              >
                {step.caption}
              </p>
            </div>
            <div className="pair-guide-controls">
              <span className="pair-guide-index">
                {index + 1} / {steps.length}
              </span>
              <button
                type="button"
                data-guide-action="previous"
                disabled={index === 0}
                aria-label={t('上一步', 'Previous', 'Sebelum', 'முந்தையது')}
                onClick={() => next(index - 1)}
              >
                <Icon name="left" />
              </button>
              <button
                type="button"
                data-guide-action="toggle"
                aria-label={label}
                title={label}
                data-paused={stopped}
                onClick={toggle}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                  <path d={stopped ? 'M6 3L20 12L6 21Z' : 'M5 4H10V20H5ZM14 4H19V20H14Z'} />
                </svg>
              </button>
              <button
                type="button"
                data-guide-action="next"
                disabled={last}
                aria-label={t('下一步', 'Next', 'Seterusnya', 'அடுத்தது')}
                onClick={() => next(index + 1)}
              >
                <Icon name="right" />
              </button>
              {__PAIR_LIVE__ && (
                <button
                  type="button"
                  data-guide-action="ask"
                  onClick={() => {
                    play(false);
                    ask(true);
                  }}
                >
                  {t('问 Gemini', 'Ask Gemini', 'Tanya Gemini', 'Geminiயிடம் கேள்')}
                </button>
              )}
              <button
                type="button"
                data-guide-action="close"
                aria-label={close}
                title={close}
                onClick={finish}
              >
                <Icon name="close" />
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
