import React, { useEffect, useState } from 'react';
import { LogOut, MailCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../controllers/AuthContext';
import { useStore } from '../controllers/StoreController';
import type { AppRoute } from '../models/types';
import { ACCOUNT_STATUS_LABELS, ROLE_LABELS, VIETNAM_CITIES } from '../utils/format';

interface ProfileViewProps {
  navigate: (route: AppRoute) => void;
}

export function ProfileView({ navigate }: ProfileViewProps) {
  const { firebaseUser, profile, isVerified, updateOwnProfile, logout } = useAuth();
  const { showToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('TP. Hồ Chí Minh');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName || firebaseUser?.displayName || '');
    setPhone(profile?.phone || '');
    setAddress(profile?.address || '');
    setCity(profile?.city || 'TP. Hồ Chí Minh');
  }, [profile, firebaseUser]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOwnProfile({ fullName, phone, address, city });
      showToast('Đã cập nhật hồ sơ cá nhân');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Lỗi cập nhật hồ sơ', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!firebaseUser || !profile) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Hồ sơ cá nhân
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted mt-1">
            <span>{profile.email}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-ink">{ROLE_LABELS[profile.role]}</span>
            <span aria-hidden="true">·</span>
            <span className={profile.status === 'active' ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
              {ACCOUNT_STATUS_LABELS[profile.status]}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate({ name: 'home' });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink bg-white border border-line hover:bg-surface rounded-md cursor-pointer self-start"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>

      {!isVerified && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <MailCheck className="w-4 h-4 shrink-0" />
            <span>Email tài khoản chưa được xác minh.</span>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'verify-email' })}
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-md shrink-0 cursor-pointer"
          >
            Xác minh email
          </button>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-line rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-line">
          <UserIcon className="w-4 h-4 text-brand" />
          <h2 className="font-display text-lg font-bold text-ink">Thông tin liên hệ &amp; Giao hàng</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-xs font-medium text-ink">
              Họ và tên
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="block text-xs font-medium text-ink">
              Số điện thoại
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0901234567"
              className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="prof-city" className="block text-xs font-medium text-ink">
              Tỉnh / Thành phố
            </label>
            <select
              id="prof-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand cursor-pointer"
            >
              {VIETNAM_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink">
              Vai trò hệ thống (chỉ Admin thay đổi)
            </label>
            <input
              type="text"
              disabled
              value={ROLE_LABELS[profile.role]}
              className="w-full h-11 px-3.5 text-sm bg-surface text-ink-muted border border-line rounded-md cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prof-address" className="block text-xs font-medium text-ink">
            Địa chỉ nhận hàng mặc định
          </label>
          <input
            id="prof-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Số nhà, tên đường, phường/xã, quận/huyện"
            className="w-full h-11 px-3.5 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate({ name: 'my-orders' })}
            className="px-4 py-2.5 text-sm font-medium text-ink bg-white border border-line hover:bg-surface rounded-md cursor-pointer"
          >
            Xem đơn hàng của tôi
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-ink hover:bg-brand disabled:opacity-50 rounded-md cursor-pointer"
          >
            {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </button>
        </div>
      </form>
    </div>
  );
}
