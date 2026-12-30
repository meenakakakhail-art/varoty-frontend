import { Component, type ErrorInfo, type ReactNode } from "react";

type SafeBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
  silent?: boolean;
};

type SafeBoundaryState = {
  hasError: boolean;
};

export class SafeBoundary extends Component<SafeBoundaryProps, SafeBoundaryState> {
  override state: SafeBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SafeBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (!this.props.silent) {
      console.error("Section boundary caught error:", error, info.componentStack);
    }
  }

  override render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
