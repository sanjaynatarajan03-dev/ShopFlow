import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { INITIAL_PRODUCTS } from '@/data/mockData';

type InventoryTab = 'overview' | 'adjust' | 'history';

interface StockMovement {
  id: string;
  productName: string;
  type: 'Addition' | 'Reduction' | 'Adjustment' | 'Opening';
  quantity: number;
  reference: string;
  date: string;
}

const initialMovements: StockMovement[] = [
  {
    id: 'MOV-001',
    productName: 'Aashirvaad Shudh Chakki Atta (5 kg)',
    type: 'Addition',
    quantity: 20,
    reference: 'PO-2026-041',
    date: '2026-12-16',
  },
  {
    id: 'MOV-002',
    productName: 'Tata Tea Gold (500 g)',
    type: 'Reduction',
    quantity: -4,
    reference: 'INV-2026-108',
    date: '2026-12-16',
  },
  {
    id: 'MOV-003',
    productName: 'Dettol Original Soap (4 x 125 g)',
    type: 'Adjustment',
    quantity: -2,
    reference: 'Damaged pack',
    date: '2026-12-15',
  },
];

export function InventoryPage() {
  const [activeTab, setActiveTab] = useState<InventoryTab>('overview');
  const [movements, setMovements] = useState<StockMovement[]>(initialMovements);
  const [productId, setProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [movementType, setMovementType] = useState<'Addition' | 'Reduction' | 'Adjustment'>('Addition');
  const [quantity, setQuantity] = useState('5');
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setNotice({ type: 'error', message: 'Quantity must be greater than 0.' });
      return;
    }
    const product = INITIAL_PRODUCTS.find((p) => p.id === productId);
    const signedQty = movementType === 'Reduction' ? -qty : qty;

    setMovements((prev) => [
      {
        id: `MOV-00${prev.length + 1}`,
        productName: product?.name ?? 'Product',
        type: movementType,
        quantity: signedQty,
        reference: notes.trim() || 'Manual adjustment',
        date: '2026-12-16',
      },
      ...prev,
    ]);
    setNotes('');
    setNotice({ type: 'success', message: `Preview: ${movementType} of ${qty} recorded.` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Monitor stock levels, record adjustments, and review stock movement history."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'overview', label: 'Stock Overview' },
          { id: 'adjust', label: 'Stock Adjustment', icon: <SlidersHorizontal className="h-4 w-4" /> },
          { id: 'history', label: 'Stock History' },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'overview' && (
        <DataTable
          data={INITIAL_PRODUCTS}
          keyExtractor={(row) => row.id}
          columns={[
            { key: 'name', header: 'Product Name', render: (row) => <span className="font-medium">{row.name}</span> },
            { key: 'sku', header: 'SKU', render: (row) => <span className="font-mono text-xs text-[#64748B]">{row.sku}</span> },
            {
              key: 'stock',
              header: 'Current Stock',
              align: 'right',
              render: (row) => `${row.currentStock} ${row.unit}`,
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) =>
                row.currentStock <= row.reorderThreshold ? (
                  <Badge variant="warning">Low Stock</Badge>
                ) : (
                  <Badge variant="success">In Stock</Badge>
                ),
            },
          ]}
        />
      )}

      {activeTab === 'adjust' && (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Record Stock Adjustment</h2>
          <p className="mt-1 text-[13px] text-[#475569]">
            Clearly distinguish stock additions, reductions, and manual count adjustments.
          </p>

          <form onSubmit={handleAdjustSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                {INITIAL_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Select
                label="Movement Type"
                value={movementType}
                onChange={(e) =>
                  setMovementType(e.target.value as 'Addition' | 'Reduction' | 'Adjustment')
                }
              >
                <option value="Addition">Addition (+)</option>
                <option value="Reduction">Reduction (-)</option>
                <option value="Adjustment">Count Adjustment</option>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
              <Input
                label="Reference / Reason"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Damaged goods, physical count"
              />
            </div>

            <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
              <Button type="submit">Apply Adjustment</Button>
            </div>
          </form>
        </Card>
      )}

      {activeTab === 'history' && (
        <DataTable
          data={movements}
          keyExtractor={(row) => row.id}
          columns={[
            { key: 'date', header: 'Date', render: (row) => row.date },
            { key: 'product', header: 'Product', render: (row) => <span className="font-medium">{row.productName}</span> },
            {
              key: 'type',
              header: 'Movement Type',
              render: (row) => (
                <Badge
                  variant={
                    row.type === 'Addition'
                      ? 'success'
                      : row.type === 'Reduction'
                        ? 'danger'
                        : 'warning'
                  }
                >
                  {row.type === 'Addition' ? (
                    <ArrowUpRight className="mr-1 h-3 w-3" />
                  ) : (
                    <ArrowDownLeft className="mr-1 h-3 w-3" />
                  )}
                  {row.type}
                </Badge>
              ),
            },
            {
              key: 'qty',
              header: 'Quantity',
              align: 'right',
              render: (row) => (
                <span className={row.quantity > 0 ? 'font-medium text-[#16A34A]' : 'font-medium text-[#DC2626]'}>
                  {row.quantity > 0 ? `+${row.quantity}` : row.quantity}
                </span>
              ),
            },
            { key: 'ref', header: 'Reference', render: (row) => row.reference },
          ]}
        />
      )}
    </div>
  );
}
