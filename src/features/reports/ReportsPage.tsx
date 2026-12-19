import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Lightbulb,
  Package,
  RefreshCw,
  Search,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DASHBOARD_SALES_CHART, INITIAL_PRODUCTS, formatINR } from '@/data/mockData';
import {
  SYSTEM_CATEGORIES,
  classifyProduct,
} from '@/features/products/services/categoryClassifier';
import { generateBusinessInsights, type ProductPerformanceRow } from './services/insightEngine';

type ReportSection = 'overview' | 'profitability' | 'products' | 'sales' | 'expenses' | 'inventory';

const EXPENSE_BREAKDOWN = [
  { category: 'Electricity', amount: 3450 },
  { category: 'Transportation', amount: 850 },
  { category: 'Other', amount: 480 },
];

export function ReportsPage() {
  const [section, setSection] = useState<ReportSection>('overview');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-16');
  const [trendGranularity, setTrendGranularity] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('all');

  const productRows = useMemo<ProductPerformanceRow[]>(() => {
    return INITIAL_PRODUCTS.map((p, idx) => {
      const unitsSold = Math.max(4, 32 - idx * 4);
      const netSales = unitsSold * p.sellingPrice;
      const cogs = unitsSold * p.purchasePrice;
      const grossProfit = netSales - cogs;
      const marginPercent = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
      return {
        product: {
          ...p,
          categoryId: classifyProduct(p.name, 'default').categoryId,
        },
        unitsSold,
        netSales,
        cogs,
        grossProfit,
        marginPercent,
      };
    });
  }, []);

  const grossSales = useMemo(() => productRows.reduce((s, r) => s + r.netSales, 0), [productRows]);
  const discounts = 450;
  const salesReturns = 403;
  const netSales = Math.max(0, grossSales - discounts - salesReturns);
  const totalCogs = useMemo(() => productRows.reduce((s, r) => s + r.cogs, 0), [productRows]);
  const grossProfit = netSales - totalCogs;
  const grossMarginPct = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
  const operatingExpenses = useMemo(() => EXPENSE_BREAKDOWN.reduce((s, e) => s + e.amount, 0), []);
  const netOperatingResult = grossProfit - operatingExpenses;

  const insights = useMemo(
    () => generateBusinessInsights(productRows, operatingExpenses, netSales),
    [productRows, operatingExpenses, netSales],
  );

  const profitTrendData = useMemo(
    () =>
      DASHBOARD_SALES_CHART.map((d) => ({
        label: d.day,
        netSales: d.sales,
        grossProfit: Math.round(d.sales * (grossMarginPct / 100)),
        expenses: Math.round(operatingExpenses / 7),
      })),
    [grossMarginPct, operatingExpenses],
  );

  const filteredProductRows = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return productRows.filter((r) => {
      if (q && !r.product.name.toLowerCase().includes(q)) return false;
      if (productCategory !== 'all' && r.product.categoryId !== productCategory) return false;
      return true;
    });
  }, [productRows, productSearch, productCategory]);

  const totalInventoryValue = useMemo(
    () =>
      productRows.reduce(
        (s, r) => s + Math.max(0, r.product.currentStock) * r.product.purchasePrice,
        0,
      ),
    [productRows],
  );

  const topProfitProduct = useMemo(
    () => [...productRows].sort((a, b) => b.grossProfit - a.grossProfit)[0],
    [productRows],
  );

  const navItems: { id: ReportSection; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'profitability', label: 'Profitability', icon: TrendingUp },
    { id: 'products', label: 'Product Performance', icon: Package },
    { id: 'sales', label: 'Sales & Customers', icon: ShoppingCart },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'inventory', label: 'Inventory Performance', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Insights"
        description="Understand your shop's performance, discover opportunities and make better business decisions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
            />
            <Button variant="secondary" size="sm" onClick={() => setSection('overview')}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Segmented Navigation */}
      <div
        className="flex flex-wrap gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1"
        role="tablist"
        aria-label="Business Insights sections"
      >
        {navItems.map((tab) => {
          const Icon = tab.icon;
          const isActive = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 rounded-[6px] px-3.5 py-2 text-xs font-medium transition-all duration-150 sm:text-sm ${
                isActive
                  ? 'bg-[#163B2B] text-white shadow-xs'
                  : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[12px] border border-[#163B2B] bg-[#163B2B] p-5 text-white">
              <span className="text-xs font-semibold tracking-wide text-[#C5E0CE] uppercase">
                Net Sales
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold">{formatINR(netSales)}</p>
              <p className="mt-1 text-xs text-[#C5E0CE]">Gross: {formatINR(grossSales)}</p>
            </div>

            <div className="rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8] p-5 text-[#163B2B]">
              <span className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
                Gross Profit
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold">{formatINR(grossProfit)}</p>
              <p className="font-mono-num mt-1 text-xs font-semibold text-[#2F6B4F]">
                Margin: {grossMarginPct.toFixed(1)}%
              </p>
            </div>

            <Card className="p-5">
              <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Operating Expenses
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">
                {formatINR(operatingExpenses)}
              </p>
              <p className="mt-1 text-xs text-[#78877D]">Electricity, transport &amp; other</p>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Net Operating Result
              </span>
              <p
                className={`font-mono-num mt-2 text-2xl font-bold ${
                  netOperatingResult >= 0 ? 'text-[#24834A]' : 'text-[#C74747]'
                }`}
              >
                {formatINR(netOperatingResult)}
              </p>
              <p className="mt-1 text-xs text-[#78877D]">Gross Profit − Operating Expenses</p>
            </Card>
          </div>

          {/* Opportunities & Warnings */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#D66A45]" />
              <h2 className="font-heading text-base font-semibold text-[#172B21]">
                Opportunities &amp; Warnings
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {insights.map((ins) => (
                <div
                  key={ins.id}
                  className="rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        ins.type === 'Warning'
                          ? 'warning'
                          : ins.type === 'Opportunity'
                            ? 'success'
                            : 'neutral'
                      }
                    >
                      {ins.type}
                    </Badge>
                    <span className="font-mono-num text-xs font-semibold text-[#163B2B]">
                      {ins.metric}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#172B21]">{ins.title}</p>
                  <p className="mt-1 text-xs text-[#46574D]">{ins.explanation}</p>
                  <p className="mt-2 text-xs font-medium text-[#2F6B4F]">
                    Recommendation: {ins.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold text-[#172B21]">
                  Profitability Trend
                </h2>
                <div className="inline-flex gap-1 rounded-[6px] border border-[#E3EAE4] bg-[#F5F8F5] p-0.5 text-xs">
                  {(['Daily', 'Weekly', 'Monthly'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setTrendGranularity(g)}
                      className={`rounded px-2.5 py-1 font-medium ${
                        trendGranularity === g
                          ? 'bg-[#163B2B] text-white'
                          : 'text-[#46574D] hover:text-[#172B21]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={profitTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3EAE4" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#78877D' }}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 12, fill: '#78877D' }} axisLine={false} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Line
                      type="monotone"
                      dataKey="grossProfit"
                      name="Gross Profit"
                      stroke="#163B2B"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-heading mb-4 text-base font-semibold text-[#172B21]">
                Net Sales vs Operating Expenses
              </h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={profitTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3EAE4" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#78877D' }}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 12, fill: '#78877D' }} axisLine={false} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Bar dataKey="netSales" name="Net Sales" fill="#2F6B4F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#D66A45" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 2. PROFITABILITY */}
      {section === 'profitability' && (
        <Card className="p-6">
          <h2 className="font-heading mb-4 text-lg font-semibold text-[#172B21]">
            Profitability Breakdown
          </h2>
          <div className="divide-y divide-[#E3EAE4] text-sm">
            {[
              { label: 'Gross Sales', value: formatINR(grossSales) },
              { label: 'Discounts', value: `-${formatINR(discounts)}` },
              { label: 'Sales Returns', value: `-${formatINR(salesReturns)}` },
              { label: 'Net Sales', value: formatINR(netSales), bold: true },
              { label: 'Cost of Goods Sold (COGS)', value: `-${formatINR(totalCogs)}` },
              { label: 'Gross Profit', value: formatINR(grossProfit), bold: true },
              { label: 'Gross Profit Margin', value: `${grossMarginPct.toFixed(1)}%`, bold: true },
              { label: 'Operating Expenses', value: `-${formatINR(operatingExpenses)}` },
              { label: 'Net Operating Result', value: formatINR(netOperatingResult), bold: true },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-3">
                <span className={row.bold ? 'font-semibold text-[#172B21]' : 'text-[#46574D]'}>
                  {row.label}
                </span>
                <span
                  className={`font-mono-num ${
                    row.bold ? 'font-bold text-[#163B2B]' : 'text-[#172B21]'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 3. PRODUCT PERFORMANCE */}
      {section === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm"
              />
            </div>
            <select
              value={productCategory}
              onChange={(e) => setProductCategory(e.target.value)}
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium"
            >
              <option value="all">All Categories</option>
              {SYSTEM_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold text-[#78877D] uppercase">
                    <th className="px-5 py-3">Product</th>
                    <th className="px-4 py-3 text-right">Units Sold</th>
                    <th className="px-4 py-3 text-right">Net Sales</th>
                    <th className="px-4 py-3 text-right">Gross Profit</th>
                    <th className="px-4 py-3 text-right">Margin</th>
                    <th className="px-5 py-3 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAE4]">
                  {filteredProductRows.map((row) => (
                    <tr key={row.product.id} className="hover:bg-[#F5F8F5]/70">
                      <td className="px-5 py-3 font-medium text-[#172B21]">{row.product.name}</td>
                      <td className="font-mono-num px-4 py-3 text-right">{row.unitsSold}</td>
                      <td className="font-mono-num px-4 py-3 text-right">
                        {formatINR(row.netSales)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right font-semibold text-[#163B2B]">
                        {formatINR(row.grossProfit)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right">
                        <Badge variant={row.marginPercent >= 15 ? 'success' : 'warning'}>
                          {row.marginPercent.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="font-mono-num px-5 py-3 text-right text-[#78877D]">
                        {row.product.currentStock} {row.product.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. SALES & CUSTOMERS */}
      {section === 'sales' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <span className="text-xs font-semibold text-[#78877D] uppercase">
              Total Transactions
            </span>
            <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">184</p>
          </Card>
          <Card className="p-5">
            <span className="text-xs font-semibold text-[#78877D] uppercase">
              Average Bill Value
            </span>
            <p className="font-mono-num mt-2 text-2xl font-bold text-[#163B2B]">
              {formatINR(Math.round(netSales / 184))}
            </p>
          </Card>
          <Card className="p-5">
            <span className="text-xs font-semibold text-[#78877D] uppercase">
              Top Profit Product
            </span>
            <p className="mt-2 truncate text-sm font-semibold text-[#172B21]">
              {topProfitProduct?.product.name ?? '—'}
            </p>
          </Card>
        </div>
      )}

      {/* 5. EXPENSES */}
      {section === 'expenses' && (
        <Card className="p-6">
          <h2 className="font-heading mb-4 text-base font-semibold text-[#172B21]">
            Operating Expenses by Category
          </h2>
          <div className="space-y-3">
            {EXPENSE_BREAKDOWN.map((item) => {
              const pct = Math.round((item.amount / operatingExpenses) * 100);
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-[#172B21]">{item.category}</span>
                    <span className="font-mono-num font-semibold text-[#46574D]">
                      {formatINR(item.amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F8F5]">
                    <div
                      className="h-full rounded-full bg-[#2F6B4F]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 6. INVENTORY PERFORMANCE */}
      {section === 'inventory' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <span className="text-xs font-semibold text-[#78877D] uppercase">
              Estimated Stock Value at Cost
            </span>
            <p className="font-mono-num mt-2 text-2xl font-bold text-[#163B2B]">
              {formatINR(totalInventoryValue)}
            </p>
          </Card>
          <Card className="p-5">
            <span className="text-xs font-semibold text-[#78877D] uppercase">
              Low-Stock Items Requiring Attention
            </span>
            <p className="font-mono-num mt-2 text-2xl font-bold text-[#C18425]">
              {
                productRows.filter((r) => r.product.currentStock <= r.product.reorderThreshold)
                  .length
              }
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
