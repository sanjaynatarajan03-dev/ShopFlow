import { useState } from 'react';
import { Download } from 'lucide-react';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { formatINR } from '@/data/mockData';

type ReportTab = 'sales' | 'inventory' | 'purchases' | 'expenses';

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-16');

  const summaries: Record<ReportTab, { title: string; metric: string; note: string }> = {
    sales: { title: 'Total Sales Revenue', metric: formatINR(153800), note: '184 bills in selected period' },
    inventory: { title: 'Total Stock Valuation', metric: formatINR(84250), note: '3 items below reorder level' },
    purchases: { title: 'Total Purchases', metric: formatINR(37250), note: '3 purchase orders recorded' },
    expenses: { title: 'Total Operating Expenses', metric: formatINR(4780), note: 'Utilities, transport & operations' },
  };

  const current = summaries[activeTab];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Analyze sales, inventory, purchases, and expenses."
        actions={
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'sales', label: 'Sales Report' },
            { id: 'inventory', label: 'Inventory Report' },
            { id: 'purchases', label: 'Purchase Report' },
            { id: 'expenses', label: 'Expense Report' },
          ]}
        />
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      <Card className="p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">{current.title}</p>
        <p className="mt-2 text-3xl font-semibold text-[#0F172A]">{current.metric}</p>
        <p className="mt-1 text-sm text-[#475569]">{current.note}</p>
      </Card>
    </div>
  );
}
