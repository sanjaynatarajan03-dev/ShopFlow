import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { formatINR } from '@/data/mockData';

const salesReturns = [
  { id: 'SR-2026-012', ref: 'INV-2026-102', product: 'Tata Tea Gold (500 g)', qty: 1, reason: 'Damaged seal', amount: 295, status: 'Refunded' },
  { id: 'SR-2026-011', ref: 'INV-2026-098', product: 'Amul Taaza Toned Milk (1 L)', qty: 2, reason: 'Expired pack', amount: 108, status: 'Pending' },
];

const purchaseReturns = [
  { id: 'PR-2026-004', ref: 'PO-2026-037', product: 'Fortune Sunlite Oil (1 L)', qty: 3, reason: 'Leaking pouches', amount: 378, status: 'Credited' },
];

export function ReturnsPage() {
  const [activeTab, setActiveTab] = useState<'sales' | 'purchases'>('sales');
  const rows = activeTab === 'sales' ? salesReturns : purchaseReturns;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns"
        description="Track customer sales returns and supplier purchase returns separately."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'sales', label: 'Sales Returns' },
          { id: 'purchases', label: 'Purchase Returns' },
        ]}
      />

      <DataTable
        data={rows}
        keyExtractor={(row) => row.id}
        columns={[
          { key: 'id', header: 'Return ID', render: (row) => <span className="font-medium">{row.id}</span> },
          { key: 'ref', header: 'Original Ref', render: (row) => row.ref },
          { key: 'product', header: 'Product', render: (row) => row.product },
          { key: 'qty', header: 'Qty', align: 'right', render: (row) => row.qty },
          { key: 'reason', header: 'Reason', render: (row) => row.reason },
          { key: 'amount', header: 'Amount', align: 'right', render: (row) => formatINR(row.amount) },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <Badge variant={row.status === 'Pending' ? 'warning' : 'success'}>
                {row.status}
              </Badge>
            ),
          },
        ]}
      />
    </div>
  );
}
