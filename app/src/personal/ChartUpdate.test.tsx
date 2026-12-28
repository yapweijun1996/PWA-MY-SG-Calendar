// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from '../App';
import { catalogs } from '../messages/catalogs';
import { usePwa, type PwaState } from '../pwa/use-pwa';
import ChartEntry from './ChartEntry';
import { ChartUpdate } from './ChartUpdate';
import { tools } from './PrivateEntry';

vi.mock('../pwa/use-pwa', () => ({ usePwa: vi.fn() }));
vi.mock('./adapter', () => ({
  calculate: vi.fn(async () => ({
    pillars: Array.from({ length: 4 }, () => ({ unavailable: 'context' })),
    hourBasis: null,
  })),
}));

let root: Root;
let host: HTMLDivElement;
let pwa: PwaState;
const mobileTools = { ...tools, Update: ChartUpdate };
const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const action = (name: string) => '[data-chart-update="' + name + '"]';
const click = (selector: string) => act(async () => find(selector)!.click());
async function render(status: PwaState['status'], deferred = false, mobile = true) {
  pwa = { ...pwa, status, deferred };
  await act(async () =>
    root.render(
      <ChartEntry
        autoOpen
        locale="en"
        today="2024-02-04"
        dark={false}
        tools={mobile ? mobileTools : tools}
        pwa={pwa}
      />,
    ),
  );
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  history.replaceState(null, '', '#home');
  pwa = {
    status: 'idle',
    build: 'test',
    deferred: false,
    defer: vi.fn(),
    readerSurface: vi.fn(),
    resumeUpdates: vi.fn(),
    check: vi.fn(async () => {}),
    update: vi.fn(async () => {}),
  };
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  history.replaceState(null, '', location.pathname);
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('a fresh mobile home can defer, reopen and apply, then blocks navigation during the update', async () => {
  await render('available');
  expect(find('dialog.pc[open] .pc-update')).toBeTruthy();
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('home');
  expect(find(action('apply'))).toBeNull();
  await click(action('open'));
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  await click(action('later'));
  expect(pwa.defer).toHaveBeenCalledOnce();
  await render('available', true);
  expect(find(action('apply'))).toBeNull();
  await click(action('open'));
  expect(pwa.update).not.toHaveBeenCalled();
  await click(action('apply'));
  expect(pwa.update).toHaveBeenCalledOnce();
  await render('updating');
  expect(find('.pc-nav[inert]')).toBeTruthy();
  expect(find('.pc-home')!.closest('[inert]')).toBeTruthy();
  expect(find('.pc-update button')).toBeNull();
  expect(find('.pc-update')!.textContent).toBe(catalogs['zh-Hans'].updating);
  await act(async () => {
    find('dialog.pc')!.dispatchEvent(new Event('cancel', { cancelable: true }));
  });
  expect(find('dialog.pc[open]')).toBeTruthy();
});

test('checking after failure stays separate from retrying a blocked update', async () => {
  await render('failed');
  await click(action('open'));
  await click(action('check'));
  expect(pwa.check).toHaveBeenCalledOnce();
  expect(pwa.update).not.toHaveBeenCalled();
  await render('checking');
  expect(find('.pc-update button')).toBeNull();
  await render('current');
  expect(find('.pc-update')!.textContent).toContain(catalogs['zh-Hans'].noUpdate);
  await render('blocked');
  expect(find('.pc-update [role=status]')!.textContent).toContain(catalogs['zh-Hans'].updateBlocked);
  await click(action('apply'));
  expect(pwa.update).toHaveBeenCalledOnce();
});

test('the active form keeps focus and input across an update, return home, and resume', async () => {
  await render('idle');
  await click('[data-route=bazi]');
  await click('input[name=precision]');
  const input = document.querySelector<HTMLInputElement>('#birth-time')!;
  input.focus();
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '13:57');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await render('available');
  expect(document.activeElement).toBe(input);
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  expect(find('.pc-update')).toBeNull();
  await click('.pc-home-link');
  expect(find('.pc-update')).toBeNull();
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  await click('.pc-resume');
  expect(document.querySelector<HTMLInputElement>('#birth-time')!.value).toBe('13:57');
  expect(pwa.update).not.toHaveBeenCalled();
});

