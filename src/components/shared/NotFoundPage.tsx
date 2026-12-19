import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F1E8] text-[#163B2B]">
        <Store className="h-6 w-6" />
      </div>
      <p className="mt-4 text-xs font-semibold tracking-wider text-[#2F6B4F] uppercase">404</p>
      <h1 className="mt-1 text-2xl font-semibold text-[#0F172A]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#475569]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/dashboard" className="mt-6">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
