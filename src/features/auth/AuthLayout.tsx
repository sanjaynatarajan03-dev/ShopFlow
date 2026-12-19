import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicNavbar } from '@/components/layout/PublicNavbar';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  activeMode?: 'signup' | 'login';
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, activeMode, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8F5] text-[#46574D]">
      <PublicNavbar />

      <main className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="w-full max-w-[480px] rounded-[16px] border border-[#E3EAE4] bg-white p-6 text-[#46574D] shadow-[0_2px_12px_rgba(23,43,33,0.06)] sm:p-8">
          {activeMode && (
            <div
              className="mb-6 grid grid-cols-2 gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <Link
                to="/register"
                role="tab"
                aria-selected={activeMode === 'signup'}
                className={`rounded-[6px] py-2 text-center text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] ${
                  activeMode === 'signup'
                    ? 'bg-[#163B2B] text-white shadow-xs'
                    : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
                }`}
              >
                Sign Up
              </Link>
              <Link
                to="/login"
                role="tab"
                aria-selected={activeMode === 'login'}
                className={`rounded-[6px] py-2 text-center text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] ${
                  activeMode === 'login'
                    ? 'bg-[#163B2B] text-white shadow-xs'
                    : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
                }`}
              >
                Login
              </Link>
            </div>
          )}

          <div className="mb-6">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#172B21]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[#78877D]">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
