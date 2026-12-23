import React, { useEffect, useState } from 'react';
import { MailCheck, RefreshCw, LogOut } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import type { AppRoute } from '../models/types';
import { mapAuthError } from '../utils/format';

interface VerifyEmailViewProps {
  navigate: (route: AppRoute) => void;
}

export function VerifyEmailView({ navigate }: VerifyEmailViewProps) {
  const { firebaseUser, isVerified, sendVerification, refreshVerificationStatus, logout } =
    useAuth();
  const { showToast } = useStore();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (isVerified) {
      navigate({ name: 'home' });
    }
  }, [isVerified, navigate]);

  if (!firebaseUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink">Chưa đăng nhập</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'login' })}
          className="px-5 py-2.5 text-sm font-medium text-white bg-ink hover:bg-brand rounded-md cursor-pointer"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  const handleCheck = async () => {
    setChecking(true);
    setMessage(null);
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        showToast('Xác minh email thành công');
        navigate({ name: 'home' });
      } else {
        setMessage('Email chưa được xác minh. Vui lòng nhấn vào liên kết trong hộp thư rồi thử lại.');
      }
    } catch (error) {
      setMessage(mapAuthError(error));
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setMessage(null);
    try {
      await sendVerification();
      setCooldown(60);
      showToast('Đã gửi lại email xác minh', 'info');
    } catch (error) {
      setMessage(mapAuthError(error));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 flex justify-center">
      <div className="w-full max-w-md bg-white border border-line rounded-lg p-8 space-y-6 text-center">
        <div className="w-12 h-12 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto">
          <MailCheck className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-ink">Xác minh địa chỉ email</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Chúng tôi đã gửi liên kết xác minh tới{' '}
            <strong className="text-ink">{firebaseUser.email}</strong>. Vui lòng mở hộp thư (bao gồm mục Spam) và nhấn vào liên kết để kích hoạt đặt hàng trực tuyến.
          </p>
        </div>

        {message && (
          <div className="p-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md text-left">
            {message}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={checking}
            onClick={handleCheck}
            className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-50 rounded-md cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Đang kiểm tra...' : 'Tôi đã xác minh email'}</span>
          </button>

          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="w-full h-11 text-sm font-medium text-ink bg-white border border-line hover:bg-surface disabled:opacity-50 rounded-md cursor-pointer"
          >
            {cooldown > 0
              ? `Gửi lại sau ${cooldown}s`
              : resending
                ? 'Đang gửi...'
                : 'Gửi lại email xác minh'}
          </button>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate({ name: 'home' });
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink pt-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </div>
  );
}
