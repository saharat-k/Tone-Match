import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ToneMatch UI uncaught error:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="max-w-xl mx-auto my-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-4 text-rose-950">
          <h2 className="text-lg font-bold">เกิดข้อผิดพลาดในการแสดงผล (Application Error)</h2>
          <p className="text-xs text-rose-800">
            {this.state.error?.message ||
              'MediaPipe WASM or Rendering Pipeline encountered an issue.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="rounded-xl bg-rose-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
            >
              ลองใหม่อีกครั้ง (Retry)
            </button>
            <a
              href="#/analyze?mode=manual"
              className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-900"
            >
              เลือกเฉดผิวเอง (Manual Mode)
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
