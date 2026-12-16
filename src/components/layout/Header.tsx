import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Building2, Menu, User } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/categories': 'Categories',
  '/inventory': 'Inventory',
  '/sales': 'Sales & Billing',
  '/purchases': 'Purchases',
  '/suppliers': 'Suppliers',
  '/returns': 'Returns',
  '/expenses': 'Expenses',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const pageTitle = routeTitles[pathname] ?? 'ShopFlow';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-[8px] p-2 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-[#0F172A]">{pageTitle}</span>
          <Badge variant="primary" className="hidden sm:inline-flex">
            UI Preview
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#475569] md:flex">
          <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
          <span>Shree Ganesh Kirana &amp; General Store</span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-slate-50 hover:text-[#0F172A]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#DC2626]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-[12px] border border-[#E2E8F0] bg-white p-3 shadow-lg">
              <p className="text-xs font-semibold text-[#0F172A]">Notifications</p>
              <div className="mt-2 space-y-2 text-xs text-[#475569]">
                <div className="rounded-lg bg-amber-50 p-2 text-amber-800">
                  3 products are below reorder threshold.
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  Purchase #PO-2026-041 is pending receiving.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="User menu"
            className="flex h-9 items-center gap-2 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="hidden text-[13px] sm:inline">Rajesh Sharma</span>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-[12px] border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
              <Link
                to="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-[8px] px-3 py-2 text-sm text-[#0F172A] hover:bg-slate-50"
              >
                Settings
              </Link>
              <Link
                to="/onboarding/business-details"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-[8px] px-3 py-2 text-sm text-[#0F172A] hover:bg-slate-50"
              >
                Business Onboarding
              </Link>
              <Link
                to="/login"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-[8px] px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50"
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
