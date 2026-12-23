import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../controllers/StoreController';

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'error'
      ? 'bg-red-700 text-white'
      : toast.tone === 'info'
        ? 'bg-ink text-white'
        : 'bg-ink text-white';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm" role="status" aria-live="polite">
      <div className={`${toneClass} px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-sm font-medium`}>
        <span className="leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Đóng thông báo"
          className="opacity-75 hover:opacity-100 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
