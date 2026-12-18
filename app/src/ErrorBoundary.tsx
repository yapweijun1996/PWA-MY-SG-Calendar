import { Component, type ReactNode } from 'react';

/**
 * Last-resort screen for a render error, so a defect never leaves a blank page.
 * It sits outside the app, so it cannot rely on the app's language state: the text is English only.
 * Stored calendar data and preferences are not touched.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.error('Calendar failed to render', error);
  }
  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="fatal" role="alert">
        <h1>Something went wrong</h1>
        <p>The calendar could not be shown. Your saved data is kept.</p>
        <button onClick={() => location.reload()}>Reload</button>
      </main>
    );
  }
}
