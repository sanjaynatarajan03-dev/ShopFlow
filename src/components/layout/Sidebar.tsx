import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  RotateCcw,
  Settings,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { ShopFlowLogo } from '@/components/brand/ShopFlowLogo';
import { cn } from '@/lib/utils/cn';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/sales', label: 'Sales & Billing', icon: Receipt },
  { to: '/procurement', label: 'Procurement', icon: Truck },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onCloseMobile();
    navigate('/login');
  };

  const sidebarContent = (isMobile: boolean) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col border-r border-[#E3EAE4] bg-white">
        {/* Sidebar Header — aligned with 72px App Header */}
        <div
          className={cn(
            'flex h-[72px] shrink-0 items-center border-b border-[#E3EAE4]',
            isCompact ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          {!isCompact && (
            <div className="flex items-center overflow-hidden">
              <ShopFlowLogo variant="compact" size="sm" />
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#78877D] transition-colors duration-150 hover:bg-[#F5F8F5] hover:text-[#172B21] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B]"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 items-center justify-center rounded-[8px] text-[#78877D] transition-colors duration-150 hover:bg-[#F5F8F5] hover:text-[#172B21] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B] lg:inline-flex"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.85} />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.85} />
              )}
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isCompact ? item.label : undefined}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    'relative flex h-10 items-center rounded-[8px] text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B]',
                    isCompact ? 'justify-center px-0' : 'gap-3 px-3',
                    isActive
                      ? 'bg-[#E5F1E8] font-semibold text-[#163B2B]'
                      : 'text-[#46574D] hover:bg-[#F5F8F5] hover:text-[#172B21]',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#163B2B] transition-opacity duration-150',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0 transition-colors duration-150',
                        isActive ? 'text-[#163B2B]' : 'text-[#78877D]',
                      )}
                      strokeWidth={1.85}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div className="border-t border-[#E3EAE4] p-3">
          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? 'Logout' : undefined}
            aria-label="Logout"
            className={cn(
              'flex h-10 w-full items-center rounded-[8px] text-sm font-medium text-[#46574D] transition-colors duration-150 hover:bg-[#FDECEC] hover:text-[#C74747] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#163B2B]',
              isCompact ? 'justify-center px-0' : 'gap-3 px-3',
            )}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 transition-all duration-200 ease-out lg:block',
          collapsed ? 'w-[72px]' : 'w-[248px]',
        )}
      >
        {sidebarContent(false)}
      </aside>

      <div
        className={cn(
          'fixed inset-0 z-50 flex transition-opacity duration-200 lg:hidden',
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0 bg-[#172B21]/30 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          className={cn(
            'relative z-10 w-[248px] max-w-[80vw] transition-transform duration-200 ease-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {sidebarContent(true)}
        </aside>
      </div>
    </>
  );
}
