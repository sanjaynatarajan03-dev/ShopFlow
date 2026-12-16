import { useMemo, useState } from 'react';
import { Eye, Plus, Printer } from 'lucide-react';
import { DataTable } from '@/components/shared/DataTable';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

type SalesTab = 'listing' | 'create';

interface SaleRecord {
  id: string;
  date: string;
  customer: string;
  itemsCount: number;
  total: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
  paymentMethod: string;
}

const initialSales: SaleRecord[] = [
  { id: 'INV-2026-108', date: '2026-12-16', customer: 'Walk-in Customer', itemsCount: 4, total: 1420, paymentStatus: 'Paid', paymentMethod: 'UPI' },
  { id: 'INV-2026-107', date: '2026-12-16', customer: 'Meera Deshmukh', itemsCount: 6, total: 2850, paymentStatus: 'Paid', paymentMethod: 'Cash' },
  { id: 'INV-2026-106', date: '2026-12-15', customer: 'Anil Kulkarni', itemsCount: 2, total: 940, paymentStatus: 'Partial', paymentMethod: 'UPI' },
];

export function SalesPage() {
  const [sales, setSales] = useState<SaleRecord[]>(initialSales);
  const [activeTab, setActiveTab] = useState<SalesTab>('listing');
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState<SaleRecord | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const [selectedProductId, setSelectedProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [qty, setQty] = useState('2');
  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const selectedProduct = INITIAL_PRODUCTS.find((p) => p.id === selectedProductId) ?? INITIAL_PRODUCTS[0];
  const lineSubtotal = Math.max(0, selectedProduct.sellingPrice * Number(qty || 0) - Number(discount || 0));

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter(
      (s) => s.id.toLowerCase().includes(q) || s.customer.toLowerCase().includes(q),
    );
  }, [sales, search]);

  const handleCompleteSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(qty) <= 0) {
      setNotice({ type: 'error', message: 'Quantity must be at least 1.' });
      return;
    }
    const newSale: SaleRecord = {
      id: `INV-2026-${109 + sales.length}`,
      date: '2026-12-16',
      customer: 'Walk-in Customer',
      itemsCount: Number(qty),
      total: lineSubtotal,
      paymentStatus: 'Paid',
      paymentMethod,
    };
    setSales((prev) => [newSale, ...prev]);
    setActiveTab('listing');
    setNotice({ type: 'success', message: `Preview: Sale ${newSale.id} completed.` });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Billing"
        description="Create customer bills and review recent sales transactions."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'listing', label: 'Sales Listing' },
          { id: 'create', label: 'Create New Sale', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <div className="space-y-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by Sale ID or customer..."
          />
          <DataTable
            data={filteredSales}
            keyExtractor={(row) => row.id}
            columns={[
              { key: 'id', header: 'Sale ID', render: (row) => <span className="font-medium">{row.id}</span> },
              { key: 'date', header: 'Date', render: (row) => row.date },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'total', header: 'Total Amount', align: 'right', render: (row) => formatINR(row.total) },
              {
                key: 'status',
                header: 'Payment Status',
                render: (row) => (
                  <Badge variant={row.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                    {row.paymentStatus}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (row) => (
                  <Button variant="ghost" size="sm" onClick={() => setSelectedSale(row)}>
                    <Eye className="h-4 w-4" />
                    Details
                  </Button>
                ),
              },
            ]}
          />
        </div>
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Create New Sale</h2>
          <form onSubmit={handleCompleteSale} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select
                label="Product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                {INITIAL_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.sellingPrice)})
                  </option>
                ))}
              </Select>
              <Input
                label="Quantity"
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
              <Input
                label="Discount (₹)"
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </Select>
              <div className="flex flex-col justify-end rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2">
                <span className="text-xs text-[#64748B]">Grand Total</span>
                <span className="text-lg font-semibold text-[#0F172A]">{formatINR(lineSubtotal)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <Button type="button" variant="outline" onClick={() => setActiveTab('listing')}>
                Cancel
              </Button>
              <Button type="submit">Complete Sale</Button>
            </div>
          </form>
        </Card>
      )}

      <Dialog
        open={Boolean(selectedSale)}
        title={`Sale Details — ${selectedSale?.id ?? ''}`}
        onClose={() => setSelectedSale(null)}
      >
        {selectedSale && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs text-[#64748B]">Date</dt>
                <dd className="font-medium text-[#0F172A]">{selectedSale.date}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Customer</dt>
                <dd className="font-medium text-[#0F172A]">{selectedSale.customer}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Payment Method</dt>
                <dd className="font-medium text-[#0F172A]">{selectedSale.paymentMethod}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#64748B]">Total Amount</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(selectedSale.total)}</dd>
              </div>
            </dl>
            <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
