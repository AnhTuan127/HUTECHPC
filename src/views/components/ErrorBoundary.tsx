import React from 'react';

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
      message: error.message || 'Đã xảy ra lỗi không mong muốn.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface px-4">
          <div className="max-w-lg w-full bg-white border border-line rounded-lg p-8 space-y-4">
            <h1 className="font-display text-xl font-bold text-ink">
              Đã xảy ra lỗi ứng dụng
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Vui lòng tải lại trang hoặc kiểm tra quyền truy cập Firebase Firestore.
            </p>
            <pre className="text-xs font-mono bg-surface p-3 rounded-md overflow-x-auto text-ink-muted max-h-40">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
