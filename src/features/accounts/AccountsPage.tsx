import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Eye,
  IndianRupee,
  LayoutGrid,
  Pencil,
  Plus,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { formatINR } from '@/data/mockData';

type AccountsTab = 'overview' | 'expenses' | 'transactions' | 'reports';
type TxFilter = 'all' | 'in' | 'out' | 'Sales' | 'Purchases' | 'Expenses' | 'Refunds';

interface ExpenseRecord {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  paidTo?: string;
  notes?: string;
}

interface TransactionRecord {
  id: string;
  date: string;
  reference: string;
  description: string;
  source: 'Sales' | 'Purchases' | 'Expenses' | 'Refunds';
  direction: 'in' | 'out';
  method: string;
  amount: number;
  status: 'Completed' | 'Pending';
}

const EXPENSE_CATEGORIES = [
  'Shop Rent',
  'Electricity',
  'Water',
  'Staff Salary',
  'Transportation',
  'Maintenance',
  'Packaging',
  'Internet and Telephone',
  'Cleaning',
  'Other',
];

const initialExpenses: ExpenseRecord[] = [
  {
    id: 'EXP-01',
    title: 'Shop Electricity Bill',
    category: 'Electricity',
    amount: 3450,
    date: '2026-12-15',
    paymentMethod: 'UPI',
    paidTo: 'MSEDCL',
  },
  {
    id: 'EXP-02',
    title: 'Staff Tea & Snacks',
    category: 'Other',
    amount: 480,
    date: '2026-12-16',
    paymentMethod: 'Cash',
  },
  {
    id: 'EXP-03',
    title: 'Local Delivery Tempo',
    category: 'Transportation',
    amount: 850,
    date: '2026-12-14',
    paymentMethod: 'Cash',
  },
];

const basePayments: TransactionRecord[] = [
  {
    id: 'PAY-9012',
    date: '2026-12-16',
    reference: 'INV-2026-108',
    description: 'Walk-in Customer Sale',
    source: 'Sales',
    direction: 'in',
    method: 'UPI',
    amount: 1420,
    status: 'Completed',
  },
  {
    id: 'PAY-9011',
    date: '2026-12-16',
    reference: 'PO-2026-041',
    description: 'Metro Cash & Carry Payment',
    source: 'Purchases',
    direction: 'out',
    method: 'Bank Transfer',
    amount: 10000,
    status: 'Completed',
  },
  {
    id: 'PAY-9010',
    date: '2026-12-15',
    reference: 'INV-2026-106',
    description: 'Anil Kulkarni Partial Payment',
    source: 'Sales',
    direction: 'in',
    method: 'Cash',
    amount: 500,
    status: 'Pending',
  },
  {
    id: 'REF-012',
    date: '2026-12-16',
    reference: 'SR-2026-012',
    description: 'Meera Deshmukh Return Refund',
    source: 'Refunds',
    direction: 'out',
    method: 'Cash',
    amount: 285,
    status: 'Completed',
  },
];

