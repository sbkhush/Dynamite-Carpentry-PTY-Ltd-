import React from 'react';
import { Link } from 'react-router-dom';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#0D0D0D] text-white flex items-center justify-center px-6 py-20">
          <div className="max-w-lg w-full border border-white/15 p-8">
            <p className="text-xs font-mono text-[#FB923C] mb-3">Application Notice</p>
            <h1 className="text-2xl font-bold tracking-tight mb-4">
              Something interrupted this page
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6">
              Please reload the page or return home. If this happened while submitting a quote,
              you can reach us directly by phone or WhatsApp.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] transition-colors whitespace-nowrap"
              >
                Reload Page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-5 py-2.5 border border-white/25 text-white text-sm font-medium hover:border-white transition-colors whitespace-nowrap"
              >
                Return Home
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
