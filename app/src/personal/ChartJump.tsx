import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { tr } from './common';
import './chartJump.css';

// The dialog owns scrolling. A tall palace list must return to its selected
// button, even when the top of the map is several screens away.
export function revealChartTarget(target: HTMLElement | null) {
  if (!target?.isConnected) return;
  target.focus({ preventScroll: true });
  const group = target.closest<HTMLElement>('.zw-grid,.bz-chart,.zw-navigation,.pair-day,.bz-reading');
  const room = (target.closest('dialog')?.clientHeight ?? window.innerHeight) - 190;
  const entire = group && (group.offsetHeight <= room || target.matches('.pair-day h2'));
  (entire ? group : target).scrollIntoView?.({
    block: entire || !target.closest('.zw-map') ? 'start' : 'center',
  });
}

function jump(button: HTMLButtonElement, selector: string) {
  const target = button.closest('#pc-view')?.querySelector<HTMLElement>(selector);
  if (!target) return;
  const panel = target.getAttribute('data-open');
  if (target.getAttribute('aria-expanded') === 'false') {
    target.click();
    if (panel) return; // PairPanels positions the freshly mounted content.
  }
  requestAnimationFrame(() => {
    const destination = panel
      ? button
          .closest('#pc-view')
          ?.querySelector<HTMLElement>('.pair-layer-' + panel + ' .pair-section-title')
      : null;
    revealChartTarget(destination ?? target);
  });
}

// A jump is a location within one document. Recompute it after scrolling,
// expanding sections and rotating the device, including manual navigation.
function useLocation(pair: boolean) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState('');
  useEffect(() => {
    const bar = nav.current;
    const dialog = bar?.closest('dialog');
    const view = bar?.closest('#pc-view');
    if (!bar || !dialog || !view) return;
    const sections = pair
      ? ([
          ['report', '.pair-layer-report:not([hidden])'],
          ['timing', '.pair-layer-timing:not([hidden])'],
          ['topics', '.pair-tools'],
          ['summary', '.pair-result'],
        ] as const)
      : ([
          ['report', '.pc-report:has(.pc-report-toggle[aria-expanded=true])'],
          ['date', '.pc-timeline:has(.tl-toggle[aria-expanded=true])'],
          ['details', '#pc-view > .bz-reading,.zw-detail'],
          ['chart', '.pc-layout'],
        ] as const);
    let frame = 0;
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const edge = bar!.getBoundingClientRect().top;
        if (edge <= 0) return;
        const y = Math.min(edge / 2, 170);
        const area = sections.find(([, selector]) => {
          const rect = view!.querySelector(selector)?.getBoundingClientRect();
          return rect && rect.top <= y && rect.bottom > y;
        });
        const next = !pair && !area ? view!.querySelector('.bz-reading,.pc-layout') : null;
        const initial =
          next && next.getBoundingClientRect().top < edge * 0.8
            ? next.matches('.bz-reading')
              ? 'details'
              : 'chart'
            : '';
        setActive(area?.[0] ?? initial);
      });
    }
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    size?.observe(view);
    size?.observe(bar);
    dialog.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      size?.disconnect();
      dialog.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pair]);
  return { nav, active };
}

export function ChartJump({ locale, pair = false }: { locale: Locale; pair?: boolean }) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { nav, active } = useLocation(pair);
  const destinations = pair
    ? ([
        ['summary', 'heart', t('合盘', 'Compare', 'Banding', 'ஒப்பீடு'), '.pair-day h2'],
        ['topics', 'layers', t('主题', 'Topics', 'Topik', 'தலைப்பு'), '.pair-tools'],
        ['timing', 'calendar', t('择日', 'Dates', 'Tarikh', 'தேதி'), '[data-open=timing]'],
      ] as const)
    : ([
        [
          'chart',
          'method',
          t('命盘', 'Chart', 'Carta', 'கட்டம்'),
          '.bz-chart [aria-controls][aria-pressed=true],.zw-map button[aria-pressed=true]',
        ],
        [
          'details',
          'layers',
          t('解读', 'Details', 'Butiran', 'விவரம்'),
          '#pc-view > .bz-reading [tabindex],.zw-navigation [tabindex]',
        ],
        ['date', 'calendar', t('日历', 'Calendar', 'Kalendar', 'நாள்'), '.tl-toggle'],
      ] as const);
  const report = [
    'report',
    'document',
    t('报告', 'Report', 'Laporan', 'அறிக்கை'),
    pair ? '[data-open=report]' : '.pc-report-toggle',
  ] as const;
  return (
    <nav
      ref={nav}
      className="pc-jump"
      aria-label={t('跳到解读内容', 'Reading shortcuts', 'Pautan bacaan', 'வாசிப்பு இணைப்புகள்')}
    >
      {[...destinations, report].map(([key, icon, title, selector]) => (
        <button
          key={key}
          type="button"
          aria-current={key === active ? 'location' : undefined}
          data-jump={key}
          onClick={(e) => jump(e.currentTarget, selector)}
        >
          <Icon name={icon} />
          <span>{title}</span>
        </button>
      ))}
    </nav>
  );
}
