import { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CreditCard,
  Package,
  Receipt,
  Search,
  Sliders,
  Users,
} from 'lucide-react';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type SettingsCategory =
  'profile' | 'billing' | 'products' | 'financial' | 'users' | 'notifications' | 'app';

interface CategoryMeta {
  id: SettingsCategory;
  label: string;
  description: string;
  icon: typeof Building2;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: 'profile',
    label: 'Shop Profile',
    description: 'Business name, owner details, contact number and address.',
    icon: Building2,
  },
  {
    id: 'billing',
    label: 'Billing & Invoices',
    description: 'Invoice prefix, paper size, customer display and footer.',
    icon: Receipt,
  },
  {
    id: 'products',
    label: 'Products & Inventory',
    description: 'Default low-stock threshold, unit and stock alerts.',
    icon: Package,
  },
  {
    id: 'financial',
    label: 'Financial Preferences',
    description: 'Default payment method, expense category and INR formatting.',
    icon: CreditCard,
  },
  {
    id: 'users',
    label: 'Users & Access',
    description: 'Staff accounts, roles and permission boundaries.',
    icon: Users,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'In-app alerts for low stock and pending receiving.',
    icon: Bell,
  },
  {
    id: 'app',
    label: 'App Preferences',
    description: 'Language, date format, table density and default page.',
    icon: Sliders,
  },
];

const inputCls =
  'h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/20';

