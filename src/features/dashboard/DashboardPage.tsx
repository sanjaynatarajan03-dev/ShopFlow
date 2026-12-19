import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  IndianRupee,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DASHBOARD_SALES_CHART, INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

const lowStockProducts = INITIAL_PRODUCTS.filter((p) => p.currentStock <= p.reorderThreshold);

const recentSales = [
  {
    id: 'INV-2026-108',
    customer: 'Walk-in Customer',
    amount: 1420,
    status: 'Paid',
    time: '10:45 AM',
  },
  {
    id: 'INV-2026-107',
    customer: 'Meera Deshmukh',
    amount: 2850,
    status: 'Paid',
    time: '09:30 AM',
  },
  {
    id: 'INV-2026-106',
    customer: 'Anil Kulkarni',
    amount: 940,
    status: 'Partial',
    time: 'Yesterday',
  },
];

const recentPurchases = [
  { id: 'PO-2026-041', supplier: 'Metro Cash & Carry', amount: 18400, status: 'Partial' },
  { id: 'PO-2026-040', supplier: 'Hindustan Distributors', amount: 12650, status: 'Received' },
  { id: 'PO-2026-039', supplier: 'Amul Dairy Depot', amount: 6200, status: 'Received' },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const hasAlerts = lowStockProducts.length > 0;
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${getGreeting()}, Rajesh`}
        description={`Here's what's happening in your business today · ${todayLabel}`}
        actions={
          <>
            <Link to="/sales">
              <Button variant="ticket" size="md">
                <Plus className="h-4 w-4" />
                Create Sale
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="secondary" size="md">
                Add Product
              </Button>
            </Link>
          </>
        }
      />

      {/* Distinctive KPI Section */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 — Total Sales (Deep Evergreen Surface) */}
        <div className="rounded-[12px] border border-[#263B32] bg-[#263B32] p-5 text-white shadow-[0_2px_6px_rgba(23,43,33,0.12)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#C5E0CE] uppercase">
              Total Sales (7d)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/10 text-[#E5F1E8]">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-[28px] leading-tight font-bold tracking-tight text-white">
            {formatINR(153800)}
          </p>
          <p className="mt-2 inline-flex items-center text-xs font-medium text-[#C5E0CE]">
            <ArrowUpRight className="mr-1 h-3.5 w-3.5 text-[#4ADE80]" />
            +12.4% from last week
          </p>
        </div>

        {/* KPI 2 — Transactions (Compact White Surface) */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Transactions
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F5F8F5] text-[#46574D]">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-[28px] leading-tight font-bold tracking-tight text-[#172B21]">
            184
          </p>
          <p className="mt-2 text-xs text-[#78877D]">26 bills today</p>
        </Card>

        {/* KPI 3 — Active Products (Mint Icon Accent) */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Active Products
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#E5F1E8] text-[#2F6B4F]">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-[28px] leading-tight font-bold tracking-tight text-[#172B21]">
            {INITIAL_PRODUCTS.length}
          </p>
          <p className="mt-2 text-xs text-[#78877D]">Across 4 categories</p>
        </Card>

        {/* KPI 4 — Low Stock Alerts (Dedicated Warning Treatment) */}
        <div
          className={
            hasAlerts
              ? 'rounded-[12px] border border-[#F3D79B] bg-[#FEF6E7] p-5 text-[#172B21]'
              : 'rounded-[12px] border border-[#E3EAE4] bg-white p-5 text-[#172B21]'
          }
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold tracking-wide uppercase ${
                hasAlerts ? 'text-[#C18425]' : 'text-[#78877D]'
              }`}
            >
              Low-Stock Alerts
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-[8px] ${
                hasAlerts ? 'bg-[#C18425]/15 text-[#C18425]' : 'bg-[#F5F8F5] text-[#78877D]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-[28px] leading-tight font-bold tracking-tight text-[#172B21]">
            {lowStockProducts.length}
          </p>
          <Link
            to="/products"
            className="mt-2 inline-block text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline"
          >
            Review inventory
          </Link>
        </div>
      </div>

      {/* Weekly Sales Overview & Low-Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-[18px] font-semibold text-[#172B21]">
                Weekly Sales Overview
              </h2>
              <p className="mt-0.5 text-xs text-[#78877D]">Daily revenue for the past 7 days</p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline"
            >
              View Reports
            </Link>
          </div>

          {DASHBOARD_SALES_CHART.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-[8px] border border-dashed border-[#E3EAE4] bg-[#F5F8F5] text-sm text-[#78877D]">
              No sales data available for this period.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DASHBOARD_SALES_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3EAE4" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#78877D' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#78877D' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(229, 241, 232, 0.55)' }}
                    formatter={(value: number) => [formatINR(value), 'Sales']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      borderColor: '#C5E0CE',
                      color: '#172B21',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(23, 43, 33, 0.08)',
                    }}
                    itemStyle={{ color: '#263B32', fontWeight: 600 }}
                    labelStyle={{ color: '#78877D', marginBottom: '2px' }}
                  />
                  <Bar
                    dataKey="sales"
                    fill="#2F6B4F"
                    radius={[6, 6, 0, 0]}
                    animationDuration={500}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-[18px] font-semibold text-[#172B21]">
              Low-Stock Alerts
            </h2>
            <Link
              to="/products"
              className="text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline"
            >
              View Inventory
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-[8px] border border-dashed border-[#E3EAE4] bg-[#F5F8F5] text-sm text-[#78877D]">
              All products are above reorder levels.
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((item) => {
                const isCritical = item.currentStock <= Math.floor(item.reorderThreshold / 2);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5]/60 p-3 transition-colors hover:border-[#C5E0CE] hover:bg-[#E5F1E8]/40"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-medium text-[#172B21]">{item.name}</p>
                      <p className="mt-0.5 text-xs text-[#78877D]">
                        Reorder at {item.reorderThreshold} {item.unit}
                      </p>
                    </div>
                    <Badge variant={isCritical ? 'danger' : 'warning'}>
                      <span className="font-mono-num">
                        {item.currentStock} {item.unit}
                      </span>
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sales & Recent Purchases */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-[18px] font-semibold text-[#172B21]">Recent Sales</h2>
            <Link
              to="/sales"
              className="text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E3EAE4]">
            {recentSales.map((sale) => (
              <div
                key={sale.id}
                className="flex min-h-[52px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:bg-[#F5F8F5]/70"
              >
                <div className="min-w-0">
                  <p className="font-mono-num truncate text-sm font-medium text-[#172B21]">
                    {sale.id}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#78877D]">
                    {sale.customer} · {sale.time}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono-num font-semibold text-[#172B21]">
                    {formatINR(sale.amount)}
                  </p>
                  <Badge variant={sale.status === 'Paid' ? 'success' : 'warning'}>
                    {sale.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-[18px] font-semibold text-[#172B21]">
              Recent Purchases
            </h2>
            <Link
              to="/purchases"
              className="text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E3EAE4]">
            {recentPurchases.map((po) => (
              <div
                key={po.id}
                className="flex min-h-[52px] items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:bg-[#F5F8F5]/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ShoppingBag className="h-4 w-4 shrink-0 text-[#2F6B4F]" />
                  <div className="min-w-0">
                    <p className="font-mono-num truncate text-sm font-medium text-[#172B21]">
                      {po.id}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#78877D]">{po.supplier}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono-num font-semibold text-[#172B21]">
                    {formatINR(po.amount)}
                  </p>
                  <Badge variant={po.status === 'Received' ? 'success' : 'warning'}>
                    {po.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
