import { AlertTriangle, X } from 'lucide-react';

export interface DriveConfirmRequest {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

interface DriveConfirmDialogProps {
  request: DriveConfirmRequest | null;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DriveConfirmDialog({
  request,
  busy = false,
  onCancel,
  onConfirm,
}: DriveConfirmDialogProps) {
  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B2E]/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-confirm-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E8E2F4] p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                request.destructive
                  ? 'bg-[#FDF2F6] text-[#B83566]'
                  : 'bg-[#F3EFFB] text-[#6B4EE6]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="drive-confirm-title" className="text-base font-bold text-[#1F1B2E]">
                {request.title}
              </h2>
              <p className="mt-1 text-sm text-[#5C5470] leading-relaxed">{request.description}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Đóng hộp thoại xác nhận"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#5C5470] hover:bg-[#F3EFFB]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DFD8F2] text-sm font-medium text-[#4C4563] hover:bg-[#FAF9FD]"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`min-h-[44px] px-5 py-2 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-60 ${
              request.destructive
                ? 'bg-[#D1477A] hover:bg-[#B83566]'
                : 'bg-[#6B4EE6] hover:bg-[#583BD1]'
            }`}
          >
            {busy ? 'Đang thực hiện...' : request.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
