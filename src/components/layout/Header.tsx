import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Package,
  Receipt,
  RotateCcw,
  Settings,
  Truck,
  User,
  Wallet,
} from 'lucide-react';

const routeMeta: Record<string, { title: string; icon: typeof LayoutDashboard }> = {
  '/dashboard': { title: 'Dashboard', icon: LayoutDashboard },
  '/products': { title: 'Products', icon: Package },
  '/sales': { title: 'Sales & Billing', icon: Receipt },
  '/procurement': { title: 'Procurement', icon: Truck },
  '/returns': { title: 'Returns Desk', icon: RotateCcw },
  '/accounts': { title: 'Accounts', icon: Wallet },
  '/reports': { title: 'Business Insights', icon: BarChart3 },
  '/settings': { title: 'Settings', icon: Settings },
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const current = routeMeta[pathname] ?? { title: 'ShopFlow', icon: LayoutDashboard };
  const PageIcon = current.icon;

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E3EAE4] bg-white px-4 sm:px-6 lg:px-8">
      {/* Left Section — Page Identity */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-[8px] p-2 text-[#46574D] transition-colors duration-150 hover:bg-[#F5F8F5] hover:text-[#172B21] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E5F1E8] text-[#163B2B]">
            <PageIcon className="h-4.5 w-4.5" />
          </div>
          <h1 className="font-heading truncate text-lg font-bold tracking-tight text-[#172B21]">
            {current.title}
          </h1>
        </div>
      </div>

      {/* Right Section — Shop Identity, Notifications, Profile */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
        {/* Shop Identity */}
        <div className="hidden items-center gap-2.5 rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5]/70 px-3 py-1.5 transition-colors hover:border-[#C5E0CE] md:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#E5F1E8] text-[#163B2B]">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold tracking-wider text-[#78877D] uppercase">
              Active Shop
            </p>
            <p className="max-w-[200px] truncate text-xs font-semibold text-[#172B21]">
              Shree Ganesh Kirana &amp; General Store
            </p>
          </div>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E3EAE4] bg-white text-[#46574D] transition-colors duration-150 hover:border-[#C5E0CE] hover:bg-[#F5F8F5] hover:text-[#163B2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B]"
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#D66A45]" />
          </button>

          {showNotifications && (
            <div className="sf-dropdown-enter absolute right-0 mt-2 w-72 rounded-[12px] border border-[#E3EAE4] bg-white p-3 shadow-lg shadow-[#172B21]/10">
              <p className="text-xs font-semibold text-[#172B21]">Notifications</p>
              <div className="mt-2 space-y-2 text-xs text-[#46574D]">
                <div className="rounded-[8px] border border-[#F3D79B] bg-[#FEF6E7] p-2.5 text-[#C18425]">
                  3 products are below reorder threshold.
                </div>
                <div className="rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-2.5">
                  Purchase #PO-2026-041 is pending receiving.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="User menu"
            className="flex h-10 items-center gap-2.5 rounded-full border border-[#E3EAE4] bg-white pr-3 pl-1.5 text-sm font-medium text-[#172B21] transition-colors duration-150 hover:border-[#C5E0CE] hover:bg-[#F5F8F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E5F1E8] text-[#163B2B]">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="hidden h-4 w-px bg-[#E3EAE4] sm:block" aria-hidden="true" />
            <span className="hidden text-[13px] font-semibold sm:inline">Rajesh Sharma</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#78877D]" />
          </button>

          {showProfileMenu && (
            <div className="sf-dropdown-enter absolute right-0 mt-2 w-48 rounded-[12px] border border-[#E3EAE4] bg-white p-1.5 shadow-lg shadow-[#172B21]/10">
              <Link
                to="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-[8px] px-3 py-2 text-sm text-[#172B21] transition-colors hover:bg-[#F5F8F5]"
              >
                Settings
              </Link>
              <Link
                to="/login"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-[8px] px-3 py-2 text-sm text-[#C74747] transition-colors hover:bg-[#FDECEC]"
              >
                Sign out
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
