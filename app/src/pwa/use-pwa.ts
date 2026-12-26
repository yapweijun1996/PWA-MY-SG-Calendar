import { useEffect, useRef, useState } from 'react';

export type PwaStatus = 'idle' | 'checking' | 'current' | 'available' | 'updating' | 'failed' | 'unsupported';
export interface PwaState {
  status: PwaStatus;
  deferred: boolean;
  check: () => Promise<void>;
  update: () => Promise<void>;
  defer: () => void;
  build: string;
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
  const [status, setStatus] = useState<PwaStatus>('idle');
  const reloadPage = useRef(options.reload ?? (() => location.reload()));
  const [deferred, setDeferred] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const flushRef = useRef(flush);
  const busy = useRef(false);
  const reload = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const attempt = useRef(0);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let live = true;
    const watching = new Set<ServiceWorker>();
    function available() {
      if (live && !busy.current) {
        setStatus('available');
        setDeferred(false);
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
        if (worker.state === 'redundant' && live) setStatus('failed');
      });
    }
    function changed() {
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
        reg.addEventListener('updatefound', watch);
        watch();
      })
      .catch(() => {
        if (live) setStatus('failed');
      });
    return () => {
      live = false;
      attempt.current += 1;
      reload.current = false;
      busy.current = false;
      navigator.serviceWorker.removeEventListener('controllerchange', controllerChanged);
      registration.current?.removeEventListener('updatefound', watch);
      clearTimer(timer);
    };
  }, []);
  async function check() {
    if (busy.current) return;
    const reg = registration.current;
    if (!reg) {
      setStatus('unsupported');
      return;
    }
    busy.current = true;
    setStatus('checking');
    setDeferred(false);
    try {
      await reg.update();
      setStatus(reg.waiting ? 'available' : reg.installing ? 'checking' : 'current');
    } catch {
      // A version that is already downloaded can still be installed.
      setStatus(reg.waiting ? 'available' : 'failed');
    } finally {
      busy.current = false;
    }
  }
  async function update() {
    if (busy.current) return;
    busy.current = true;
    const pendingAttempt = ++attempt.current;
    clearTimer(timer);
    reload.current = false;
    setStatus('updating');
    setDeferred(false);
    try {
      // Let the immediate progress surface paint, but stay bounded when rAF is paused or throttled.
      await waitForPaint();
      if (attempt.current !== pendingAttempt) return;
      await flushRef.current();
      if (attempt.current !== pendingAttempt) return;
      const worker = registration.current?.waiting;
      if (!worker) {
        attempt.current += 1;
        reloadPage.current();
        return;
      }
      reload.current = true;
      timer.current = window.setTimeout(() => {
        if (attempt.current !== pendingAttempt) return;
        attempt.current += 1;
        reload.current = false;
        busy.current = false;
        timer.current = undefined;
        setStatus('failed');
      }, 15000);
      worker.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      if (attempt.current !== pendingAttempt) return;
      attempt.current += 1;
      reload.current = false;
      busy.current = false;
      clearTimer(timer);
      setStatus('failed');
    }
  }
  return { status, deferred, check, update, defer: () => setDeferred(true), build: __APP_BUILD__ };
}
