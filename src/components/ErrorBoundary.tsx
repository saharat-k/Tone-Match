import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StudioIcon } from './icons/StudioIcons';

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
        <div className="max-w-xl mx-auto my-12 rounded-2xl border border-rose-quartz-200 bg-white/90 p-8 text-center space-y-4 shadow-studio backdrop-blur-xl">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-quartz-100 flex items-center justify-center text-rose-quartz-700">
            <StudioIcon name="shield" className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-serif font-bold text-obsidian-900 tracking-tight">
            เกิดข้อผิดพลาดในการแสดงผล / Studio Display Error
          </h2>
          <p className="text-xs text-obsidian-500 font-mono-telemetry max-w-md mx-auto">
            {this.state.error?.message ||
              'The client-side rendering pipeline encountered an unexpected issue.'}
          </p>
          <div className="flex justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="rounded-full bg-obsidian-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-obsidian-800 transition-colors shadow-sm"
            >
              ลองใหม่อีกครั้ง (Retry Studio)
            </button>
            <a
              href="#/analyze?mode=manual"
              className="rounded-full border border-obsidian-200 bg-white px-5 py-2.5 text-xs font-semibold text-obsidian-800 hover:bg-pearl-100 transition-colors"
            >
              ปรับค่าเฉดผิวด้วยตนเอง (Manual Override)
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
