import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { tr, useCompact } from './common';
import { Icon } from '../Icons';

export function OfflineInstall({ locale }: { locale: Locale }) {
  const [ready, setReady] = useState<boolean | 'changed' | null>(null);
  const [repairs, retry] = useState(0);
  const status = useRef<HTMLSpanElement>(null);
  const [expanded, show] = useState(false);
  const standalone = useCompact('(display-mode: standalone)');
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  useEffect(() => {
    const sw = navigator.serviceWorker;
    let port: MessagePort | undefined;
    let repairing: ServiceWorker | null = null;
    let timer: number | undefined;
    function close() {
      repairing = null;
      port?.close();
      port = undefined;
      window.clearTimeout(timer);
    }
    function check(repair = false) {
      close();
      const worker = sw?.controller;
      timer = window.setTimeout(() => {
        close();
        setReady(false);
      }, 18000);
      if (!worker) return;
      if (repair) repairing = worker;
      const channel = new MessageChannel();
      port = channel.port1;
      port.onmessage = ({ data }) => {
        if (port !== channel.port1 || sw.controller !== worker) return;
        close();
        setReady(data === 'changed' ? 'changed' : data === true);
      };
      try {
        worker.postMessage({ type: 'CHECK_CHARTS', build: __APP_BUILD__, repair }, [channel.port2]);
      } catch {
        close();
        setReady(false);
      }
    }
    const refresh = () => {
      if (repairing && repairing === sw?.controller) return;
      setReady(null);
      check();
    };
    const resume = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    check(repairs > 0);
    sw?.addEventListener('controllerchange', refresh);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('offline', refresh);
    document.addEventListener('visibilitychange', resume);
    return () => {
      close();
      sw?.removeEventListener('controllerchange', refresh);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('offline', refresh);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [repairs]);
  return (
    <div className="pc-install">
      <div>
        <span role="status" ref={status} tabIndex={-1} data-ready={ready === 'changed' ? false : ready}>
          {ready === null
            ? t(
                '正在准备离线排盘',
                'Preparing offline charts',
                'Menyediakan carta luar talian',
                'இணையமில்லா பயன்பாட்டுக்குத் தயாராகிறது',
              )
            : ready === 'changed'
              ? t(
                  '新版本已启用。请先保存资料，再重新打开。',
                  'The app was updated. Save your work before reopening.',
                  'Aplikasi dikemas kini. Simpan maklumat sebelum membuka semula.',
                  'செயலி புதுப்பிக்கப்பட்டது. மீண்டும் திறப்பதற்கு முன் தகவல்களைச் சேமிக்கவும்.',
                )
              : ready
                ? t('✓ 可离线排盘', '✓ Available offline', '✓ Sedia di luar talian', '✓ இணையமின்றி இயங்கும்')
                : t(
                    '离线资源未就绪',
                    'Offline files unavailable',
                    'Fail luar talian belum sedia',
                    'ஆஃப்லைன் கோப்புகள் தயாராகவில்லை',
                  )}
        </span>
        {ready === false &&
          (navigator.serviceWorker?.controller ? (
            <button
              type="button"
              className="pc-text pc-repair"
              onClick={() => {
                status.current?.focus({ preventScroll: true });
                setReady(null);
                retry((n) => n + 1);
              }}
            >
              {t(
                '联网修复离线文件',
                'Repair offline files online',
                'Baiki fail dengan Internet',
                'இணையத்தில் கோப்புகளைச் சரிசெய்',
              )}
            </button>
          ) : (
            <p>
              {t(
                '请先保存资料，联网后再打开。',
                'Save your work, then reopen while online.',
                'Simpan dahulu, kemudian buka semula dengan Internet.',
                'முதலில் சேமிக்கவும். இணையம் கிடைக்கும்போது மீண்டும் திறக்கவும்.',
              )}
            </p>
          ))}
        {!standalone && (
          <button
            className="pc-text"
            type="button"
            aria-expanded={expanded}
            aria-controls="pc-install-help"
            onClick={() => show(!expanded)}
          >
            {t('安装到手机', 'Install app', 'Pasang aplikasi', 'நிறுவு')}
            <Icon name={expanded ? 'left' : 'right'} />
          </button>
        )}
      </div>
      {!standalone && (
        <div id="pc-install-help" hidden={!expanded}>
          <p>
            iPhone · Safari →{' '}
            {t(
              '分享 → 添加到主屏幕 → 作为网页 App 打开',
              'Share → Add to Home Screen → Open as Web App',
              'Kongsi → Tambah ke Skrin Utama → Buka sebagai App Web',
              'பகிர் → முகப்புத் திரையில் சேர் → இணையச் செயலியாகத் திற',
            )}
          </p>
          <p>
            Android · Chrome →{' '}
            {t(
              '菜单 → 安装应用或添加到主屏幕。若同时看到“安装”和“创建快捷方式”，请选择“安装”。',
              'Menu → Install app or Add to Home screen. If offered both, choose Install over Create shortcut.',
              'Menu → Pasang apl atau Tambah ke skrin utama. Jika ada dua pilihan, pilih Pasang.',
              'மெனு → நிறுவு அல்லது முகப்புத் திரையில் சேர். இரு தேர்வுகள் இருந்தால் நிறுவு என்பதைத் தேர்ந்தெடுக்கவும்.',
            )}
          </p>
          <p>
            {t(
              '先从主屏幕联网打开一次，等离线就绪后再断网。清除浏览器数据后，需要重新联网下载。',
              'Open once from the Home Screen while online. Wait for offline readiness. Clearing site data requires a fresh download.',
              'Buka sekali dari skrin utama dengan Internet hingga sedia di luar talian. Muat turun semula jika data laman dipadam.',
              'முகப்பிலிருந்து முதலில் இணையத்துடன் திறந்து தயாராகும் வரை காத்திருங்கள். தளத் தரவை அழித்தால் மீண்டும் பதிவிறக்க வேண்டும்.',
            )}
          </p>
        </div>
      )}
    </div>
  );
}
