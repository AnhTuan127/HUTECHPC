import React from 'react';
import { AuthProvider } from './controllers/AuthContext';
import { StoreProvider } from './controllers/StoreController';
import { useRouter } from './controllers/useRouter';
import {
  AdminDashboardView,
  AdminItemsView,
  AdminOrdersView,
  AdminUsersView,
} from './views/AdminViews';
import { AuthView } from './views/AuthView';
import { CatalogView } from './views/CatalogView';
import { CheckoutView, OrderSuccessView } from './views/CheckoutView';
import { CartDrawer } from './views/components/CartDrawer';
import { ErrorBoundary } from './views/components/ErrorBoundary';
import { Footer } from './views/components/Footer';
import { Header } from './views/components/Header';
import { ProtectedRoute } from './views/components/ProtectedRoute';
import { Toast } from './views/components/Toast';
import { HomeView } from './views/HomeView';
import { MyOrdersView } from './views/MyOrdersView';
import { ProductDetailView } from './views/ProductDetailView';
import { ProfileView } from './views/ProfileView';
import { StaffDashboardView, StaffItemsView, StaffOrdersView } from './views/StaffViews';
import { UnauthorizedView } from './views/UnauthorizedView';
import { VerifyEmailView } from './views/VerifyEmailView';

function AppShell() {
  const { route, navigate } = useRouter();

  const renderRoute = () => {
    switch (route.name) {
      case 'home':
        return <HomeView navigate={navigate} />;
      case 'catalog':
        return (
          <CatalogView
            initialCategory={route.category}
            initialQuery={route.query}
            navigate={navigate}
          />
        );
      case 'product':
        return <ProductDetailView productId={route.id} navigate={navigate} />;
      case 'login':
        return <AuthView initialMode="login" next={route.next} navigate={navigate} />;
      case 'register':
        return <AuthView initialMode="register" navigate={navigate} />;
      case 'verify-email':
        return <VerifyEmailView navigate={navigate} />;
      case '403':
        return <UnauthorizedView navigate={navigate} />;
      case 'checkout':
        return (
          <ProtectedRoute allowedRoles={['customer', 'user', 'admin']} navigate={navigate} nextPath="checkout">
            <CheckoutView navigate={navigate} />
          </ProtectedRoute>
        );
      case 'order-success':
        return (
          <OrderSuccessView
            orderCode={route.orderCode}
            totalAmount={route.totalAmount}
            paymentMethod={route.paymentMethod}
            navigate={navigate}
          />
        );
      case 'my-orders':
        return (
          <ProtectedRoute allowedRoles={['customer', 'user', 'admin']} navigate={navigate}>
            <MyOrdersView navigate={navigate} />
          </ProtectedRoute>
        );
      case 'profile':
        return (
          <ProtectedRoute allowedRoles={['customer', 'user', 'admin']} navigate={navigate}>
            <ProfileView navigate={navigate} />
          </ProtectedRoute>
        );
      case 'staff-dashboard':
        return (
          <ProtectedRoute allowedRoles={['user', 'admin']} navigate={navigate}>
            <StaffDashboardView navigate={navigate} />
          </ProtectedRoute>
        );
      case 'staff-items':
        return (
          <ProtectedRoute allowedRoles={['user', 'admin']} navigate={navigate}>
            <StaffItemsView />
          </ProtectedRoute>
        );
      case 'staff-orders':
        return (
          <ProtectedRoute allowedRoles={['user', 'admin']} navigate={navigate}>
            <StaffOrdersView />
          </ProtectedRoute>
        );
      case 'admin-dashboard':
        return (
          <ProtectedRoute allowedRoles={['admin']} navigate={navigate}>
            <AdminDashboardView navigate={navigate} />
          </ProtectedRoute>
        );
      case 'admin-users':
        return (
          <ProtectedRoute allowedRoles={['admin']} navigate={navigate}>
            <AdminUsersView />
          </ProtectedRoute>
        );
      case 'admin-items':
        return (
          <ProtectedRoute allowedRoles={['admin']} navigate={navigate}>
            <AdminItemsView />
          </ProtectedRoute>
        );
      case 'admin-orders':
        return (
          <ProtectedRoute allowedRoles={['admin']} navigate={navigate}>
            <AdminOrdersView />
          </ProtectedRoute>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header route={route} navigate={navigate} />
      <main className="flex-1">{renderRoute()}</main>
      <Footer navigate={navigate} />
      <CartDrawer navigate={navigate} />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
