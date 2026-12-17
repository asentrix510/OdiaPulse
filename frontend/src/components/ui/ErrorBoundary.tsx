import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("OdiaPulse UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg my-12 rounded-3xl border border-ivory-border bg-ivory-card p-6 sm:p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-charcoal">
            Something went wrong
          </h1>
          <p className="text-sm text-muted">
            କିଛି ତ୍ରୁଟି ଘଟିଲା। ଦୟାକରି ପୃଷ୍ଠାକୁ ରିଫ୍ରେସ୍ କରନ୍ତୁ।
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white dark:text-[#0B1933] hover:opacity-95 cursor-pointer"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
