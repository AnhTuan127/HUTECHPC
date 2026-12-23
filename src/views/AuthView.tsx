import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import { loginSchema, registerSchema } from '../models/schemas';
import type { AppRoute, UserProfile } from '../models/types';
import { mapAuthError } from '../utils/format';

interface AuthViewProps {
  initialMode: 'login' | 'register';
  next?: string;
  navigate: (route: AppRoute, options?: { replace?: boolean }) => void;
}

export function AuthView({ initialMode, next, navigate }: AuthViewProps) {
  const { loginWithEmail, registerWithEmail, loginWithGoogle, requestPasswordReset } = useAuth();
  const { showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailDisabledHint, setEmailDisabledHint] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
  }, [initialMode]);

  const redirectByRole = (prof: UserProfile) => {
    if (prof.status === 'locked') {
      navigate({ name: 'profile' }, { replace: true });
      return;
    }
    if (next === 'checkout') {
      navigate({ name: 'checkout' }, { replace: true });
      return;
    }
    if (prof.role === 'admin') {
      navigate({ name: 'admin-dashboard' }, { replace: true });
    } else if (prof.role === 'user') {
      navigate({ name: 'staff-dashboard' }, { replace: true });
    } else {
      navigate({ name: 'home' }, { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setEmailDisabledHint(false);
    setResetSent(false);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message || 'Thông tin đăng nhập chưa hợp lệ.');
          return;
        }
        const prof = await loginWithEmail(parsed.data.email, parsed.data.password);
        showToast(`Xin chào ${prof.fullName}`);
        redirectByRole(prof);
      } else if (mode === 'register') {
        const parsed = registerSchema.safeParse({
          fullName,
          email,
          password,
          confirmPassword,
        });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message || 'Thông tin đăng ký chưa hợp lệ.');
          return;
        }
        await registerWithEmail(parsed.data.fullName, parsed.data.email, parsed.data.password);
        showToast('Đã tạo tài khoản (role: customer) và gửi email xác minh', 'info');
        navigate({ name: 'verify-email' }, { replace: true });
      } else {
        if (!email.trim().includes('@')) {
          setErrorMsg('Vui lòng nhập email hợp lệ.');
          return;
        }
        await requestPasswordReset(email);
        setResetSent(true);
      }
    } catch (error) {
      const mapped = mapAuthError(error);
      if (mapped === 'AUTH_EMAIL_DISABLED') {
        setEmailDisabledHint(true);
        setErrorMsg('Phương thức Email/Password chưa được bật trong Firebase Console.');
      } else {
        setErrorMsg(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setEmailDisabledHint(false);
    setSubmitting(true);
    try {
      const prof = await loginWithGoogle();
      showToast('Đăng nhập Google thành công');
      redirectByRole(prof);
    } catch (error) {
      setErrorMsg(mapAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 flex justify-center">
      <div className="w-full max-w-md bg-white border border-line rounded-lg p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-brand">Tài khoản HUTECHPC</p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            {mode === 'login'
              ? 'Đăng nhập'
              : mode === 'register'
                ? 'Đăng ký tài khoản'
                : 'Khôi phục mật khẩu'}
          </h1>
          <p className="text-sm text-ink-muted">
            {mode === 'login'
              ? 'Hệ thống tự động chuyển hướng theo vai trò: Admin, Nhân viên hoặc Khách hàng.'
              : mode === 'register'
                ? 'Tài khoản mới mặc định vai trò Khách hàng (customer) và nhận email xác minh.'
                : 'Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.'}
          </p>
        </div>

        {mode !== 'reset' && (
          <div className="grid grid-cols-2 p-1 bg-surface rounded-md gap-1">
            <button
              type="button"
              onClick={() => navigate({ name: 'login', next })}
              className={`py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'register' })}
              className={`py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Đăng ký
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md space-y-2">
            <p>{errorMsg}</p>
            {emailDisabledHint && (
              <p className="text-xs leading-relaxed text-red-700">
                Vui lòng mở <strong>Firebase Console → Authentication → Sign-in method → Email/Password → Enable → Save</strong>. Trong lúc chờ bật, bạn vẫn có thể nhấn <strong>Tiếp tục với Google</strong>.
              </p>
            )}
          </div>
        )}

        {resetSent && (
          <div className="p-3.5 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
            Đã gửi email khôi phục mật khẩu. Vui lòng kiểm tra hộp thư đến hoặc thư rác.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-xs font-medium text-ink">
                Họ và tên
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full h-11 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-ink">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full h-11 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-medium text-ink">
                  Mật khẩu
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                    }}
                    className="text-xs text-ink-muted hover:text-brand cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full h-11 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-confirm" className="block text-xs font-medium text-ink">
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full h-11 pl-9 pr-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-50 rounded-md transition-colors cursor-pointer"
          >
            <span>
              {submitting
                ? 'Đang xử lý...'
                : mode === 'login'
                  ? 'Đăng nhập'
                  : mode === 'register'
                    ? 'Đăng ký tài khoản'
                    : 'Gửi liên kết đặt lại'}
            </span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {mode === 'reset' ? (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setResetSent(false);
            }}
            className="w-full text-center text-sm text-ink-muted hover:text-ink cursor-pointer"
          >
            Quay lại đăng nhập
          </button>
        ) : (
          <>
            <div className="relative flex items-center justify-center">
              <div className="border-t border-line w-full" />
              <span className="bg-white px-3 text-xs text-ink-muted absolute">Hoặc</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full h-11 px-4 text-sm font-medium text-ink bg-white border border-line hover:bg-surface disabled:opacity-50 rounded-md transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Tiếp tục với Google</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
