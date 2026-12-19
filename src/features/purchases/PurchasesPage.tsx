import { useState } from 'react';
import { Eye, Plus } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

type PurchaseTab = 'listing' | 'create';

interface PurchaseRecord {
  id: string;
  date: string;
  supplier: string;
  total: number;
  receivingStatus: 'Full' | 'Partial' | 'Pending';
  receivedQty: number;
  orderedQty: number;
}

const initialPurchases: PurchaseRecord[] = [
  { id: 'PO-2026-041', date: '2026-12-16', supplier: 'Metro Cash & Carry', total: 18400, receivingStatus: 'Partial', receivedQty: 15, orderedQty: 25 },
  { id: 'PO-2026-040', date: '2026-12-14', supplier: 'Hindustan Distributors', total: 12650, receivingStatus: 'Full', receivedQty: 40, orderedQty: 40 },
  { id: 'PO-2026-039', date: '2026-12-12', supplier: 'Amul Dairy Depot', total: 6200, receivingStatus: 'Full', receivedQty: 20, orderedQty: 20 },
];

export function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(initialPurchases);
  const [activeTab, setActiveTab] = useState<PurchaseTab>('listing');
  const [selectedPo, setSelectedPo] = useState<PurchaseRecord | null>(null);
  const [supplier, setSupplier] = useState('Metro Cash & Carry');
  const [productId, setProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [qty, setQty] = useState('10');
  const [notice, setNotice] = useState<Notice | null>(null);

  const selectedProduct = INITIAL_PRODUCTS.find((p) => p.id === productId) ?? INITIAL_PRODUCTS[0];
  const poTotal = selectedProduct.purchasePrice * Number(qty || 0);

  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const newPo: PurchaseRecord = {
      id: `PO-2026-0${42 + purchases.length}`,
      date: '2026-12-16',
      supplier,
      total: poTotal,
      receivingStatus: 'Pending',
      receivedQty: 0,
      orderedQty: Number(qty),
    };
    setPurchases((prev) => [newPo, ...prev]);
    setActiveTab('listing');
    setNotice({ type: 'success', message: `Preview: Purchase order ${newPo.id} created.` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases"
        description="Manage supplier purchase orders and track partial or full receiving."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'listing', label: 'Purchase Listing' },
          { id: 'create', label: 'Create Purchase', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <DataTable
          data={purchases}
          keyExtractor={(row) => row.id}
          columns={[
            { key: 'id', header: 'Purchase ID', render: (row) => <span className="font-medium">{row.id}</span> },
            { key: 'date', header: 'Date', render: (row) => row.date },
            { key: 'supplier', header: 'Supplier', render: (row) => row.supplier },
            { key: 'total', header: 'Total', align: 'right', render: (row) => formatINR(row.total) },
            {
              key: 'receiving',
              header: 'Receiving Status',
              render: (row) => (
                <Badge
                  variant={
                    row.receivingStatus === 'Full'
                      ? 'success'
                      : row.receivingStatus === 'Partial'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {row.receivingStatus} ({row.receivedQty}/{row.orderedQty})
                </Badge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              align: 'right',
              render: (row) => (
                <Button variant="ghost" size="sm" onClick={() => setSelectedPo(row)}>
                  <Eye className="h-4 w-4" />
                  Details
                </Button>
              ),
            },
          ]}
        />
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Create Purchase Order</h2>
          <form onSubmit={handleCreatePurchase} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)}>
                <option value="Metro Cash & Carry">Metro Cash &amp; Carry</option>
                <option value="Hindustan Distributors">Hindustan Distributors</option>
                <option value="Amul Dairy Depot">Amul Dairy Depot</option>
              </Select>
              <Select label="Product" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {INITIAL_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.purchasePrice)})
                  </option>
                ))}
              </Select>
              <Input label="Quantity" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>

            <div className="flex items-center justify-between rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <span className="text-sm text-[#475569]">Purchase Total</span>
              <span className="text-lg font-semibold text-[#0F172A]">{formatINR(poTotal)}</span>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <Button type="button" variant="outline" onClick={() => setActiveTab('listing')}>
                Cancel
              </Button>
              <Button type="submit">Save Purchase Order</Button>
            </div>
          </form>
        </Card>
      )}

      <Dialog
        open={Boolean(selectedPo)}
        title={`Purchase Details — ${selectedPo?.id ?? ''}`}
        onClose={() => setSelectedPo(null)}
      >
        {selectedPo && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Supplier</dt>
              <dd className="font-medium text-[#0F172A]">{selectedPo.supplier}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Date</dt>
              <dd className="font-medium text-[#0F172A]">{selectedPo.date}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Receiving Progress</dt>
              <dd className="font-medium text-[#0F172A]">
                {selectedPo.receivedQty} of {selectedPo.orderedQty} units ({selectedPo.receivingStatus})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Total</dt>
              <dd className="font-semibold text-[#0F172A]">{formatINR(selectedPo.total)}</dd>
            </div>
          </dl>
        )}
      </Dialog>
    </div>
  );
}
