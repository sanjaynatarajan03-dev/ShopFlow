import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute() {
  // Placeholder guard: replace with Supabase Auth session check during auth implementation.
  const isAuthenticated = false;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function RoutePlaceholder({ name }: { name: string }) {
  return <div>{name}</div>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: <RoutePlaceholder name="Login" />,
  },
  {
    path: '/register',
    element: <RoutePlaceholder name="Register" />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/dashboard', element: <RoutePlaceholder name="Dashboard" /> },
      { path: '/products', element: <RoutePlaceholder name="Products" /> },
      { path: '/inventory', element: <RoutePlaceholder name="Inventory" /> },
      { path: '/sales', element: <RoutePlaceholder name="Sales" /> },
      { path: '/purchases', element: <RoutePlaceholder name="Purchases" /> },
      { path: '/suppliers', element: <RoutePlaceholder name="Suppliers" /> },
      { path: '/expenses', element: <RoutePlaceholder name="Expenses" /> },
      { path: '/reports', element: <RoutePlaceholder name="Reports" /> },
      { path: '/settings', element: <RoutePlaceholder name="Settings" /> },
    ],
  },
]);
