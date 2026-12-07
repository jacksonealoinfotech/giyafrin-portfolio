import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

/** Lightweight, on-brand error boundary (no UI-library dependency). */
export class SiteErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) console.error('Portfolio render error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        role="alert"
        className="grid min-h-screen place-items-center bg-paper px-6 text-center text-noir"
      >
        <div>
          <p className="eyebrow text-signal">Something went wrong</p>
          <h1 className="mt-4 font-display text-display font-bold tracking-[-0.04em]">
            This page hit a snag.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-noir/70">
            Please reload the page. If it keeps happening, email me and I’ll fix it.
          </p>
          <button
            type="button"
            onClick={() => {
              window.location.reload();
            }}
            className="mt-8 rounded-full bg-noir px-7 py-3.5 font-display font-semibold text-paper hover:bg-signal hover:text-noir"
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
