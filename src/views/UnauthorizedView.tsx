import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import type { AppRoute } from '../models/types';

interface UnauthorizedViewProps {
  navigate: (route: AppRoute) => void;
}

export function UnauthorizedView({ navigate }: UnauthorizedViewProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-20">
      <div className="bg-white border border-line rounded-lg p-10 text-center space-y-5">
        <div className="w-12 h-12 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold text-brand">403 · Unauthorized</p>
          <h1 className="font-display text-2xl font-bold text-ink">
            Không có quyền truy cập
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Tài khoản hiện tại không đủ quyền hạn để mở trang này. Nếu bạn cho rằng đây là nhầm lẫn, vui lòng liên hệ quản trị viên để được cấp quyền.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-ink hover:bg-brand rounded-md transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay về Trang chủ</span>
        </button>
      </div>
    </div>
  );
}