export function AccountsPage() {
  const [activeTab, setActiveTab] = useState<AccountsTab>('overview');
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Overview date filter
  const [dateRange, setDateRange] = useState<'all' | '7d' | 'today'>('all');

  // Expenses filters & modal
  const [expSearch, setExpSearch] = useState('');
  const [expCategory, setExpCategory] = useState('all');
  const [expSort, setExpSort] = useState<'date_desc' | 'amount_desc'>('date_desc');
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [expTitle, setExpTitle] = useState('');
  const [expCatInput, setExpCatInput] = useState(EXPENSE_CATEGORIES[0]);
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [expMethod, setExpMethod] = useState('UPI');
  const [expPaidTo, setExpPaidTo] = useState('');

  // Transactions filters & modal
  const [txFilter, setTxFilter] = useState<TxFilter>('all');
  const [txSearch, setTxSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);

  // Combine basePayments + expenses into unified transactions
  const allTransactions = useMemo<TransactionRecord[]>(() => {
    const expTxs: TransactionRecord[] = expenses.map((e) => ({
      id: e.id,
      date: e.date,
      reference: e.id,
      description: `${e.title} (${e.category})`,
      source: 'Expenses',
      direction: 'out',
      method: e.paymentMethod,
      amount: e.amount,
      status: 'Completed',
    }));
    return [...basePayments, ...expTxs].sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses]);

  const totalSalesIn = useMemo(
    () => allTransactions.filter((t) => t.source === 'Sales').reduce((s, t) => s + t.amount, 0),
    [allTransactions],
  );
  const totalExpensesOut = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const purchaseSpendingOut = useMemo(
    () => allTransactions.filter((t) => t.source === 'Purchases').reduce((s, t) => s + t.amount, 0),
    [allTransactions],
  );
  const totalIn = useMemo(
    () => allTransactions.filter((t) => t.direction === 'in').reduce((s, t) => s + t.amount, 0),
    [allTransactions],
  );
  const totalOut = useMemo(
    () => allTransactions.filter((t) => t.direction === 'out').reduce((s, t) => s + t.amount, 0),
    [allTransactions],
  );
  const netCashFlow = totalIn - totalOut;

  const cashFlowChartData = useMemo(() => {
    const byDate = new Map<string, { date: string; incoming: number; outgoing: number }>();
    for (const t of allTransactions) {
      const entry = byDate.get(t.date) ?? { date: t.date, incoming: 0, outgoing: 0 };
      if (t.direction === 'in') entry.incoming += t.amount;
      else entry.outgoing += t.amount;
      byDate.set(t.date, entry);
    }
    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [allTransactions]);

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const q = expSearch.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (q && !e.title.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) {
          return false;
        }
        if (expCategory !== 'all' && e.category !== expCategory) return false;
        return true;
      })
      .sort((a, b) =>
        expSort === 'amount_desc' ? b.amount - a.amount : b.date.localeCompare(a.date),
      );
  }, [expenses, expSearch, expCategory, expSort]);

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return allTransactions.filter((t) => {
      if (txFilter === 'in' && t.direction !== 'in') return false;
      if (txFilter === 'out' && t.direction !== 'out') return false;
      if (
        (txFilter === 'Sales' ||
          txFilter === 'Purchases' ||
          txFilter === 'Expenses' ||
          txFilter === 'Refunds') &&
        t.source !== txFilter
      ) {
        return false;
      }
      if (q && !t.reference.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allTransactions, txFilter, txSearch]);

  const openExpenseModal = (exp?: ExpenseRecord) => {
    if (exp) {
      setEditingExpense(exp);
      setExpTitle(exp.title);
      setExpCatInput(exp.category);
      setExpAmount(String(exp.amount));
      setExpDate(exp.date);
      setExpMethod(exp.paymentMethod);
      setExpPaidTo(exp.paidTo ?? '');
    } else {
      setEditingExpense(null);
      setExpTitle('');
      setExpCatInput(EXPENSE_CATEGORIES[0]);
      setExpAmount('');
      setExpDate(new Date().toISOString().slice(0, 10));
      setExpMethod('UPI');
      setExpPaidTo('');
    }
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = Number(expAmount);
    if (!expTitle.trim() || !numAmt || numAmt <= 0) {
      setNotice({ type: 'error', message: 'Enter a valid expense title and amount.' });
      return;
    }
    if (editingExpense) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingExpense.id
            ? {
                ...item,
                title: expTitle.trim(),
                category: expCatInput,
                amount: numAmt,
                date: expDate,
                paymentMethod: expMethod,
                paidTo: expPaidTo.trim() || undefined,
              }
            : item,
        ),
      );
      setNotice({ type: 'success', message: 'Preview: Expense updated.' });
    } else {
      const created: ExpenseRecord = {
        id: `EXP-0${expenses.length + 1}`,
        title: expTitle.trim(),
        category: expCatInput,
        amount: numAmt,
        date: expDate,
        paymentMethod: expMethod,
        paidTo: expPaidTo.trim() || undefined,
      };
      setExpenses((prev) => [created, ...prev]);
      setNotice({ type: 'success', message: `Preview: Expense "${created.title}" recorded.` });
    }
    setExpenseModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        description="Monitor your shop's finances, expenses and cash flow."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as 'all' | '7d' | 'today')}
              aria-label="Select date range"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21]"
            >
              <option value="all">All Recorded</option>
              <option value="7d">Last 7 Days</option>
              <option value="today">Today</option>
            </select>
            <Button variant="primary" onClick={() => openExpenseModal()}>
              <Plus className="h-4 w-4" />
              Add Expense
            </Button>
          </div>
        }
      />

      {/* Segmented Navigation */}
      <div
        className="inline-flex w-full flex-wrap gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1 sm:w-auto"
        role="tablist"
        aria-label="Accounts sections"
      >
        {[
          { id: 'overview' as const, label: 'Overview', icon: LayoutGrid },
          { id: 'expenses' as const, label: 'Expenses', icon: Wallet },
          { id: 'transactions' as const, label: 'Transactions', icon: Receipt },
          { id: 'reports' as const, label: 'Reports', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-all duration-150 sm:flex-initial ${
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

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[12px] border border-[#163B2B] bg-[#163B2B] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#C5E0CE] uppercase">
                  Total Sales In
                </span>
                <IndianRupee className="h-4 w-4 text-[#E5F1E8]" />
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold">{formatINR(totalSalesIn)}</p>
            </div>

            <div className="rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8] p-5 text-[#163B2B]">
              <span className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
                Total Expenses
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold">{formatINR(totalExpensesOut)}</p>
            </div>

            <Card className="p-5">
              <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Purchase Spending
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">
                {formatINR(purchaseSpendingOut)}
              </p>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Net Cash Flow
              </span>
              <p
                className={`font-mono-num mt-2 text-2xl font-bold ${
                  netCashFlow >= 0 ? 'text-[#24834A]' : 'text-[#C74747]'
                }`}
              >
                {formatINR(netCashFlow)}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <h2 className="font-heading mb-4 text-base font-semibold text-[#172B21]">
                Cash Flow Trend
              </h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cashFlowChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3EAE4" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12, fill: '#78877D' }}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 12, fill: '#78877D' }} axisLine={false} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Bar dataKey="incoming" name="Money In" fill="#2F6B4F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="outgoing" name="Money Out" fill="#D66A45" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-heading mb-4 text-base font-semibold text-[#172B21]">
                Expense Distribution
              </h2>
              <div className="space-y-3">
                {expenseByCategory.map((item) => {
                  const pct =
                    totalExpensesOut > 0 ? Math.round((item.amount / totalExpensesOut) * 100) : 0;
                  return (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#172B21]">{item.category}</span>
                        <span className="font-mono-num text-[#46574D]">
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
          </div>
        </div>
      )}

      {/* 2. EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={expSearch}
                onChange={(e) => setExpSearch(e.target.value)}
                placeholder="Search expenses..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                aria-label="Filter expenses by category"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium"
              >
                <option value="all">All Categories</option>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={expSort}
                onChange={(e) => setExpSort(e.target.value as 'date_desc' | 'amount_desc')}
                aria-label="Sort expenses"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium"
              >
                <option value="date_desc">Newest First</option>
                <option value="amount_desc">Highest Amount</option>
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold text-[#78877D] uppercase">
                    <th className="px-5 py-3">Expense</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAE4]">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-[#F5F8F5]/70">
                      <td className="px-5 py-3.5 text-sm font-semibold text-[#172B21]">
                        {exp.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#46574D]">
                        {exp.category}
                      </td>
                      <td className="font-mono-num px-4 py-3.5 text-xs text-[#78877D]">
                        {exp.date}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#46574D]">{exp.paymentMethod}</td>
                      <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold text-[#172B21]">
                        {formatINR(exp.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button variant="ghost" size="sm" onClick={() => openExpenseModal(exp)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search by reference or description..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21]"
              />
            </div>
            <select
              value={txFilter}
              onChange={(e) => setTxFilter(e.target.value as TxFilter)}
              aria-label="Filter transactions"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium"
            >
              <option value="all">All Transactions</option>
              <option value="in">Money In</option>
              <option value="out">Money Out</option>
              <option value="Sales">Sales</option>
              <option value="Purchases">Purchases</option>
              <option value="Expenses">Expenses</option>
              <option value="Refunds">Refunds</option>
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-6 w-6" />}
              title="No transactions found"
              description="Try clearing your search or filter selection."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold text-[#78877D] uppercase">
                      <th className="px-5 py-3">Date</th>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Source</th>
                      <th className="px-4 py-3">Direction</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#F5F8F5]/70">
                        <td className="font-mono-num px-5 py-3.5 text-xs text-[#78877D]">
                          {tx.date}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-xs font-semibold text-[#172B21]">
                          {tx.reference}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[#46574D]">{tx.description}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-[#46574D]">
                          {tx.source}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={tx.direction === 'in' ? 'success' : 'danger'}>
                            {tx.direction === 'in' ? (
                              <ArrowUpRight className="mr-1 h-3 w-3" />
                            ) : (
                              <ArrowDownLeft className="mr-1 h-3 w-3" />
                            )}
                            {tx.direction === 'in' ? 'Money In' : 'Money Out'}
                          </Badge>
                        </td>
                        <td
                          className={`font-mono-num px-4 py-3.5 text-right text-sm font-semibold ${
                            tx.direction === 'in' ? 'text-[#24834A]' : 'text-[#C74747]'
                          }`}
                        >
                          {tx.direction === 'in' ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedTx(tx)}>
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. REPORTS */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              Cash Flow Summary
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#46574D]">Recorded Incoming Payments</span>
                <span className="font-mono-num font-semibold text-[#24834A]">
                  {formatINR(totalIn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#46574D]">Recorded Outgoing Payments</span>
                <span className="font-mono-num font-semibold text-[#C74747]">
                  {formatINR(totalOut)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E3EAE4] pt-2.5 font-bold text-[#172B21]">
                <span>Net Cash Movement</span>
                <span className="font-mono-num">{formatINR(netCashFlow)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              Sales &amp; Supplier Payment Summary
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#46574D]">Sales Payment Collections</span>
                <span className="font-mono-num font-semibold text-[#172B21]">
                  {formatINR(totalSalesIn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#46574D]">Supplier Payments Made</span>
                <span className="font-mono-num font-semibold text-[#172B21]">
                  {formatINR(purchaseSpendingOut)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#46574D]">Operating Expenses Paid</span>
                <span className="font-mono-num font-semibold text-[#172B21]">
                  {formatINR(totalExpensesOut)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ADD / EDIT EXPENSE MODAL */}
      <Dialog
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title={editingExpense ? 'Edit Expense' : 'Add Expense'}
      >
        <form onSubmit={handleSaveExpense} className="space-y-3">
          <input
            type="text"
            required
            value={expTitle}
            onChange={(e) => setExpTitle(e.target.value)}
            placeholder="Expense Title *"
            className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={expCatInput}
              onChange={(e) => setExpCatInput(e.target.value)}
              className="h-10 rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={1}
              step="0.01"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="Amount (₹) *"
              className="font-mono-num h-10 rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="font-mono-num h-10 rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
            />
            <select
              value={expMethod}
              onChange={(e) => setExpMethod(e.target.value)}
              className="h-10 rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <input
            type="text"
            value={expPaidTo}
            onChange={(e) => setExpPaidTo(e.target.value)}
            placeholder="Paid to / Recipient (optional)"
            className="h-10 w-full rounded-[8px] border border-[#E3EAE4] px-3 text-sm"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setExpenseModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Expense
            </Button>
          </div>
        </form>
      </Dialog>

      {/* TRANSACTION DETAILS MODAL */}
      <Dialog
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title={`Transaction — ${selectedTx?.reference ?? ''}`}
      >
        {selectedTx && (
          <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-4 text-xs">
            <div>
              <span className="text-[#78877D]">Date</span>
              <p className="font-mono-num font-semibold text-[#172B21]">{selectedTx.date}</p>
            </div>
            <div>
              <span className="text-[#78877D]">Source</span>
              <p className="font-semibold text-[#172B21]">{selectedTx.source}</p>
            </div>
            <div>
              <span className="text-[#78877D]">Method</span>
              <p className="font-medium text-[#172B21]">{selectedTx.method}</p>
            </div>
            <div>
              <span className="text-[#78877D]">Amount</span>
              <p className="font-mono-num font-bold text-[#163B2B]">
                {formatINR(selectedTx.amount)}
              </p>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
