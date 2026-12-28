// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ChartAppearance } from '../chart-language';
import type { Locale } from '../data/repository';
import { ChartAppearanceMenu } from './ChartAppearanceMenu';

const defaults: ChartAppearance = { palette: 'amber', dark: false, density: 'roomy' };
let root: Root;
let host: HTMLElement;
const change = vi.fn();
const cancel = vi.fn();
function Harness({ locale }: { locale: Locale }) {
  const [appearance, set] = useState(defaults);
  return (
    <dialog className="pc" open onCancel={cancel}>
      <div className="pc-tools">
        <ChartAppearanceMenu
          locale={locale}
          appearance={appearance}
          setAppearance={(value) => {
            change(value);
            set(value ?? defaults);
          }}
        />
        <button type="button" className="pc-end">
          End
        </button>
      </div>
    </dialog>
  );
}
const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
const click = (selector: string) => act(() => find(selector).click());
function show(locale: Locale = 'zh-Hans') {
  act(() => root.render(<Harness locale={locale} />));
  expect(find('.pc-palette').getAttribute('aria-expanded')).toBe('false');
  click('.pc-palette');
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test.each(['en', 'zh-Hans', 'ms', 'ta'] as const)(
  'controlled options, swatches and reset in %s',
  (locale) => {
    show(locale);
    const button = find('.pc-palette');
    const menu = find('.pc-appearance');
    expect(button.classList.contains('pc-text')).toBe(false);
    expect(button.getAttribute('aria-controls')).toBe(menu.id);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('role')).toBe('dialog');
    expect(menu.querySelector('h2')!.textContent).toBe(button.getAttribute('aria-label'));
    expect(menu.lang).toBe(locale);
    expect(menu.querySelectorAll('[aria-pressed=true]')).toHaveLength(3);
    expect(menu.querySelectorAll('.pc-switch')).toHaveLength(2);
    expect(document.activeElement).toBe(find('[data-appearance-close]'));
    expect(change).not.toHaveBeenCalled();
    for (const palette of ['amber', 'iris', 'rose']) {
      expect(
        menu.querySelector('.pc-swatch[data-palette="' + palette + '"][data-theme=light]'),
      ).not.toBeNull();
      click('[data-appearance-palette=' + palette + ']');
      expect(change).toHaveBeenLastCalledWith({ ...defaults, palette });
      expect(
        menu
          .querySelector('[data-appearance-palette][aria-pressed=true]')!
          .getAttribute('data-appearance-palette'),
      ).toBe(palette);
    }
    click('[data-appearance-theme=dark]');
    expect(menu.querySelectorAll('.pc-swatch[data-theme=dark]')).toHaveLength(3);
    click('[data-appearance-density=tight]');
    expect(change).toHaveBeenLastCalledWith({ palette: 'rose', dark: true, density: 'tight' });
    click('[data-appearance-reset]');
    expect(change).toHaveBeenLastCalledWith(null);
    for (const option of ['palette=amber', 'density=roomy', 'theme=light'])
      expect(find('[data-appearance-' + option + ']').getAttribute('aria-pressed')).toBe('true');
    click('[data-appearance-close]');
    expect(document.activeElement).toBe(button);
    expect(find('.pc-appearance')).toBeNull();
  },
);

test('Escape, native cancel and backwards Tab close only the panel and restore the trigger', () => {
  show();
  const dialog = find('dialog');
  const button = find('.pc-palette');
  function dismiss(event: Event, target: HTMLElement) {
    act(() => {
      target.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(cancel).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  }
  dismiss(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    find('[data-appearance-close]'),
  );
  click('.pc-palette');
  dismiss(new Event('cancel', { cancelable: true }), dialog);
  click('.pc-palette');
  dismiss(
    new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }),
    find('[data-appearance-close]'),
  );
  act(() => {
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
  });
  expect(cancel).toHaveBeenCalledTimes(1);
});

test('WebKit can focus the parent dialog between touching a swatch and sending its click', () => {
  show();
  const dialog = find('dialog');
  const choose = '[data-appearance-palette="iris"]';
  const swatch = find(choose + ' i');
  act(() => {
    swatch.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    dialog.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  });
  expect(swatch.isConnected).toBe(true);
  act(() => swatch.click());
  expect(find(choose).getAttribute('aria-pressed')).toBe('true');
  click('[data-appearance-theme="dark"]');
  click('[data-appearance-density="tight"]');
  expect(change).toHaveBeenLastCalledWith({ palette: 'iris', dark: true, density: 'tight' });
  expect(find('.pc-palette').getAttribute('aria-expanded')).toBe('true');
  act(() => {
    dialog.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  });
  expect(find('.pc-appearance')).toBeNull();
});

test('outside focus and pointer close without stealing focus or changing the choice', () => {
  show();
  const end = find('.pc-end');
  act(() => find('[data-appearance-reset]').focus());
  expect(find('.pc-appearance')).not.toBeNull();
  act(() => end.focus());
  expect(find('.pc-appearance')).toBeNull();
  expect(document.activeElement).toBe(end);
  click('.pc-palette');
  act(() => {
    end.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  });
  expect(find('.pc-appearance')).toBeNull();
  click('.pc-palette');
  click('.pc-palette');
  expect(find('.pc-appearance')).toBeNull();
  expect(change).not.toHaveBeenCalled();
});

test('layout is clamped to a narrow viewport and follows a landscape resize', () => {
  vi.stubGlobal('innerWidth', 320);
  vi.stubGlobal('innerHeight', 600);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return this.classList.contains('pc-palette') ? new DOMRect(232, 3, 44, 44) : new DOMRect(0, 0, 304, 420);
  });
  show();
  const menu = find('.pc-appearance');
  expect(menu.style.maxWidth).toBe('304px');
  expect(menu.style.left).toBe('8px');
  vi.stubGlobal('innerWidth', 680);
  vi.stubGlobal('innerHeight', 240);
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
  expect(parseFloat(menu.style.top) + parseFloat(menu.style.maxHeight)).toBe(232);
  expect(parseFloat(menu.style.left) + parseFloat(find('.pc-appearance-tip').style.left)).toBe(254);
});
