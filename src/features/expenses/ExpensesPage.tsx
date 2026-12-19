import { useState } from 'react';
import { Plus } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { formatINR } from '@/data/mockData';

interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
}

const initialExpenses: Expense[] = [
  { id: 'EXP-01', title: 'Shop Electricity Bill', category: 'Utilities', amount: 3450, date: '2026-12-15', paymentMethod: 'UPI' },
  { id: 'EXP-02', title: 'Staff Tea & Snacks', category: 'Operations', amount: 480, date: '2026-12-16', paymentMethod: 'Cash' },
  { id: 'EXP-03', title: 'Local Delivery Tempo', category: 'Transport', amount: 850, date: '2026-12-14', paymentMethod: 'Cash' },
];

export function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [activeTab, setActiveTab] = useState<'listing' | 'add'>('listing');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('2026-12-16');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || Number(amount) <= 0) {
      setNotice({ type: 'error', message: 'Please enter a valid expense title and amount.' });
      return;
    }
    setExpenses((prev) => [
      { id: `EXP-0${prev.length + 1}`, title, category, amount: Number(amount), date, paymentMethod },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
    setActiveTab('listing');
    setNotice({ type: 'success', message: 'Preview: Expense recorded.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Expenses" description="Record and categorize daily store operating expenses." />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'listing', label: 'Expense Listing' },
          { id: 'add', label: 'Add Expense', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <DataTable
          data={expenses}
          keyExtractor={(row) => row.id}
          columns={[
            { key: 'title', header: 'Expense Title', render: (row) => <span className="font-medium">{row.title}</span> },
            { key: 'category', header: 'Category', render: (row) => row.category },
            { key: 'date', header: 'Date', render: (row) => row.date },
            { key: 'method', header: 'Payment Method', render: (row) => row.paymentMethod },
            { key: 'amount', header: 'Amount', align: 'right', render: (row) => formatINR(row.amount) },
          ]}
        />
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Add Expense</h2>
          <form onSubmit={handleAdd} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Expense Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Utilities">Utilities</option>
                <option value="Rent">Rent</option>
                <option value="Transport">Transport</option>
                <option value="Operations">Operations</option>
              </Select>
              <Input label="Amount (₹)" type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Select label="Payment Method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </Select>
            </div>
            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <Button type="button" variant="outline" onClick={() => setActiveTab('listing')}>
                Cancel
              </Button>
              <Button type="submit">Save Expense</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
