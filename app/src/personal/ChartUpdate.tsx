import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Locale } from '../data/repository';
import { catalogs } from '../messages/catalogs';
import type { PwaState } from '../pwa/use-pwa';
import { tr } from './common';
import './chartUpdate.css';

interface Props {
  locale: Locale;
  pwa: PwaState;
  home: boolean;
  active: boolean;
  usedLibrary: boolean;
  library: RefObject<HTMLDivElement | null>;
}

export function ChartUpdate({ locale, pwa, home, active, usedLibrary, library }: Props) {
  const { status, deferred, readerSurface } = pwa;
  const t = catalogs[locale];
  const text = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const [view, setView] = useState<'auto' | 'open' | 'confirm' | 'busy'>('auto');
  const notice = useRef<HTMLDivElement>(null);
  const focus = useRef(false);
  // A resumable session stays protected even when its home screen is visible.
  const idle = home && !active && !usedLibrary && view === 'auto';
  useLayoutEffect(() => {
    readerSurface?.(idle ? 'home' : 'active');
  }, [idle, readerSurface]);
  useLayoutEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    notice.current?.focus({ preventScroll: true });
  }, [view, deferred, status]);
  if (!home || active) return null;
  const progress = status === 'checking' || status === 'updating';
  const canApply = status === 'available' || status === 'blocked';
  const confirm = canApply && view === 'confirm';
  const apply = () => {
    if (!canApply) return;
    focus.current = true;
    if (library.current?.querySelector('[aria-busy="true"]')) {
      setView('busy');
      return;
    }
    if (usedLibrary && !confirm) {
      setView('confirm');
      return;
    }
    setView('open');
    void pwa.update();
  };
  const automatic = text(
    '空闲时自动更新',
    'Update when idle',
    'Kemas kini ketika melahu',
    'பயன்பாட்டில் இல்லாதபோது புதுப்பிக்கவும்',
  );
  const manual = text('应用更新', 'App updates', 'Kemas kini aplikasi', 'செயலிப் புதுப்பிப்புகள்');
  const messages = {
    idle: manual,
    available: t.newVersion,
    blocked: t.updateBlocked,
    failed: text(
      '更新未完成，可以继续使用当前版本。',
      'The update failed. You can keep using this version.',
      'Kemas kini gagal. Anda masih boleh menggunakan versi ini.',
      'புதுப்பிக்க முடியவில்லை. இந்தப் பதிப்பைத் தொடர்ந்து பயன்படுத்தலாம்.',
    ),
    checking: t.updateChecking,
    current: t.noUpdate,
    unsupported: t.notSupported,
    updating: t.updating,
  };
  const compact = view === 'auto' && !progress;
  return (
    <div className="pc-width pc-update" ref={notice} tabIndex={-1} data-status={status}>
      {compact ? (
        <button
          type="button"
          className="pc-text"
          data-chart-update="open"
          onClick={() => {
            focus.current = true;
            setView('open');
          }}
        >
          {deferred || usedLibrary || status === 'failed' || status === 'unsupported' ? manual : automatic}
        </button>
      ) : (
        <div className="pc-update-body">
          <div role="status">
            <strong>{messages[status]}</strong>
            {canApply && view === 'busy' && (
              <p>
                {text(
                  '资料库正在处理，请等完成后再试。',
                  'Wait for the library to finish, then try again.',
                  'Tunggu sehingga urusan pustaka selesai, kemudian cuba lagi.',
                  'சேமிப்பக வேலை முடிந்ததும் மீண்டும் முயலுங்கள்.',
                )}
              </p>
            )}
            {confirm && (
              <p>
                {text(
                  '更新会重新载入页面，关闭资料库，清除未保存的输入。确定已保存并要继续吗？',
                  'Reloading closes the library and clears unsaved input. Have you saved everything you need?',
                  'Memuat semula akan menutup pustaka dan memadam input yang belum disimpan. Sudah simpan semua yang diperlukan?',
                  'மீண்டும் ஏற்றினால் சேமிப்பகம் மூடப்பட்டு சேமிக்காத உள்ளீடுகள் அழியும். தேவையானதைச் சேமித்துவிட்டீர்களா?',
                )}
              </p>
            )}
          </div>
          {canApply && (
            <button
              key={confirm ? 'confirm' : 'apply'}
              type="button"
              data-chart-update={confirm ? 'confirm' : 'apply'}
              onClick={apply}
            >
              {confirm
                ? text('确认更新', 'Confirm update', 'Sahkan kemas kini', 'புதுப்பிப்பை உறுதிசெய்')
                : status === 'blocked'
                  ? t.retryUpdate
                  : t.update}
            </button>
          )}
          {!progress && !canApply && (
            <button
              type="button"
              data-chart-update="check"
              onClick={() => {
                focus.current = true;
                void pwa.check();
              }}
            >
              {t.checkUpdate}
            </button>
          )}
          {!progress && (
            <>
              {!usedLibrary && (
                <button
                  type="button"
                  className="pc-text"
                  data-chart-update="resume"
                  onClick={() => {
                    focus.current = true;
                    setView('auto');
                    pwa.resumeUpdates?.();
                  }}
                >
                  {automatic}
                </button>
              )}
              <button
                type="button"
                className="pc-text"
                data-chart-update="later"
                onClick={() => {
                  focus.current = true;
                  setView('auto');
                  if (!usedLibrary) pwa.defer();
                }}
              >
                {usedLibrary
                  ? t.close
                  : text(
                      '本次暂缓更新',
                      'Pause for this visit',
                      'Tangguh untuk sesi ini',
                      'இந்த அமர்வில் ஒத்திவை',
                    )}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
