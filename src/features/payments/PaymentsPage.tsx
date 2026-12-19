import { useState } from 'react';
import { Eye } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { formatINR } from '@/data/mockData';

interface PaymentRecord {
  id: string;
  relatedRef: string;
  amount: number;
  method: string;
  date: string;
  status: 'Completed' | 'Pending';
}

const payments: PaymentRecord[] = [
  { id: 'PAY-9012', relatedRef: 'INV-2026-108', amount: 1420, method: 'UPI', date: '2026-12-16', status: 'Completed' },
  { id: 'PAY-9011', relatedRef: 'PO-2026-041', amount: 10000, method: 'Bank Transfer', date: '2026-12-16', status: 'Completed' },
  { id: 'PAY-9010', relatedRef: 'INV-2026-106', amount: 500, method: 'Cash', date: '2026-12-15', status: 'Pending' },
];

export function PaymentsPage() {
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Review payment history across sales and purchases." />

      <DataTable
        data={payments}
        keyExtractor={(row) => row.id}
        columns={[
          { key: 'id', header: 'Payment Ref', render: (row) => <span className="font-medium">{row.id}</span> },
          { key: 'related', header: 'Related Transaction', render: (row) => row.relatedRef },
          { key: 'method', header: 'Method', render: (row) => row.method },
          { key: 'date', header: 'Date', render: (row) => row.date },
          { key: 'amount', header: 'Amount', align: 'right', render: (row) => formatINR(row.amount) },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <Badge variant={row.status === 'Completed' ? 'success' : 'warning'}>
                {row.status}
              </Badge>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
              <Button variant="ghost" size="sm" onClick={() => setSelected(row)}>
                <Eye className="h-4 w-4" />
                Details
              </Button>
            ),
          },
        ]}
      />

      <Dialog
        open={Boolean(selected)}
        title={`Payment Details — ${selected?.id ?? ''}`}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Related Transaction</dt>
              <dd className="font-medium text-[#0F172A]">{selected.relatedRef}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Payment Method</dt>
              <dd className="font-medium text-[#0F172A]">{selected.method}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Date</dt>
              <dd className="font-medium text-[#0F172A]">{selected.date}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Amount</dt>
              <dd className="font-semibold text-[#0F172A]">{formatINR(selected.amount)}</dd>
            </div>
          </dl>
        )}
      </Dialog>
    </div>
  );
}
