import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new Error('render failure');
}
test('a render error shows a recoverable message instead of a blank page', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const host = document.body.appendChild(document.createElement('div'));
  await act(async () => {
    createRoot(host).render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
  });
  expect(host.querySelector('[role="alert"]')?.textContent).toContain('Your saved data is kept');
  expect(host.querySelector('button')?.textContent).toBe('Reload');
  vi.unstubAllGlobals();
});
