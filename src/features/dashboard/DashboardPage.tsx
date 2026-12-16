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
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DASHBOARD_SALES_CHART, INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

const lowStockProducts = INITIAL_PRODUCTS.filter(
  (p) => p.currentStock <= p.reorderThreshold,
);

const recentSales = [
  { id: 'INV-2026-108', customer: 'Walk-in Customer', amount: 1420, status: 'Paid', time: '10:45 AM' },
  { id: 'INV-2026-107', customer: 'Meera Deshmukh', amount: 2850, status: 'Paid', time: '09:30 AM' },
  { id: 'INV-2026-106', customer: 'Anil Kulkarni', amount: 940, status: 'Partial', time: 'Yesterday' },
];

const recentPurchases = [
  { id: 'PO-2026-041', supplier: 'Metro Cash & Carry', amount: 18400, status: 'Partial' },
  { id: 'PO-2026-040', supplier: 'Hindustan Distributors', amount: 12650, status: 'Received' },
  { id: 'PO-2026-039', supplier: 'Amul Dairy Depot', amount: 6200, status: 'Received' },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back, Rajesh"
        description="Here is a quick overview of Shree Ganesh Kirana & General Store today."
        actions={
          <>
            <Link to="/sales">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                New Sale
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" size="sm">
                Add Product
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#475569]">Total Sales (7d)</span>
            <IndianRupee className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#0F172A]">{formatINR(153800)}</p>
          <p className="mt-1 inline-flex items-center text-xs font-medium text-[#16A34A]">
            <ArrowUpRight className="mr-0.5 h-3.5 w-3.5" />
            +12.4% from last week
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#475569]">Transactions</span>
            <Receipt className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#0F172A]">184</p>
          <p className="mt-1 text-xs text-[#64748B]">26 bills today</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#475569]">Active Products</span>
            <Package className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#0F172A]">{INITIAL_PRODUCTS.length}</p>
          <p className="mt-1 text-xs text-[#64748B]">Across 4 categories</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#475569]">Low-Stock Alerts</span>
            <AlertTriangle className="h-4 w-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#0F172A]">{lowStockProducts.length}</p>
          <Link to="/inventory" className="mt-1 inline-block text-xs font-medium text-[#2563EB] hover:underline">
            Review inventory
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Weekly Sales Overview</h2>
              <p className="text-xs text-[#64748B]">Daily revenue for the past 7 days</p>
            </div>
            <Link to="/reports" className="text-xs font-medium text-[#2563EB] hover:underline">
              View Reports
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DASHBOARD_SALES_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => [formatINR(value), 'Sales']}
                  contentStyle={{ borderRadius: '8px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">Low-Stock Alerts</h2>
            <Badge variant="warning">{lowStockProducts.length} items</Badge>
          </div>
          <div className="space-y-3">
            {lowStockProducts.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-[8px] border border-[#E2E8F0] p-3"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-medium text-[#0F172A]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">
                    Reorder at {item.reorderThreshold} {item.unit}
                  </p>
                </div>
                <Badge variant="danger">
                  {item.currentStock} {item.unit}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">Recent Sales</h2>
            <Link to="/sales" className="text-xs font-medium text-[#2563EB] hover:underline">
              All Sales
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-[#0F172A]">{sale.id}</p>
                  <p className="text-xs text-[#64748B]">
                    {sale.customer} · {sale.time}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-[#0F172A]">{formatINR(sale.amount)}</p>
                  <Badge variant={sale.status === 'Paid' ? 'success' : 'warning'}>
                    {sale.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">Recent Purchases</h2>
            <Link to="/purchases" className="text-xs font-medium text-[#2563EB] hover:underline">
              All Purchases
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentPurchases.map((po) => (
              <div key={po.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4 w-4 text-[#64748B]" />
                  <div>
                    <p className="font-medium text-[#0F172A]">{po.id}</p>
                    <p className="text-xs text-[#64748B]">{po.supplier}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-[#0F172A]">{formatINR(po.amount)}</p>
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
