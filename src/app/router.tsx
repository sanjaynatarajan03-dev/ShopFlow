import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { RouteErrorBoundary } from '@/components/shared/RouteErrorBoundary';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { AccountsPage } from '@/features/accounts/AccountsPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { BusinessDetailsPage } from '@/features/onboarding/BusinessDetailsPage';
import { OnboardingCompletePage } from '@/features/onboarding/OnboardingCompletePage';
import { ProcurementPage } from '@/features/procurement/ProcurementPage';
import { ProductsPage } from '@/features/products/ProductsPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { ReturnsPage } from '@/features/returns/ReturnsPage';
import { SalesPage } from '@/features/sales/SalesPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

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
    element: <LandingPage />,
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
          { path: '/sales', element: <SalesPage /> },
          { path: '/procurement', element: <ProcurementPage /> },
          { path: '/purchases', element: <Navigate to="/procurement" replace /> },
          { path: '/suppliers', element: <Navigate to="/procurement" replace /> },
          { path: '/returns', element: <ReturnsPage /> },
          { path: '/accounts', element: <AccountsPage /> },
          { path: '/expenses', element: <Navigate to="/accounts" replace /> },
          { path: '/payments', element: <Navigate to="/accounts" replace /> },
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
