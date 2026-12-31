// Decides when a new version may install without a click. Ordinary builds only:
// the mobile charts have their own surfaces and worker checks.
const RETRY = 5_000;
/** How long a visible page must be left alone after it was used. */
const IDLE = 60_000;
/** A release that fails to take over must not reload the page in a loop. */
const GAP = 600_000;
const CHECK = 600_000;
const KEY = 'my-sg-calendar-auto-update';

export interface UseWatch {
  /** Nobody is using this page. */
  free: () => boolean;
  /** Run once every open calendar page is free. Does nothing when one is not. */
  whenAllFree: (run: () => Promise<void>) => Promise<void>;
  stop: () => void;
}

export function mayUpdate() {
  try {
    return Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) > GAP;
  } catch {
    return false;
  }
}
export function noteUpdate() {
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // mayUpdate() is false without session storage.
  }
}

export function watchUse(scope: string, check: () => void): UseWatch {
  const name = 'my-sg-calendar-in-use:' + scope;
  const locks = (navigator as { locks?: LockManager }).locks;
  let used = 0;
  let checked = Date.now();
  let timer: number | undefined;
  let release: (() => void) | undefined;

  function free() {
    // Every panel, form, reading, chat and call lives in an open dialog.
    if (document.querySelector('dialog[open], [role="dialog"]')) return false;
    if (document.activeElement?.matches('input:not([type="checkbox"], [type="radio"]), select, textarea'))
      return false;
    return !used || document.visibilityState === 'hidden' || Date.now() - used >= IDLE;
  }
  // Activation removes the old files under every page, and a page in use may still
  // need them. Others see this lock even while this page is suspended.
  function sync() {
    window.clearTimeout(timer);
    if (!locks) return;
    if (free()) {
      release?.();
      release = undefined;
      return;
    }
    timer = window.setTimeout(sync, RETRY);
    if (release) return;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    locks
      .request(name, { mode: 'shared' }, () => held)
      .catch(() => {
        release = undefined;
      });
  }
  function interact() {
    used = Date.now();
    if (!release) sync();
  }
  function visible() {
    sync();
    if (document.visibilityState === 'hidden' || Date.now() - checked < CHECK) return;
    checked = Date.now();
    check();
  }
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
  for (const type of events) document.addEventListener(type, interact, { capture: true, passive: true });
  document.addEventListener('visibilitychange', visible);
  return {
    free,
    async whenAllFree(run) {
      sync();
      // Without Web Locks other pages cannot be asked, so only a click or a closed app updates.
      await locks?.request(name, { ifAvailable: true }, async (lock) => {
        if (lock && free()) await run();
      });
    },
    stop() {
      window.clearTimeout(timer);
      release?.();
      for (const type of events) document.removeEventListener(type, interact, { capture: true });
      document.removeEventListener('visibilitychange', visible);
    },
  };
}
export const retryUpdate = RETRY;
