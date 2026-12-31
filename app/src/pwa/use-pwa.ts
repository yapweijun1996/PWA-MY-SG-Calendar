import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { mayUpdate, noteUpdate, retryUpdate, watchUse, type UseWatch } from './autoUpdate';
import { watchMobileRelease, type ReaderSurface } from './mobileRelease';

export type PwaStatus =
  'idle' | 'checking' | 'current' | 'available' | 'updating' | 'blocked' | 'failed' | 'unsupported';
export interface PwaState {
  status: PwaStatus;
  deferred: boolean;
  check: () => Promise<void>;
  update: () => Promise<void>;
  defer: () => void;
  build: string;
  readerSurface?: (next: ReaderSurface) => void;
  resumeUpdates?: () => void;
}
export interface PwaOptions {
  /** Test seam; production reloads the current document. */
  reload?: () => void;
}

function clearTimer(timer: { current: number | undefined }) {
  if (timer.current === undefined) return;
  window.clearTimeout(timer.current);
  timer.current = undefined;
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    let first = 0;
    let second = 0;
    let fallback = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (first) globalThis.cancelAnimationFrame?.(first);
      if (second) globalThis.cancelAnimationFrame?.(second);
      window.clearTimeout(fallback);
      resolve();
    };
    fallback = window.setTimeout(finish, 100);
    if (typeof requestAnimationFrame === 'function') {
      first = requestAnimationFrame(() => {
        second = requestAnimationFrame(finish);
      });
    }
  });
}

