import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface Notice {
  type: 'success' | 'error';
  message: string;
}

interface NoticeBannerProps {
  notice: Notice | null;
  onDismiss: () => void;
}

/**
 * Dismissible notification banner for success and error feedback.
 */
export function NoticeBanner({ notice, onDismiss }: NoticeBannerProps) {
  if (!notice) return null;

  const isSuccess = notice.type === 'success';

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
        )}
        <span>{notice.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
