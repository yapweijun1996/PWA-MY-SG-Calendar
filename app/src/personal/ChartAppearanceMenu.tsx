import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../Icons';
import type { ChartAppearance } from '../chart-language';
import type { Locale } from '../data/repository';
import { tr } from './common';
import './chartAppearanceMenu.css';

type Props = {
  locale: Locale;
  appearance: ChartAppearance;
  setAppearance: (value: ChartAppearance | null) => void;
};

function labels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('外观', 'Appearance', 'Paparan', 'தோற்றம்'),
    close: t('关闭外观设置', 'Close appearance settings', 'Tutup tetapan paparan', 'தோற்ற அமைப்புகளை மூடு'),
    palette: t('配色', 'Palette', 'Palet warna', 'நிறத் தொகுப்பு'),
    amber: t('琥珀', 'Amber', 'Ambar', 'அம்பர்'),
    iris: t('藤紫', 'Iris', 'Ungu iris', 'ஊதா'),
    rose: t('玫瑰', 'Rose', 'Merah jambu', 'ரோஜா'),
    theme: t('明暗', 'Theme', 'Tema', 'நிற முறை'),
    light: t('浅色', 'Light', 'Cerah', 'வெளிர்'),
    dark: t('深色', 'Dark', 'Gelap', 'இருள்'),
    density: t('间距', 'Spacing', 'Jarak', 'இடைவெளி'),
    roomy: t('舒展', 'Roomy', 'Lapang', 'விரிவு'),
    tight: t('紧凑', 'Compact', 'Padat', 'நெருக்கம்'),
    reset: t(
      '恢复默认外观',
      'Restore default appearance',
      'Pulihkan paparan asal',
      'இயல்புத் தோற்றத்துக்கு மீட்டமை',
    ),
  };
}

export function ChartAppearanceMenu({ locale, appearance, setAppearance }: Props) {
  const l = labels(locale);
  const theme = appearance.dark ? 'dark' : 'light';
  const id = useId();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    const anchor = trigger.current;
    const menu = panel.current;
    const tip = arrow.current;
    if (!open || !anchor || !menu || !tip) return;
    const dialog = anchor.closest('dialog');
    const viewport = window.visualViewport;
    const position = () => {
      const rect = anchor.getBoundingClientRect();
      const margin = 8;
      const leftEdge = (viewport?.offsetLeft ?? 0) + margin;
      const topEdge = (viewport?.offsetTop ?? 0) + margin;
      const width = Math.max(0, (viewport?.width ?? window.innerWidth) - 2 * margin);
      const height = Math.max(0, (viewport?.height ?? window.innerHeight) - 2 * margin);
      const center = rect.left + rect.width / 2;
      // The header can scroll away on short landscape screens. Leave the menu
      // scrollable even when the keyboard reduces the visual viewport.
      const top = Math.max(topEdge, Math.min(rect.bottom + 9, topEdge + Math.max(0, height - 120)));
      menu.style.maxWidth = width + 'px';
      const panelWidth = menu.getBoundingClientRect().width;
      const left = Math.max(leftEdge, Math.min(center - panelWidth / 2, leftEdge + width - panelWidth));
      menu.style.left = left + 'px';
      menu.style.top = top + 'px';
      menu.style.maxHeight = topEdge + height - top + 'px';
      tip.style.left = Math.max(18, Math.min(center - left, panelWidth - 18)) + 'px';
      tip.hidden = top <= rect.bottom || rect.bottom < topEdge;
    };
    const outside = (event: Event) => {
      const target = event.target;
      // WebKit focuses the enclosing dialog before dispatching a tap's click.
      // The actual pointer target still dismisses the menu on an outside tap.
      if (event.type === 'focusin' && target === dialog) return;
      if (target instanceof Node && !anchor.contains(target) && !menu.contains(target)) setOpen(false);
    };
    function dismiss(event: Event) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    function cancel(event: Event) {
      if (event.target === dialog) dismiss(event);
    }
    function keyboard(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.isComposing) dismiss(event);
    }
    position();
    menu.querySelector<HTMLButtonElement>('[data-appearance-close]')?.focus({ preventScroll: true });
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('click', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', keyboard, true);
    dialog?.addEventListener('cancel', cancel, true);
    dialog?.addEventListener('scroll', position);
    window.addEventListener('resize', position);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('click', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', keyboard, true);
      dialog?.removeEventListener('cancel', cancel, true);
      dialog?.removeEventListener('scroll', position);
      window.removeEventListener('resize', position);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="pc-palette"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={l.title}
        title={l.title}
        onClick={() => setOpen(!open)}
      >
        <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2a10 10 0 0 0 0 20c1.9 0 2.9-1.8 1.7-3.4-1.4-1.9-.5-3.3 1.6-3.3h1.8c3.1 0 5-2 5-4.8C22.1 5.8 17.5 2 12 2Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <g fill="currentColor">
            <circle cx="6.9" cy="11.6" r="1.55" />
            <circle cx="9.8" cy="7.3" r="1.55" />
            <circle cx="14.7" cy="6.7" r="1.55" />
            <circle cx="17.8" cy="10.6" r="1.55" />
          </g>
        </svg>
      </button>
      {open && (
        <div
          className="pc-appearance"
          ref={panel}
          id={id}
          lang={locale}
          role="dialog"
          aria-labelledby={id + '-title'}
        >
          <span className="pc-appearance-tip" ref={arrow} aria-hidden="true" />
          <div className="pc-appearance-body">
            <div className="pc-appearance-title">
              <h2 id={id + '-title'}>{l.title}</h2>
              <button
                type="button"
                aria-label={l.close}
                data-appearance-close
                onClick={close}
                onKeyDown={(event) => {
                  if (event.shiftKey && event.key === 'Tab') {
                    event.preventDefault();
                    close();
                  }
                }}
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="pc-appearance-colors" role="group" aria-label={l.palette}>
              {(['amber', 'iris', 'rose'] as const).map((palette) => (
                <button
                  key={palette}
                  type="button"
                  data-appearance-palette={palette}
                  aria-pressed={palette === appearance.palette}
                  onClick={() => setAppearance({ ...appearance, palette })}
                >
                  <span>{l[palette]}</span>
                  <span className="pc-swatch" data-palette={palette} data-theme={theme} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <Icon name="check" />
                </button>
              ))}
            </div>
            <div className="pc-appearance-setting">
              <span id={id + '-theme'}>{l.theme}</span>
              <div className="pc-switch" role="group" aria-labelledby={id + '-theme'}>
                {(['light', 'dark'] as const).map((value) => (
                  <button
                    type="button"
                    key={value}
                    data-appearance-theme={value}
                    aria-pressed={theme === value}
                    onClick={() => setAppearance({ ...appearance, dark: value === 'dark' })}
                  >
                    {l[value]}
                  </button>
                ))}
              </div>
            </div>
            <div className="pc-appearance-setting">
              <span id={id + '-density'}>{l.density}</span>
              <div className="pc-switch" role="group" aria-labelledby={id + '-density'}>
                {(['roomy', 'tight'] as const).map((density) => (
                  <button
                    type="button"
                    key={density}
                    data-appearance-density={density}
                    aria-pressed={appearance.density === density}
                    onClick={() => setAppearance({ ...appearance, density })}
                  >
                    {l[density]}
                  </button>
                ))}
              </div>
            </div>
            <div className="pc-appearance-default">
              <button type="button" data-appearance-reset onClick={() => setAppearance(null)}>
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 4v6h6M3.6 9a9 9 0 1 1 .8 8" />
                </svg>
                {l.reset}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
