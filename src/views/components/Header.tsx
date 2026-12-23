import React from 'react';
import { LogOut, Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../../controllers/AuthContext';
import { useStore } from '../../controllers/StoreController';
import type { AppRoute } from '../../models/types';

interface HeaderProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
}

export function Header({ route, navigate }: HeaderProps) {
  const { firebaseUser, role, logout } = useAuth();
  const { cartCount, setCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems: Array<{ label: string; active: boolean; onClick: () => void }> = React.useMemo(() => {
    if (!firebaseUser) {
      return [
        { label: 'Trang chủ', active: route.name === 'home', onClick: () => navigate({ name: 'home' }) },
        {
          label: 'Sản phẩm',
          active: route.name === 'catalog' && (!route.category || route.category === 'ALL'),
          onClick: () => navigate({ name: 'catalog', category: 'ALL' }),
        },
        {
          label: 'PC Gaming',
          active: route.name === 'catalog' && route.category === 'PC Gaming',
          onClick: () => navigate({ name: 'catalog', category: 'PC Gaming' }),
        },
        {
          label: 'Laptop',
          active: route.name === 'catalog' && route.category === 'Laptop Gaming',
          onClick: () => navigate({ name: 'catalog', category: 'Laptop Gaming' }),
        },
      ];
    }

    if (role === 'admin') {
      return [
        { label: 'Tổng quan', active: route.name === 'admin-dashboard', onClick: () => navigate({ name: 'admin-dashboard' }) },
        { label: 'Người dùng', active: route.name === 'admin-users', onClick: () => navigate({ name: 'admin-users' }) },
        { label: 'Kho hàng', active: route.name === 'admin-items', onClick: () => navigate({ name: 'admin-items' }) },
        { label: 'Đơn hàng', active: route.name === 'admin-orders', onClick: () => navigate({ name: 'admin-orders' }) },
        { label: 'Cửa hàng', active: route.name === 'home' || route.name === 'catalog', onClick: () => navigate({ name: 'catalog', category: 'ALL' }) },
      ];
    }

    if (role === 'user') {
      return [
        { label: 'Bàn làm việc', active: route.name === 'staff-dashboard', onClick: () => navigate({ name: 'staff-dashboard' }) },
        { label: 'Quản lý SP', active: route.name === 'staff-items', onClick: () => navigate({ name: 'staff-items' }) },
        { label: 'Xử lý đơn', active: route.name === 'staff-orders', onClick: () => navigate({ name: 'staff-orders' }) },
        { label: 'Hồ sơ', active: route.name === 'profile', onClick: () => navigate({ name: 'profile' }) },
        { label: 'Cửa hàng', active: route.name === 'home' || route.name === 'catalog', onClick: () => navigate({ name: 'catalog', category: 'ALL' }) },
      ];
    }

    // customer
    return [
      { label: 'Khám phá', active: route.name === 'catalog' || route.name === 'home', onClick: () => navigate({ name: 'catalog', category: 'ALL' }) },
      { label: 'Đơn hàng của tôi', active: route.name === 'my-orders', onClick: () => navigate({ name: 'my-orders' }) },
      { label: 'Hồ sơ cá nhân', active: route.name === 'profile', onClick: () => navigate({ name: 'profile' }) },
    ];
  }, [firebaseUser, role, route, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate({ name: 'home' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="font-display text-xl font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
        >
          HUTECH<span className="text-brand">PC</span>
        </button>

        {/* Zone 2: Dynamic role-based navigation links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer ${
                item.active
                  ? 'border-brand text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink hover:border-line'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Cart & Auth action */}
        <div className="flex items-center gap-3 shrink-0">
          {role !== 'admin' && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Giỏ hàng (${cartCount} sản phẩm)`}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-ink hover:bg-surface rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          )}

          {firebaseUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink bg-surface hover:bg-ink hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'login' })}
                className="px-3 py-2 text-sm font-medium text-ink hover:text-brand whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'register' })}
                className="px-4 py-2 text-sm font-semibold text-white bg-ink hover:bg-brand rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Đăng ký
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-ink hover:bg-surface rounded-md cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-line bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer ${
                item.active ? 'text-brand bg-brand-soft' : 'text-ink hover:bg-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="border-t border-line mt-2 pt-2 space-y-1">
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleLogout();
                }}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-brand hover:bg-surface rounded-md cursor-pointer"
              >
                Đăng xuất
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    navigate({ name: 'login' });
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface rounded-md cursor-pointer"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate({ name: 'register' });
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-white bg-brand rounded-md cursor-pointer"
                >
                  Đăng ký
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
