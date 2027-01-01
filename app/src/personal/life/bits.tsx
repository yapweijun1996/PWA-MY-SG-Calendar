import { createContext, use, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Words } from './compose';
import type { Send } from './aiService';
import type { Chart } from './facts';
import { speak, type Speech } from './speech';
import type { Saved } from './store';

export type Life = {
  w: Words;
  chart: Chart;
  now: Date;
  saved: Saved;
  tell?: { who: string; send: Send; credit: boolean };
  update: (patch: Partial<Saved>) => void;
  /** The part to point at after a jump. */
  glow: string;
  show: (id: string) => void;
};
export const LifeContext = createContext<Life | null>(null);
export const useLife = () => use(LifeContext)!;

/** `about` names the subject for screen readers, because one page has many of these buttons. */
export function Reason({ about, children }: { about?: string; children: ReactNode }) {
  const { w } = useLife();
  const [open, set] = useState(false);
  const name = open ? w.ui.whyHide : w.ui.why;
  if (!children) return null;
  return (
    <>
      <button
        className="text"
        aria-expanded={open}
        aria-label={about && `${name} ${about}`}
        onClick={() => set(!open)}
      >
        {name}
      </button>
      {open && <p className="why">{children}</p>}
    </>
  );
}

/** The reader's situation. Every page reads it, so choosing here changes them all; the same choice again takes it back. */
export function Situation({ of }: { of: 'job' | 'love' }) {
  const { w, saved, update } = useLife();
  return (
    <div className="chips" role="group" aria-label={w.ui.nowSub}>
      {(of === 'job' ? w.situations : w.loves).map((name, i) => (
        <button
          key={name}
          aria-pressed={saved[of] === i}
          onClick={() => update({ [of]: saved[of] === i ? null : i })}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

/** "Does it fit?" Two answers inside a reading, three for a past year. */
export function Fit({ id, full = false, names }: { id: string; full?: boolean; names?: string[] }) {
  const { w, saved, update } = useLife();
  return (
    <div className={full ? 'fit' : 'mini'} role="group" aria-label={w.ui.fitAsk}>
      {(names ?? w.ui.fits).slice(0, full ? 3 : 2).map((name, i) => (
        <button
          key={name}
          aria-pressed={saved.fit[id] === i}
          onClick={() => update({ fit: { ...saved.fit, [id]: i } })}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function Card({
  id,
  className = '',
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  const { glow } = useLife();
  return (
    <article id={id} className={`card ${className}${glow === id ? ' glow' : ''}`}>
      {children}
    </article>
  );
}

export function Bar({ value }: { value: number }) {
  return (
    <span className="bar">
      <i style={{ width: `${Math.min(100, value * 2)}%` }} />
    </span>
  );
}

/** A modal layer. The native dialog keeps focus inside and closes on Escape or the back gesture. */
export function Layer({
  label,
  title,
  className,
  close,
  children,
}: {
  label: string;
  /** Stays at the top with a close button while a long sheet scrolls. */
  title?: string;
  className: string;
  close: () => void;
  children: ReactNode;
}) {
  const { w } = useLife();
  const node = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = node.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={node}
      className={`layer ${className}`}
      aria-label={label}
      onClick={(e) => e.target === e.currentTarget && close()}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
    >
      <div className="layer-body">
        {title && (
          <header className="top">
            <h2>{title}</h2>
            <button className="ic" aria-label={w.ui.close} onClick={close}>
              <Glyph name="close" />
            </button>
          </header>
        )}
        {children}
      </div>
    </dialog>
  );
}

const glyphs = {
  play: 'M6 3v18l14-9z',
  stop: 'M5 5h14v14H5z',
  close: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z',
  send: 'M12 4l-7 7 1.4 1.4L11 7.8V20h2V7.8l4.6 4.6L19 11z',
  phone:
    'M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z',
  hangup:
    'M12 9c-1.600 0-3.150.25-4.600.72v3.100c0 .390-.230.740-.560.900-.980.490-1.870 1.120-2.660 1.850-.180.180-.430.280-.700.280-.280 0-.530-.110-.710-.290L.290 13.080a1 1 0 0 1 0-1.410C3.340 8.780 7.460 7 12 7s8.660 1.780 11.710 4.670a1 1 0 0 1 0 1.410l-2.480 2.480c-.180.180-.430.290-.710.290-.270 0-.520-.110-.700-.280a11 11 0 0 0-2.670-1.850 1 1 0 0 1-.560-.900v-3.100A15 15 0 0 0 12 9z',
  mic: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z',
  muted:
    'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11zM3.400 2 2 3.400 20.600 22 22 20.600z',
};
export function Glyph({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={glyphs[name]} />
    </svg>
  );
}

/** Reads the given parts aloud, one after another, and points at each part as it is read. */
export function Listen({ lines }: { lines: { id: string; text: string }[] }) {
  const { w, show } = useLife();
  const speech = useRef<Speech | null>(null);
  const alive = useRef(true);
  const [state, set] = useState<'idle' | 'on' | 'none'>('idle');
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      speech.current?.stop();
    };
  }, []);
  async function toggle() {
    if (state === 'on') return speech.current?.stop();
    set('on');
    const started = await speak(
      lines.map((l) => l.text),
      w.lang,
      (i) => {
        if (!alive.current) return;
        if (i === null) set('idle');
        else show(lines[i]!.id);
      },
    );
    if (!alive.current) return started?.stop();
    speech.current = started;
    if (!started) set('none');
  }
  return (
    <div className="listen">
      <button className="play" onClick={() => void toggle()}>
        <Glyph name={state === 'on' ? 'stop' : 'play'} />
        {state === 'on' ? w.ui.stop : w.ui.listen}
      </button>
      {state === 'none' && (
        <p className="small soft" role="status">
          {w.ui.noVoice}
        </p>
      )}
    </div>
  );
}
