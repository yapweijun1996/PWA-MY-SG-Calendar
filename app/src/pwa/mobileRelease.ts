export type ReaderSurface = 'active' | 'home' | 'ended';

// Only a wake-up hint crosses windows. The waiting worker always checks the
// actual client list twice before activation, even after a pagehide hint.
export function watchMobileRelease(scope: string, wake: () => void, leave: () => void) {
  let channel: BroadcastChannel | undefined;
  let wakeTimer: number | undefined;
  function schedule() {
    if (document.visibilityState !== 'visible') return;
    clearTimeout(wakeTimer);
    wakeTimer = window.setTimeout(wake, 350);
  }
  function hide() {
    leave();
    clearTimeout(wakeTimer);
    channel?.postMessage('closing');
  }
  try {
    channel = new BroadcastChannel('calendar-mobile:' + scope);
    channel.onmessage = ({ data }) => {
      if (data === 'closing') schedule();
    };
  } catch {
    // Window focus and visibility changes also work without BroadcastChannel.
  }
  window.addEventListener('pagehide', hide);
  window.addEventListener('online', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('focus', schedule);
  document.addEventListener('visibilitychange', schedule);
  return () => {
    clearTimeout(wakeTimer);
    channel?.close();
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('online', schedule);
    window.removeEventListener('pageshow', schedule);
    window.removeEventListener('focus', schedule);
    document.removeEventListener('visibilitychange', schedule);
  };
}