export function SettingsPage() {
  const [activeCat, setActiveCat] = useState<SettingsCategory>('profile');
  const [catSearch, setCatSearch] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Shop Profile
  const [shopName, setShopName] = useState('Shree Ganesh Kirana & General Store');
  const [ownerName, setOwnerName] = useState('Rajesh Sharma');
  const [phone, setPhone] = useState('+91 98201 44510');
  const [email, setEmail] = useState('rajesh@ganeshkirana.in');
  const [address, setAddress] = useState('Shop 14, Station Road, Dadar West');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('400028');
  const [gstin, setGstin] = useState('');
  const [businessType, setBusinessType] = useState('Kirana & Provision Store');

  // Billing & Invoices
  const [invoicePrefix, setInvoicePrefix] = useState('INV-2026');
  const [paperSize, setPaperSize] = useState<'A4' | 'Thermal'>('Thermal');
  const [showCustomerOnBill, setShowCustomerOnBill] = useState(true);
  const [invoiceFooter, setInvoiceFooter] = useState('Thank you for shopping with us!');

  // Products & Inventory
  const [defaultReorder, setDefaultReorder] = useState('10');
  const [defaultUnit, setDefaultUnit] = useState('pcs');
  const [outOfStockAlert, setOutOfStockAlert] = useState(true);

  // Financial Preferences
  const [defaultPaymentMethod, setDefaultPaymentMethod] = useState('UPI');
  const [defaultExpenseCategory, setDefaultExpenseCategory] = useState('Other');

  // Notifications
  const [notifyLowStock, setNotifyLowStock] = useState(true);
  const [notifyReceiving, setNotifyReceiving] = useState(true);

  // App Preferences
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [tableDensity, setTableDensity] = useState<'Comfortable' | 'Compact'>('Comfortable');
  const [defaultLanding, setDefaultLanding] = useState('/dashboard');

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) => c.label.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
    );
  }, [catSearch]);

  const activeMeta = CATEGORIES.find((c) => c.id === activeCat) ?? CATEGORIES[0];

  const markDirty = () => setIsDirty(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !phone.trim()) {
      setNotice({ type: 'error', message: 'Shop name and contact number are required.' });
      return;
    }
    setIsDirty(false);
    setNotice({ type: 'success', message: 'Preview: Settings saved.' });
  };

  const handleCancel = () => {
    setIsDirty(false);
    setNotice({ type: 'success', message: 'Unsaved changes discarded.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Personalise your shop, configure daily operations and manage your ShopFlow experience."
        actions={isDirty ? <Badge variant="warning">Unsaved changes</Badge> : undefined}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Category Navigation */}
        <aside className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
            <input
              type="text"
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
              placeholder="Search settings..."
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
            />
          </div>

          <nav
            className="divide-y divide-[#E3EAE4] overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white"
            aria-label="Settings categories"
          >
            {filteredCategories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    isActive ? 'bg-[#E5F1E8] text-[#163B2B]' : 'text-[#46574D] hover:bg-[#F5F8F5]'
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#163B2B]' : 'text-[#78877D]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm ${
                        isActive ? 'font-semibold text-[#163B2B]' : 'font-medium text-[#172B21]'
                      }`}
                    >
                      {cat.label}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#78877D]">{cat.description}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Configuration Workspace */}
        <Card className="p-6 lg:col-span-8">
          <div className="mb-5 border-b border-[#E3EAE4] pb-4">
            <h2 className="font-heading text-lg font-semibold text-[#172B21]">
              {activeMeta.label}
            </h2>
            <p className="mt-0.5 text-xs text-[#78877D]">{activeMeta.description}</p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {activeCat === 'profile' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">Shop Name *</label>
                    <input
                      value={shopName}
                      onChange={(e) => {
                        setShopName(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">Owner Name</label>
                    <input
                      value={ownerName}
                      onChange={(e) => {
                        setOwnerName(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">
                      Contact Number *
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        markDirty();
                      }}
                      className={`${inputCls} font-mono-num`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#172B21]">Address</label>
                    <input
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">City</label>
                    <input
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-[#172B21]">State</label>
                      <input
                        value={stateName}
                        onChange={(e) => {
                          setStateName(e.target.value);
                          markDirty();
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-[#172B21]">PIN Code</label>
                      <input
                        value={pinCode}
                        onChange={(e) => {
                          setPinCode(e.target.value);
                          markDirty();
                        }}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">
                      GSTIN (Optional)
                    </label>
                    <input
                      value={gstin}
                      onChange={(e) => {
                        setGstin(e.target.value);
                        markDirty();
                      }}
                      placeholder="e.g., 27AABCU9603R1ZM"
                      className={`${inputCls} font-mono-num`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">
                      Business Type
                    </label>
                    <input
                      value={businessType}
                      onChange={(e) => {
                        setBusinessType(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeCat === 'billing' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">
                      Invoice Prefix
                    </label>
                    <input
                      value={invoicePrefix}
                      onChange={(e) => {
                        setInvoicePrefix(e.target.value);
                        markDirty();
                      }}
                      className={`${inputCls} font-mono-num`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#172B21]">Paper Size</label>
                    <select
                      value={paperSize}
                      onChange={(e) => {
                        setPaperSize(e.target.value as 'A4' | 'Thermal');
                        markDirty();
                      }}
                      className={inputCls}
                    >
                      <option value="Thermal">Thermal Receipt (80mm)</option>
                      <option value="A4">Standard A4</option>
                    </select>
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#172B21]">
                      Invoice Footer Message
                    </label>
                    <input
                      value={invoiceFooter}
                      onChange={(e) => {
                        setInvoiceFooter(e.target.value);
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-[#172B21]">
                  <input
                    type="checkbox"
                    checked={showCustomerOnBill}
                    onChange={(e) => {
                      setShowCustomerOnBill(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded border-[#C5E0CE] text-[#163B2B]"
                  />
                  Show customer details on printed invoices
                </label>

                {/* Live Invoice Preview */}
                <div className="rounded-[10px] border border-dashed border-[#C5E0CE] bg-[#F5F8F5] p-4 text-xs">
                  <p className="font-semibold text-[#172B21]">{shopName}</p>
                  <p className="text-[#78877D]">
                    {address}, {city} · {phone}
                  </p>
                  <p className="font-mono-num mt-2 text-[#2F6B4F]">
                    Sample Invoice: {invoicePrefix}-109 ({paperSize})
                  </p>
                  <p className="mt-2 text-[#46574D] italic">{invoiceFooter}</p>
                </div>
              </div>
            )}

            {activeCat === 'products' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Default Low-Stock Threshold
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={defaultReorder}
                    onChange={(e) => {
                      setDefaultReorder(e.target.value);
                      markDirty();
                    }}
                    className={`${inputCls} font-mono-num`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Default Product Unit
                  </label>
                  <select
                    value={defaultUnit}
                    onChange={(e) => {
                      setDefaultUnit(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="pack">pack</option>
                    <option value="bag">bag</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-[#172B21] sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={outOfStockAlert}
                    onChange={(e) => {
                      setOutOfStockAlert(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded border-[#C5E0CE] text-[#163B2B]"
                  />
                  Highlight out-of-stock products in catalogue
                </label>
              </div>
            )}

            {activeCat === 'financial' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Default Payment Method
                  </label>
                  <select
                    value={defaultPaymentMethod}
                    onChange={(e) => {
                      setDefaultPaymentMethod(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Default Expense Category
                  </label>
                  <select
                    value={defaultExpenseCategory}
                    onChange={(e) => {
                      setDefaultExpenseCategory(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="Other">Other</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Shop Rent">Shop Rent</option>
                  </select>
                </div>
              </div>
            )}

            {activeCat === 'users' && (
              <div className="rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5] p-5 text-sm text-[#46574D]">
                <p className="font-semibold text-[#172B21]">
                  Multi-user Staff Access (Not Yet Enabled)
                </p>
                <p className="mt-1 text-xs text-[#78877D]">
                  Role-based staff invitations and server-side permissions require Supabase Auth and
                  RLS role configuration. Currently operating as single-owner workspace ({ownerName}
                  ).
                </p>
              </div>
            )}

            {activeCat === 'notifications' && (
              <div className="space-y-3">
                <label className="flex items-center justify-between rounded-[8px] border border-[#E3EAE4] p-3.5 text-sm text-[#172B21]">
                  <span>In-app low-stock alerts</span>
                  <input
                    type="checkbox"
                    checked={notifyLowStock}
                    onChange={(e) => {
                      setNotifyLowStock(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded border-[#C5E0CE] text-[#163B2B]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-[8px] border border-[#E3EAE4] p-3.5 text-sm text-[#172B21]">
                  <span>Purchase receiving reminders</span>
                  <input
                    type="checkbox"
                    checked={notifyReceiving}
                    onChange={(e) => {
                      setNotifyReceiving(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded border-[#C5E0CE] text-[#163B2B]"
                  />
                </label>
              </div>
            )}

            {activeCat === 'app' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">Date Format</label>
                  <select
                    value={dateFormat}
                    onChange={(e) => {
                      setDateFormat(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">Table Density</label>
                  <select
                    value={tableDensity}
                    onChange={(e) => {
                      setTableDensity(e.target.value as 'Comfortable' | 'Compact');
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="Comfortable">Comfortable</option>
                    <option value="Compact">Compact</option>
                  </select>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Default Landing Page
                  </label>
                  <select
                    value={defaultLanding}
                    onChange={(e) => {
                      setDefaultLanding(e.target.value);
                      markDirty();
                    }}
                    className={inputCls}
                  >
                    <option value="/dashboard">Dashboard</option>
                    <option value="/sales">Sales &amp; Billing</option>
                    <option value="/products">Products</option>
                  </select>
                </div>
              </div>
            )}

            {activeCat !== 'users' && (
              <div className="flex justify-end gap-2 border-t border-[#E3EAE4] pt-4">
                {isDirty && (
                  <Button type="button" variant="secondary" onClick={handleCancel}>
                    Cancel
                  </Button>
                )}
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