test('results never display an update prompt or a path to reload in any locale', async () => {
  await render('idle');
  await click('[data-route=bazi]');
  await click('.pc-switch button:last-child');
  await click('.pc-fields .pc-go');
  expect(find('.pc-result-head')).toBeTruthy();
  await render('available');
  const select = document.querySelector<HTMLSelectElement>('.pc-locale select')!;
  for (const locale of ['zh-Hans', 'en', 'ms', 'ta'] as const) {
    await act(async () => {
      select.value = locale;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('.pc-update')).toBeNull();
    expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
    expect(find(action('apply'))).toBeNull();
  }
  expect(pwa.update).not.toHaveBeenCalled();
});

test('library work blocks reload until settled and a second confirmation is explicit', async () => {
  await render('available');
  await click('.pc-library .pc-vault-toggle');
  const panel = find('.pc-library .pc-vault-panel')!;
  panel.setAttribute('aria-busy', 'true');
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  await click(action('open'));
  await click(action('apply'));
  expect(find('.pc-update p')!.textContent).toContain('完成');
  expect(find(action('confirm'))).toBeNull();
  await click('.pc-library .pc-vault-toggle');
  await click(action('apply'));
  expect(find(action('confirm'))).toBeTruthy();
  expect(pwa.update).not.toHaveBeenCalled();
  await click(action('later'));
  await render('available', true);
  await click(action('open'));
  expect(find(action('confirm'))).toBeNull();
  await click(action('apply'));
  await click(action('confirm'));
  expect(pwa.update).toHaveBeenCalledOnce();
});

test('ordinary private builds do not display the mobile notice', async () => {
  await render('available', false, false);
  expect(find('.pc-home')).toBeTruthy();
  expect(find('.pc-update')).toBeNull();
});

test('the ordinary calendar offers a blocked retry without creating another registration', async () => {
  vi.stubGlobal('indexedDB', undefined);
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(Error('Offline test')));
  vi.mocked(usePwa).mockReturnValue({ ...pwa, status: 'blocked' });
  history.replaceState(null, '', location.pathname);
  await act(async () => root.render(<App />));
  expect(find('.update-banner')!.textContent).toContain(catalogs.en.updateBlocked);
  expect(find('footer #update-blocked')!.textContent).toBe(catalogs.en.updateBlocked);
  expect(find('footer [aria-describedby="update-blocked"]')!.textContent).toBe(catalogs.en.retryUpdate);
  await click('.update-banner button');
  expect(pwa.update).toHaveBeenCalledOnce();
  expect(pwa.check).not.toHaveBeenCalled();
});

test.each(['#pair', '#charts'])(
  'direct link %s stays protected until End and clears its consumed route',
  async (hash) => {
    history.replaceState(null, '', hash);
    await render('available');
    expect(location.hash).toBe('');
    expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
    expect(find('.pc-update')).toBeNull();
    await click('.pc-end');
    expect(find('dialog.pc')).toBeNull();
    expect(pwa.readerSurface).toHaveBeenLastCalledWith('ended');
  },
);

test('returning to the calendar or closing during a library write never invites automatic reload', async () => {
  await render('available');
  await click('.pc-return');
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  history.replaceState(null, '', '#home');
  await click('.pc-entry');
  await click('.pc-library .pc-vault-toggle');
  find('.pc-vault-panel')!.setAttribute('aria-busy', 'true');
  await click('.pc-end');
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('active');
  expect(pwa.update).not.toHaveBeenCalled();
});

test('the compact automatic control can pause and resume for this visit', async () => {
  await render('idle');
  await click(action('open'));
  await click(action('later'));
  expect(pwa.defer).toHaveBeenCalledOnce();
  await render('available', true);
  await click(action('open'));
  await click(action('resume'));
  expect(pwa.resumeUpdates).toHaveBeenCalledOnce();
  expect(pwa.readerSurface).toHaveBeenLastCalledWith('home');
});