export function usePwa(flush: () => Promise<void>, options: PwaOptions = {}): PwaState {
  const mobile = import.meta.env.MODE === 'mobile-charts';
  const [status, setStatus] = useState<PwaStatus>('idle');
  const reloadPage = useRef(options.reload ?? (() => location.reload()));
  const [deferred, setDeferred] = useState(false);
  const [wake, rearm] = useState(0);
  const [surface, setSurface] = useState<ReaderSurface>('active');
  const guard = useRef({
    surface: 'active' as ReaderSurface,
    paused: false,
    automatic: false,
    changed: false,
  });
  const readerSurface = useCallback((next: ReaderSurface) => {
    guard.current.surface = next;
    setSurface(next);
  }, []);
  const pause = (paused: boolean) => {
    guard.current.paused = paused;
    setDeferred(paused);
  };
  const use = useRef<UseWatch | null>(null);
  function safe() {
    // Set in ordinary builds only.
    if (use.current) return !guard.current.paused && use.current.free();
    return (
      !guard.current.paused && guard.current.surface !== 'active' && document.visibilityState === 'visible'
    );
  }
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const flushRef = useRef(flush);
  const busy = useRef(false);
  const reload = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const attempt = useRef(0);
  const reply = useRef<MessagePort | null>(null);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);
  useEffect(() => {
    if (__PAIR_LIVE__ || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let live = true;
    let unwatch: (() => void) | undefined;
    const watching = new Set<ServiceWorker>();
    function available() {
      if (live && !busy.current) {
        setStatus('available');
        if (!mobile) pause(false);
      }
    }
    function watch() {
      const reg = registration.current;
      if (reg?.waiting) available();
      const worker = reg?.installing;
      if (!worker || watching.has(worker)) return;
      watching.add(worker);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && reg.active) available();
        if (worker.state === 'redundant' && live && !busy.current) setStatus('failed');
      });
    }
    function changed() {
      guard.current.changed = true;
      reply.current?.close();
      if (reload.current) {
        const pendingAttempt = attempt.current;
        void flushRef
          .current()
          .then(() => {
            if (attempt.current !== pendingAttempt || !reload.current) return;
            reload.current = false;
            busy.current = false;
            attempt.current += 1;
            clearTimer(timer);
            if (guard.current.automatic && !safe()) {
              available();
              return;
            }
            reloadPage.current();
          })
          .catch(() => {
            if (attempt.current !== pendingAttempt) return;
            reload.current = false;
            busy.current = false;
            attempt.current += 1;
            clearTimer(timer);
            setStatus('failed');
          });
      } else if (live && navigator.serviceWorker.controller) {
        // Another tab accepted the worker. This tab keeps control of its reload.
        available();
      }
    }
    const workerUrl = new URL('sw.js', new URL(import.meta.env.BASE_URL, location.href));
    // A broader host worker can control this tab before the calendar's first install.
    let firstClaim = navigator.serviceWorker.controller?.scriptURL !== workerUrl.href;
    const controllerChanged = () => {
      if (firstClaim) {
        firstClaim = false;
        return;
      }
      changed();
    };
    navigator.serviceWorker.addEventListener('controllerchange', controllerChanged);
    void navigator.serviceWorker
      .register(workerUrl, {
        updateViaCache: 'none',
      })
      .then((reg) => {
        if (!live) return;
        // A hard reload bypasses control of this tab, but an existing registration
        // still has an active worker. Its next claim is an upgrade.
        if (reg.active?.state === 'activated') firstClaim = false;
        registration.current = reg;
        if (mobile) {
          unwatch = watchMobileRelease(
            reg.scope,
            () => {
              if (!live || busy.current || guard.current.paused || document.visibilityState !== 'visible')
                return;
              if (reg.waiting || guard.current.changed) {
                available();
                rearm((n) => n + 1);
              } else if (!reg.installing && navigator.onLine !== false) {
                // An offline check must not put another notice over an open reading.
                void reg.update().then(watch, () => {});
              }
            },
            () => readerSurface('active'),
          );
        } else {
          use.current = watchUse(reg.scope, () => {
            if (!busy.current && !reg.installing && navigator.onLine !== false)
              void reg.update().catch(() => {});
          });
        }
        reg.addEventListener('updatefound', watch);
        watch();
      })
      .catch(() => {
        if (live) setStatus('failed');
      });
    return () => {
      live = false;
      unwatch?.();
      use.current?.stop();
      use.current = null;
      reply.current?.close();
      attempt.current += 1;
      reload.current = false;
      busy.current = false;
      navigator.serviceWorker.removeEventListener('controllerchange', controllerChanged);
      registration.current?.removeEventListener('updatefound', watch);
      clearTimer(timer);
    };
  }, [mobile, readerSurface]);
  async function check() {
    if (busy.current) return;
    const reg = registration.current;
    if (!reg) {
      setStatus('unsupported');
      return;
    }
    busy.current = true;
    setStatus('checking');
    if (!mobile) pause(false);
    try {
      await reg.update();
      setStatus(
        reg.waiting || (mobile && guard.current.changed)
          ? 'available'
          : reg.installing
            ? 'checking'
            : 'current',
      );
    } catch {
      // A version that is already downloaded can still be installed.
      setStatus(reg.waiting || (mobile && guard.current.changed) ? 'available' : 'failed');
    } finally {
      busy.current = false;
    }
  }
  async function update(automatic = false) {
    if (busy.current || (automatic && !safe())) return;
    guard.current.automatic = automatic;
    busy.current = true;
    const pendingAttempt = ++attempt.current;
    clearTimer(timer);
    reload.current = false;
    setStatus('updating');
    if (!mobile) pause(false);
    try {
      // Let the immediate progress surface paint, but stay bounded when rAF is paused or throttled.
      await waitForPaint();
      if (attempt.current !== pendingAttempt) return;
      await flushRef.current();
      if (attempt.current !== pendingAttempt) return;
      const worker = registration.current?.waiting;
      if (automatic && !safe()) {
        busy.current = false;
        setStatus('available');
        return;
      }
      if (!worker && mobile && !guard.current.changed) {
        busy.current = false;
        setStatus('failed');
        return;
      }
      if (!worker) {
        attempt.current += 1;
        reloadPage.current();
        return;
      }
      reload.current = true;
      const stop = (reason: 'blocked' | 'failed') => {
        if (attempt.current !== pendingAttempt) return;
        attempt.current += 1;
        reload.current = false;
        busy.current = false;
        clearTimer(timer);
        reply.current?.close();
        // Nobody asked for an automatic update, so its failure is not an alert.
        setStatus(automatic && !mobile ? 'available' : reason);
      };
      timer.current = window.setTimeout(() => stop('failed'), 15000);
      if (mobile) {
        const channel = new MessageChannel();
        reply.current = channel.port1;
        channel.port1.onmessage = ({ data }) => stop(data === 'blocked' ? 'blocked' : 'failed');
        worker.postMessage({ type: 'SKIP_WAITING' }, [channel.port2]);
      } else worker.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      if (attempt.current !== pendingAttempt) return;
      reply.current?.close();
      attempt.current += 1;
      reload.current = false;
      busy.current = false;
      clearTimer(timer);
      setStatus('failed');
    }
  }
  const adopt = useEffectEvent(() => {
    if (safe() && (registration.current?.waiting || guard.current.changed)) void update(true);
  });
  // The ordinary calendar: other pages keep their files until all of them are free.
  const adoptWhenFree = useEffectEvent(() => {
    if (busy.current || !safe() || !mayUpdate()) return;
    const run = async () => {
      noteUpdate();
      await update(true);
    };
    if (guard.current.changed) void run();
    else if (registration.current?.waiting) void use.current?.whenAllFree(run).catch(() => {});
  });
  useEffect(() => {
    if (mobile || status !== 'available' || deferred) return;
    adoptWhenFree();
    const retry = window.setInterval(() => adoptWhenFree(), retryUpdate);
    return () => window.clearInterval(retry);
  }, [mobile, status, deferred]);
  useEffect(() => {
    if (!mobile || surface === 'active' || deferred) return;
    // A calendar interaction after End takes precedence over a queued reload.
    // On the home screen let a reader start a session or pause this update.
    let idle: number | undefined;
    function schedule() {
      window.clearTimeout(idle);
      if (status === 'available' || status === 'blocked') {
        idle = window.setTimeout(
          () => adopt(),
          status === 'blocked' ? 30000 : surface === 'ended' ? 750 : 2500,
        );
      }
    }
    function interact() {
      if (surface === 'ended') readerSurface('active');
      else schedule();
    }
    schedule();
    document.addEventListener('pointerdown', interact, true);
    document.addEventListener('keydown', interact, true);
    return () => {
      window.clearTimeout(idle);
      document.removeEventListener('pointerdown', interact, true);
      document.removeEventListener('keydown', interact, true);
    };
  }, [mobile, surface, status, deferred, readerSurface, wake]);
  return {
    status,
    deferred,
    check,
    update: () => update(),
    defer: () => pause(true),
    build: __APP_BUILD__,
    ...(mobile ? { readerSurface, resumeUpdates: () => pause(false) } : {}),
  };
}
