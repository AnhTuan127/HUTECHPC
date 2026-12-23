import React, { useEffect } from 'react';
import { Lock, LogOut } from 'lucide-react';
import { useAuth } from '../../controllers/AuthContext';
import type { AppRoute, UserRole } from '../../models/types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  navigate: (route: AppRoute, options?: { replace?: boolean }) => void;
  nextPath?: string;
  children: React.ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  navigate,
  nextPath,
  children,
}: ProtectedRouteProps) {
  const { authReady, firebaseUser, role, accountStatus, logout } = useAuth();

  useEffect(() => {
    if (!authReady) return;
    if (!firebaseUser) {
      navigate({ name: 'login', next: nextPath }, { replace: true });
      return;
    }
    if (accountStatus === 'locked') {
      return;
    }
    if (role && !allowedRoles.includes(role)) {
      navigate({ name: '403' }, { replace: true });
    }
  }, [authReady, firebaseUser, role, accountStatus, allowedRoles, navigate, nextPath]);

  if (!authReady || (firebaseUser && !role)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-sm text-ink-muted">
        <div className="w-7 h-7 border-2 border-line border-t-brand rounded-full animate-spin" />
        <span>Đang kiểm tra quyền truy cập...</span>
      </div>
    );
  }

  if (!firebaseUser) {
    return null;
  }

  if (accountStatus === 'locked') {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-line rounded-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-ink">Tài khoản đã bị khóa</h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Tài khoản <strong>{firebaseUser.email}</strong> hiện đang ở trạng thái tạm khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ mở khóa.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate({ name: 'home' }, { replace: true });
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return null;
  }

  return <>{children}</>;
}
