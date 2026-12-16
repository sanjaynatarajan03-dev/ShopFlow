import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { RouteErrorBoundary } from '@/components/shared/RouteErrorBoundary';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { CategoriesPage } from '@/features/categories/CategoriesPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ExpensesPage } from '@/features/expenses/ExpensesPage';
import { InventoryPage } from '@/features/inventory/InventoryPage';
import { BusinessDetailsPage } from '@/features/onboarding/BusinessDetailsPage';
import { OnboardingCompletePage } from '@/features/onboarding/OnboardingCompletePage';
import { PaymentsPage } from '@/features/payments/PaymentsPage';
import { ProductsPage } from '@/features/products/ProductsPage';
import { PurchasesPage } from '@/features/purchases/PurchasesPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { ReturnsPage } from '@/features/returns/ReturnsPage';
import { SalesPage } from '@/features/sales/SalesPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { SuppliersPage } from '@/features/suppliers/SuppliersPage';

/**
 * UI-ONLY DEVELOPMENT PREVIEW GUARD
 * Set to `true` during the frontend UI design phase so all authenticated screens
 * can be explored without a live Supabase Auth session.
 * Replace with real Supabase Auth session verification during backend integration.
 */
const DEV_PREVIEW_AUTH = true;

function ProtectedRoute() {
  if (!DEV_PREVIEW_AUTH) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
    errorElement: <RouteErrorBoundary />,
  },
  // Public Authentication Routes
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
    errorElement: <RouteErrorBoundary />,
  },
  // Business Onboarding Routes
  {
    path: '/onboarding/business-details',
    element: <BusinessDetailsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/onboarding/complete',
    element: <OnboardingCompletePage />,
    errorElement: <RouteErrorBoundary />,
  },
  // Authenticated Application Routes
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/products', element: <ProductsPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/inventory', element: <InventoryPage /> },
          { path: '/sales', element: <SalesPage /> },
          { path: '/purchases', element: <PurchasesPage /> },
          { path: '/suppliers', element: <SuppliersPage /> },
          { path: '/returns', element: <ReturnsPage /> },
          { path: '/expenses', element: <ExpensesPage /> },
          { path: '/payments', element: <PaymentsPage /> },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  // 404 Fallback
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
