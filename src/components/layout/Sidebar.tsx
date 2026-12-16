import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  RotateCcw,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: FolderTree },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/sales', label: 'Sales & Billing', icon: Receipt },
  { to: '/purchases', label: 'Purchases', icon: ShoppingBag },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/expenses', label: 'Expenses', icon: Wallet },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onCloseMobile();
    navigate('/login');
  };

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col border-r border-[#E2E8F0] bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#2563EB] text-white">
            <Store className="h-5 w-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A]">ShopFlow</p>
              <p className="truncate text-[11px] text-[#64748B]">Manage your business. Simply.</p>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] lg:inline-flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex h-10 items-center gap-3 rounded-[8px] px-3 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]',
                  collapsed && !isMobile && 'justify-center px-0',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={cn(
            'flex h-10 w-full items-center gap-3 rounded-[8px] px-3 text-sm font-medium text-[#475569] transition-colors duration-150 hover:bg-red-50 hover:text-[#DC2626]',
            collapsed && !isMobile && 'justify-center px-0',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent(true)}</aside>
        </div>
      )}
    </>
  );
}
