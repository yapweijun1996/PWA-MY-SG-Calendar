import { createContext, use, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Words } from './compose';
import type { Chart } from './facts';
import { speak, type Speech } from './speech';
import type { Saved } from './store';

export type Life = {
  w: Words;
  chart: Chart;
  now: Date;
  saved: Saved;
  update: (patch: Partial<Saved>) => void;
  /** The part to point at after a jump. */
  glow: string;
  show: (id: string) => void;
};
export const LifeContext = createContext<Life | null>(null);
export const useLife = () => use(LifeContext)!;

export function Reason({ children }: { children: ReactNode }) {
  const { w } = useLife();
  const [open, set] = useState(false);
  return (
    <>
      <button className="text" aria-expanded={open} onClick={() => set(!open)}>
        {open ? w.ui.whyHide : w.ui.why}
      </button>
      {open && <p className="why">{children}</p>}
    </>
  );
}

/** "Does it fit?" Two answers inside a reading, three for a past year. */
export function Fit({ id, full = false }: { id: string; full?: boolean }) {
  const { w, saved, update } = useLife();
  return (
    <div className={full ? 'fit' : 'mini'} role="group" aria-label={w.ui.fitAsk}>
      {w.ui.fits.slice(0, full ? 3 : 2).map((name, i) => (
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
  className,
  close,
  children,
}: {
  label: string;
  className: string;
  close: () => void;
  children: ReactNode;
}) {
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
      <div className="layer-body">{children}</div>
    </dialog>
  );
}

export function Glyph({ name }: { name: 'play' | 'stop' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={name === 'play' ? 'M6 3v18l14-9z' : 'M5 5h14v14H5z'} />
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
