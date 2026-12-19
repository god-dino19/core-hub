import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class LabErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Lỗi không xác định khi khởi tạo mô phỏng.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="studio-card p-6 sm:p-8 border-rose-500/40 bg-rose-500/5 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
                {this.props.labTitle
                  ? `Lab "${this.props.labTitle}" gặp sự cố tạm thời`
                  : 'Phòng Lab gặp sự cố tạm thời'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Dữ liệu học tập và các phòng Lab khác vẫn hoàn toàn an toàn. Bạn có thể khôi phục Lab ngay bằng nút bên dưới.
              </p>
              {this.state.errorMessage && (
                <p className="text-[11px] font-mono text-[var(--text-muted)] pt-1">
                  Chi tiết: {this.state.errorMessage}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={this.handleReset}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Khôi phục Lab
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
