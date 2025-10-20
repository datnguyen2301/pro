import { Component, type ErrorInfo, type ReactNode } from "react";
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
    // this.logErrorToService(error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-white">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <ExclamationTriangleIcon className="w-10 h-10" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">Oops! Có lỗi xảy ra</h1>
                  <p className="text-red-100 mt-1">
                    Đã xảy ra lỗi không mong muốn trong ứng dụng
                  </p>
                </div>
              </div>
            </div>

            {/* Error Details */}
            <div className="p-8">
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold text-red-900 mb-3">
                  Chi tiết lỗi:
                </h2>
                <div className="bg-white rounded-lg p-4 border border-red-100">
                  <p className="text-sm font-mono text-red-800 break-all">
                    {this.state.error?.message || "Unknown error"}
                  </p>
                </div>
              </div>

              {/* Error Stack (Development only) */}
              {process.env.NODE_ENV === "development" &&
                this.state.errorInfo && (
                  <details className="mb-6">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900 mb-2">
                      🔍 Stack Trace (Chỉ hiện trong môi trường development)
                    </summary>
                    <div className="bg-gray-100 rounded-lg p-4 overflow-auto max-h-64 border border-gray-200">
                      <pre className="text-xs font-mono text-gray-800 whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  </details>
                )}

              {/* Suggestions */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
                <h3 className="text-sm font-semibold text-blue-900 mb-3">
                  💡 Gợi ý khắc phục:
                </h3>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Tải lại trang để thử lại</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Xóa cache và cookies của trình duyệt</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      Nếu lỗi vẫn tiếp tục, vui lòng liên hệ bộ phận hỗ trợ
                    </span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={this.handleReload}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
                >
                  <ArrowPathIcon className="w-5 h-5" />
                  Tải lại trang
                </button>

                <button
                  onClick={this.handleGoHome}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition-all"
                >
                  <HomeIcon className="w-5 h-5" />
                  Về trang chủ
                </button>

                {process.env.NODE_ENV === "development" && (
                  <button
                    onClick={this.handleReset}
                    className="sm:w-auto px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300 transition-all"
                  >
                    Reset Error
                  </button>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-8 py-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                Nếu cần hỗ trợ, vui lòng liên hệ:{" "}
                <a
                  href="mailto:support@company.com"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  support@company.com
                </a>
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
