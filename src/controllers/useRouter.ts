import { useCallback, useEffect, useState } from 'react';
import {
  PRODUCT_CATEGORIES,
  type AppRoute,
  type PaymentMethod,
  type ProductCategory,
} from '../models/types';

export function routeToPath(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'catalog': {
      const params = new URLSearchParams();
      if (route.category && route.category !== 'ALL') params.set('category', route.category);
      if (route.query) params.set('q', route.query);
      const qs = params.toString();
      return qs ? `/products?${qs}` : '/products';
    }
    case 'product':
      return `/items/${encodeURIComponent(route.id)}`;
    case 'login':
      return route.next ? `/login?next=${encodeURIComponent(route.next)}` : '/login';
    case 'register':
      return '/register';
    case 'verify-email':
      return '/verify-email';
    case '403':
      return '/403';
    case 'checkout':
      return '/checkout';
    case 'order-success':
      return `/order-success?code=${encodeURIComponent(route.orderCode)}&total=${route.totalAmount}&method=${route.paymentMethod}`;
    case 'my-orders':
      return '/my-orders';
    case 'profile':
      return '/profile';
    case 'staff-dashboard':
      return '/staff/dashboard';
    case 'staff-items':
      return '/staff/items';
    case 'staff-orders':
      return '/staff/orders';
    case 'admin-dashboard':
      return '/admin/dashboard';
    case 'admin-users':
      return '/admin/users';
    case 'admin-items':
      return '/admin/items';
    case 'admin-orders':
      return '/admin/orders';
  }
}

function parseLocation(): AppRoute {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  switch (pathname) {
    case '/':
      return { name: 'home' };
    case '/products':
    case '/explore': {
      const rawCat = params.get('category');
      const category =
        rawCat && PRODUCT_CATEGORIES.includes(rawCat as ProductCategory)
          ? (rawCat as ProductCategory)
          : 'ALL';
      return { name: 'catalog', category, query: params.get('q') || '' };
    }
    case '/login':
      return { name: 'login', next: params.get('next') || undefined };
    case '/register':
      return { name: 'register' };
    case '/verify-email':
      return { name: 'verify-email' };
    case '/403':
      return { name: '403' };
    case '/checkout':
    case '/booking':
      return { name: 'checkout' };
    case '/order-success':
      return {
        name: 'order-success',
        orderCode: params.get('code') || 'HPC-ORDER',
        totalAmount: Number(params.get('total') || 0),
        paymentMethod: (params.get('method') as PaymentMethod) || 'COD',
      };
    case '/my-orders':
      return { name: 'my-orders' };
    case '/profile':
      return { name: 'profile' };
    case '/staff/dashboard':
      return { name: 'staff-dashboard' };
    case '/staff/items':
      return { name: 'staff-items' };
    case '/staff/orders':
      return { name: 'staff-orders' };
    case '/admin':
    case '/admin/dashboard':
      return { name: 'admin-dashboard' };
    case '/admin/users':
      return { name: 'admin-users' };
    case '/admin/items':
      return { name: 'admin-items' };
    case '/admin/orders':
      return { name: 'admin-orders' };
    default:
      if (pathname.startsWith('/items/')) {
        const id = decodeURIComponent(pathname.slice('/items/'.length));
        if (id) return { name: 'product', id };
      }
      if (pathname.startsWith('/product/')) {
        const id = decodeURIComponent(pathname.slice('/product/'.length));
        if (id) return { name: 'product', id };
      }
      return { name: 'home' };
  }
}

export function useRouter() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocation());

  useEffect(() => {
    const onPopState = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, options?: { replace?: boolean }) => {
    const targetPath = routeToPath(nextRoute);
    const currentPath = `${window.location.pathname}${window.location.search}`;
    if (currentPath !== targetPath) {
      if (options?.replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}
