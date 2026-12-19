import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ShopFlowLogo } from '@/components/brand/ShopFlowLogo';

export function PublicNavbar() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3EAE4] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] focus-visible:ring-offset-2"
        >
          <ShopFlowLogo variant="full" size="md" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <Link
            to="/"
            className={`relative rounded py-2 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] ${
              isHome ? 'text-[#172B21]' : 'text-[#46574D] hover:text-[#172B21]'
            }`}
          >
            Home
            {isHome && (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#2F6B4F]"
              />
            )}
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center rounded-[8px] border border-[#E3EAE4] bg-white p-2 text-[#46574D] transition-colors hover:border-[#C5E0CE] hover:bg-[#F5F8F5] hover:text-[#172B21] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-[#E3EAE4] bg-white px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-[8px] px-3 py-2.5 text-sm font-medium transition-colors ${
                isHome
                  ? 'border-l-2 border-[#2F6B4F] bg-[#E5F1E8] text-[#163B2B]'
                  : 'text-[#46574D] hover:bg-[#F5F8F5] hover:text-[#172B21]'
              }`}
            >
              Home
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
