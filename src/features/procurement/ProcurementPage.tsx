import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Eye,
  IndianRupee,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

type ProcurementTab = 'overview' | 'purchases' | 'suppliers';

interface PurchaseLine {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
}

interface PurchaseRecord {
  id: string;
  date: string;
  supplierId: string;
  supplierName: string;
  lines: PurchaseLine[];
  total: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
  paidAmount: number;
  receivingStatus: 'Full' | 'Partial' | 'Pending';
  receivedQty: number;
  orderedQty: number;
}

interface SupplierRecord {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  isActive: boolean;
}

const initialSuppliers: SupplierRecord[] = [
  {
    id: 'SUP-01',
    name: 'Metro Cash & Carry',
    contactPerson: 'Vikram Mehta',
    phone: '9820011223',
    email: 'orders@metro.in',
    city: 'Mumbai',
    isActive: true,
  },
  {
    id: 'SUP-02',
    name: 'Hindustan Distributors',
    contactPerson: 'Suresh Iyer',
    phone: '9819233445',
    email: 'sales@hindustandist.in',
    city: 'Thane',
    isActive: true,
  },
  {
    id: 'SUP-03',
    name: 'Amul Dairy Depot',
    contactPerson: 'Kiran Patel',
    phone: '9765422110',
    email: 'depot@amulwest.in',
    city: 'Mumbai',
    isActive: true,
  },
];

const initialPurchases: PurchaseRecord[] = [
  {
    id: 'PO-2026-041',
    date: '2026-12-16',
    supplierId: 'SUP-01',
    supplierName: 'Metro Cash & Carry',
    lines: [
      {
        productId: INITIAL_PRODUCTS[0].id,
        productName: INITIAL_PRODUCTS[0].name,
        quantity: 25,
        unitCost: 248,
      },
    ],
    total: 18400,
    paymentStatus: 'Partial',
    paidAmount: 10000,
    receivingStatus: 'Partial',
    receivedQty: 15,
    orderedQty: 25,
  },
  {
    id: 'PO-2026-040',
    date: '2026-12-14',
    supplierId: 'SUP-02',
    supplierName: 'Hindustan Distributors',
    lines: [],
    total: 12650,
    paymentStatus: 'Paid',
    paidAmount: 12650,
    receivingStatus: 'Full',
    receivedQty: 40,
    orderedQty: 40,
  },
  {
    id: 'PO-2026-039',
    date: '2026-12-12',
    supplierId: 'SUP-03',
    supplierName: 'Amul Dairy Depot',
    lines: [],
    total: 6200,
    paymentStatus: 'Paid',
    paidAmount: 6200,
    receivingStatus: 'Full',
    receivedQty: 20,
    orderedQty: 20,
  },
];

export function ProcurementPage() {
  const [activeTab, setActiveTab] = useState<ProcurementTab>('overview');
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(initialPurchases);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>(initialSuppliers);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Purchases filters
  const [poSearch, setPoSearch] = useState('');
  const [poSupplierFilter, setPoSupplierFilter] = useState('all');
  const [poPaymentFilter, setPoPaymentFilter] = useState('all');
  const [selectedPo, setSelectedPo] = useState<PurchaseRecord | null>(null);
  const [receiveQtyInput, setReceiveQtyInput] = useState('5');

  // New Purchase modal state
  const [newPoOpen, setNewPoOpen] = useState(false);
  const [newPoSupplierId, setNewPoSupplierId] = useState(initialSuppliers[0].id);
  const [newPoProductId, setNewPoProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [newPoQty, setNewPoQty] = useState('10');
  const [newPoCost, setNewPoCost] = useState(String(INITIAL_PRODUCTS[0].purchasePrice));
  const [newPoLines, setNewPoLines] = useState<PurchaseLine[]>([]);
  const [newPoPaymentStatus, setNewPoPaymentStatus] = useState<'Paid' | 'Partial' | 'Unpaid'>(
    'Unpaid',
  );

  // Suppliers state
  const [supSearch, setSupSearch] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierRecord | null>(null);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<SupplierRecord | null>(null);
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supCity, setSupCity] = useState('');

  // Overview metrics
  const totalPurchaseValue = useMemo(
    () => purchases.reduce((sum, p) => sum + p.total, 0),
    [purchases],
  );
  const outstandingPayments = useMemo(
    () => purchases.reduce((sum, p) => sum + Math.max(0, p.total - p.paidAmount), 0),
    [purchases],
  );
  const activeSuppliersCount = useMemo(
    () => suppliers.filter((s) => s.isActive).length,
    [suppliers],
  );

  const filteredPurchases = useMemo(() => {
    const q = poSearch.trim().toLowerCase();
    return purchases.filter((p) => {
      if (q && !p.id.toLowerCase().includes(q) && !p.supplierName.toLowerCase().includes(q)) {
        return false;
      }
      if (poSupplierFilter !== 'all' && p.supplierId !== poSupplierFilter) return false;
      if (poPaymentFilter !== 'all' && p.paymentStatus !== poPaymentFilter) return false;
      return true;
    });
  }, [purchases, poSearch, poSupplierFilter, poPaymentFilter]);

  const filteredSuppliers = useMemo(() => {
    const q = supSearch.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.contactPerson.toLowerCase().includes(q) &&
        !s.phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [suppliers, supSearch]);

  const newPoTotal = useMemo(
    () => newPoLines.reduce((sum, l) => sum + l.quantity * l.unitCost, 0),
    [newPoLines],
  );

  const handleAddPoLine = () => {
    const product = INITIAL_PRODUCTS.find((p) => p.id === newPoProductId);
    const qty = Number(newPoQty);
    const cost = Number(newPoCost);
    if (!product || qty <= 0 || cost < 0) {
      setNotice({ type: 'error', message: 'Enter a valid quantity and purchase cost.' });
      return;
    }
    setNewPoLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id ? { ...l, quantity: l.quantity + qty, unitCost: cost } : l,
        );
      }
      return [
        ...prev,
        { productId: product.id, productName: product.name, quantity: qty, unitCost: cost },
      ];
    });
  };

  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPoLines.length === 0) {
      setNotice({ type: 'error', message: 'Add at least one product line to the purchase.' });
      return;
    }
    const sup = suppliers.find((s) => s.id === newPoSupplierId);
    const orderedQty = newPoLines.reduce((sum, l) => sum + l.quantity, 0);
    const paidAmount =
      newPoPaymentStatus === 'Paid'
        ? newPoTotal
        : newPoPaymentStatus === 'Partial'
          ? Math.round(newPoTotal / 2)
          : 0;

    const created: PurchaseRecord = {
      id: `PO-2026-0${42 + purchases.length}`,
      date: new Date().toISOString().slice(0, 10),
      supplierId: newPoSupplierId,
      supplierName: sup?.name ?? 'Supplier',
      lines: newPoLines,
      total: newPoTotal,
      paymentStatus: newPoPaymentStatus,
      paidAmount,
      receivingStatus: 'Pending',
      receivedQty: 0,
      orderedQty,
    };

    setPurchases((prev) => [created, ...prev]);
    setNewPoLines([]);
    setNewPoOpen(false);
    setActiveTab('purchases');
    setNotice({ type: 'success', message: `Preview: Purchase order ${created.id} created.` });
  };

  const handleReceiveGoods = (po: PurchaseRecord) => {
    const qty = Number(receiveQtyInput);
    if (!qty || qty <= 0) {
      setNotice({ type: 'error', message: 'Received quantity must be greater than 0.' });
      return;
    }
    const nextReceived = Math.min(po.orderedQty, po.receivedQty + qty);
    const nextStatus: PurchaseRecord['receivingStatus'] =
      nextReceived >= po.orderedQty ? 'Full' : 'Partial';

    setPurchases((prev) =>
      prev.map((item) =>
        item.id === po.id
          ? { ...item, receivedQty: nextReceived, receivingStatus: nextStatus }
          : item,
      ),
    );
    setSelectedPo((prev) =>
      prev && prev.id === po.id
        ? { ...prev, receivedQty: nextReceived, receivingStatus: nextStatus }
        : prev,
    );
    setNotice({
      type: 'success',
      message: `Preview: Recorded ${qty} units received for ${po.id}.`,
    });
  };

  const openSupplierModal = (sup?: SupplierRecord) => {
    if (sup) {
      setEditingSupplier(sup);
      setSupName(sup.name);
      setSupContact(sup.contactPerson);
      setSupPhone(sup.phone);
      setSupEmail(sup.email);
      setSupCity(sup.city);
    } else {
      setEditingSupplier(null);
      setSupName('');
      setSupContact('');
      setSupPhone('');
      setSupEmail('');
      setSupCity('');
    }
    setSupplierModalOpen(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supPhone.trim()) {
      setNotice({ type: 'error', message: 'Supplier name and mobile number are required.' });
      return;
    }
    if (editingSupplier) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingSupplier.id
            ? {
                ...s,
                name: supName.trim(),
                contactPerson: supContact.trim(),
                phone: supPhone.trim(),
                email: supEmail.trim(),
                city: supCity.trim(),
              }
            : s,
        ),
      );
      setNotice({ type: 'success', message: 'Preview: Supplier updated.' });
    } else {
      if (suppliers.some((s) => s.phone === supPhone.trim())) {
        setNotice({ type: 'error', message: 'A supplier with this mobile number already exists.' });
        return;
      }
      const created: SupplierRecord = {
        id: `SUP-0${suppliers.length + 1}`,
        name: supName.trim(),
        contactPerson: supContact.trim(),
        phone: supPhone.trim(),
        email: supEmail.trim(),
        city: supCity.trim(),
        isActive: true,
      };
      setSuppliers((prev) => [created, ...prev]);
      setNewPoSupplierId(created.id);
      setNotice({ type: 'success', message: `Preview: Supplier "${created.name}" added.` });
    }
    setSupplierModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement"
        description="Manage suppliers, purchases and incoming stock."
        actions={
          <>
            <Button variant="primary" onClick={() => setNewPoOpen(true)}>
              <Plus className="h-4 w-4" />
              New Purchase
            </Button>
            <Button variant="secondary" onClick={() => openSupplierModal()}>
              <Plus className="h-4 w-4" />
              Add Supplier
            </Button>
          </>
        }
      />

      {/* Segmented Navigation */}
      <div
        className="inline-flex w-full gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1 sm:w-auto"
        role="tablist"
        aria-label="Procurement sections"
      >
        {[
          { id: 'overview' as const, label: 'Overview', icon: PackageCheck },
          { id: 'purchases' as const, label: 'Purchases', icon: ShoppingBag },
          { id: 'suppliers' as const, label: 'Suppliers', icon: Truck },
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
                  Total Purchases
                </span>
                <ShoppingBag className="h-4 w-4 text-[#E5F1E8]" />
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold">{purchases.length}</p>
            </div>

            <div className="rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8] p-5 text-[#163B2B]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
                  Purchase Value
                </span>
                <IndianRupee className="h-4 w-4 text-[#163B2B]" />
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold">
                {formatINR(totalPurchaseValue)}
              </p>
            </div>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                  Outstanding Payments
                </span>
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#C18425]">
                {formatINR(outstandingPayments)}
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                  Active Suppliers
                </span>
                <Building2 className="h-4 w-4 text-[#2F6B4F]" />
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">
                {activeSuppliersCount}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold text-[#172B21]">
                  Recent Purchases
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('purchases')}
                  className="text-xs font-semibold text-[#2F6B4F] hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="divide-y divide-[#E3EAE4]">
                {purchases.slice(0, 4).map((po) => (
                  <div key={po.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-mono-num font-semibold text-[#172B21]">{po.id}</p>
                      <p className="text-xs text-[#78877D]">
                        {po.supplierName} · {po.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-num font-semibold text-[#172B21]">
                        {formatINR(po.total)}
                      </p>
                      <Badge
                        variant={
                          po.receivingStatus === 'Full'
                            ? 'success'
                            : po.receivingStatus === 'Partial'
                              ? 'warning'
                              : 'neutral'
                        }
                      >
                        {po.receivingStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold text-[#172B21]">
                  Active Suppliers
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('suppliers')}
                  className="text-xs font-semibold text-[#2F6B4F] hover:underline"
                >
                  View Directory
                </button>
              </div>
              <div className="divide-y divide-[#E3EAE4]">
                {suppliers.slice(0, 4).map((sup) => (
                  <div key={sup.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#172B21]">{sup.name}</p>
                      <p className="text-xs text-[#78877D]">
                        {sup.contactPerson} · {sup.city}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs text-[#46574D]">{sup.phone}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 2. PURCHASES */}
      {activeTab === 'purchases' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={poSearch}
                onChange={(e) => setPoSearch(e.target.value)}
                placeholder="Search by Purchase ID or supplier..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={poSupplierFilter}
                onChange={(e) => setPoSupplierFilter(e.target.value)}
                aria-label="Filter by supplier"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21]"
              >
                <option value="all">All Suppliers</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={poPaymentFilter}
                onChange={(e) => setPoPaymentFilter(e.target.value)}
                aria-label="Filter by payment status"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21]"
              >
                <option value="all">All Payment Status</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>
          </div>

          {filteredPurchases.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="No purchases found"
              description="Create a new purchase order or clear your filters."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                      <th className="px-5 py-3">Purchase ID</th>
                      <th className="px-4 py-3">Supplier</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Receiving</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredPurchases.map((po) => (
                      <tr key={po.id} className="transition-colors hover:bg-[#F5F8F5]/70">
                        <td className="font-mono-num px-5 py-3.5 text-sm font-semibold text-[#172B21]">
                          {po.id}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[#46574D]">{po.supplierName}</td>
                        <td className="font-mono-num px-4 py-3.5 text-xs text-[#78877D]">
                          {po.date}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold text-[#172B21]">
                          {formatINR(po.total)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={
                              po.paymentStatus === 'Paid'
                                ? 'success'
                                : po.paymentStatus === 'Partial'
                                  ? 'warning'
                                  : 'danger'
                            }
                          >
                            {po.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={
                              po.receivingStatus === 'Full'
                                ? 'success'
                                : po.receivingStatus === 'Partial'
                                  ? 'warning'
                                  : 'neutral'
                            }
                          >
                            {po.receivingStatus} ({po.receivedQty}/{po.orderedQty})
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedPo(po)}>
                            <Eye className="h-4 w-4" />
                            Details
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

      {/* 3. SUPPLIERS */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
            <input
              type="text"
              value={supSearch}
              onChange={(e) => setSupSearch(e.target.value)}
              placeholder="Search suppliers by name or phone..."
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    <th className="px-5 py-3">Supplier</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3EAE4]">
                  {filteredSuppliers.map((sup) => (
                    <tr key={sup.id} className="transition-colors hover:bg-[#F5F8F5]/70">
                      <td className="px-5 py-3.5 text-sm font-semibold text-[#172B21]">
                        {sup.name}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#46574D]">
                        {sup.contactPerson || '—'}
                      </td>
                      <td className="font-mono-num px-4 py-3.5 text-xs text-[#46574D]">
                        {sup.phone}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#78877D]">{sup.city || '—'}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={sup.isActive ? 'success' : 'neutral'}>
                          {sup.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedSupplier(sup)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openSupplierModal(sup)}>
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NEW PURCHASE MODAL */}
      <Dialog open={newPoOpen} onClose={() => setNewPoOpen(false)} title="Create Purchase Order">
        <form onSubmit={handleCreatePurchase} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#172B21]">Supplier</label>
            <select
              value={newPoSupplierId}
              onChange={(e) => setNewPoSupplierId(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21]"
            >
              {suppliers
                .filter((s) => s.isActive)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-3 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3">
            <p className="text-xs font-semibold text-[#172B21]">Add Product Line</p>
            <select
              value={newPoProductId}
              onChange={(e) => {
                setNewPoProductId(e.target.value);
                const prod = INITIAL_PRODUCTS.find((p) => p.id === e.target.value);
                if (prod) setNewPoCost(String(prod.purchasePrice));
              }}
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21]"
            >
              {INITIAL_PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={newPoQty}
                onChange={(e) => setNewPoQty(e.target.value)}
                placeholder="Qty"
                className="font-mono-num h-9 rounded-[6px] border border-[#C5E0CE] bg-white px-2.5 text-sm"
              />
              <input
                type="number"
                min={0}
                step="0.01"
                value={newPoCost}
                onChange={(e) => setNewPoCost(e.target.value)}
                placeholder="Cost ₹"
                className="font-mono-num h-9 rounded-[6px] border border-[#C5E0CE] bg-white px-2.5 text-sm"
              />
              <Button type="button" variant="secondary" size="sm" onClick={handleAddPoLine}>
                Add Line
              </Button>
            </div>
          </div>

          {newPoLines.length > 0 && (
            <div className="max-h-36 divide-y divide-[#E3EAE4] overflow-y-auto rounded-[8px] border border-[#E3EAE4]">
              {newPoLines.map((l) => (
                <div
                  key={l.productId}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[#172B21]">
                    {l.productName} ({l.quantity} × {formatINR(l.unitCost)})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num font-semibold">
                      {formatINR(l.quantity * l.unitCost)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewPoLines((prev) => prev.filter((x) => x.productId !== l.productId))
                      }
                      className="text-[#C74747]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#E3EAE4] pt-3">
            <select
              value={newPoPaymentStatus}
              onChange={(e) =>
                setNewPoPaymentStatus(e.target.value as 'Paid' | 'Partial' | 'Unpaid')
              }
              className="h-9 rounded-[6px] border border-[#E3EAE4] bg-white px-2.5 text-xs font-medium"
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
            </select>
            <div className="text-right">
              <span className="text-xs text-[#78877D]">Total: </span>
              <span className="font-mono-num text-base font-bold text-[#163B2B]">
                {formatINR(newPoTotal)}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setNewPoOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <CheckCircle2 className="h-4 w-4" />
              Confirm Purchase
            </Button>
          </div>
        </form>
      </Dialog>

      {/* PURCHASE DETAILS & RECEIVE GOODS MODAL */}
      <Dialog
        open={Boolean(selectedPo)}
        onClose={() => setSelectedPo(null)}
        title={`Purchase — ${selectedPo?.id ?? ''}`}
      >
        {selectedPo && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3 text-xs">
              <div>
                <span className="text-[#78877D]">Supplier</span>
                <p className="font-semibold text-[#172B21]">{selectedPo.supplierName}</p>
              </div>
              <div>
                <span className="text-[#78877D]">Total Amount</span>
                <p className="font-mono-num font-semibold text-[#172B21]">
                  {formatINR(selectedPo.total)}
                </p>
              </div>
              <div>
                <span className="text-[#78877D]">Receiving Status</span>
                <p className="font-semibold text-[#172B21]">
                  {selectedPo.receivingStatus} ({selectedPo.receivedQty}/{selectedPo.orderedQty})
                </p>
              </div>
              <div>
                <span className="text-[#78877D]">Payment Status</span>
                <p className="font-semibold text-[#172B21]">{selectedPo.paymentStatus}</p>
              </div>
            </div>

            {selectedPo.receivingStatus !== 'Full' && (
              <div className="flex items-end gap-2 border-t border-[#E3EAE4] pt-3">
                <div className="flex-1 space-y-1">
                  <label className="block text-xs font-medium text-[#172B21]">
                    Receive Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedPo.orderedQty - selectedPo.receivedQty}
                    value={receiveQtyInput}
                    onChange={(e) => setReceiveQtyInput(e.target.value)}
                    className="font-mono-num h-9 w-full rounded-[6px] border border-[#C5E0CE] px-3 text-sm"
                  />
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleReceiveGoods(selectedPo)}
                >
                  Receive Goods
                </Button>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* SUPPLIER DETAILS MODAL */}
      <Dialog
        open={Boolean(selectedSupplier)}
        onClose={() => setSelectedSupplier(null)}
        title={selectedSupplier?.name ?? 'Supplier Details'}
      >
        {selectedSupplier && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3 text-xs">
              <div>
                <span className="text-[#78877D]">Contact Person</span>
                <p className="font-semibold text-[#172B21]">
                  {selectedSupplier.contactPerson || '—'}
                </p>
              </div>
              <div>
                <span className="text-[#78877D]">Mobile</span>
                <p className="font-mono-num font-semibold text-[#172B21]">
                  {selectedSupplier.phone}
                </p>
              </div>
              <div>
                <span className="text-[#78877D]">Email</span>
                <p className="font-medium text-[#172B21]">{selectedSupplier.email || '—'}</p>
              </div>
              <div>
                <span className="text-[#78877D]">City</span>
                <p className="font-medium text-[#172B21]">{selectedSupplier.city || '—'}</p>
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* ADD / EDIT SUPPLIER MODAL */}
      <Dialog
        open={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        title={editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
      >
        <form onSubmit={handleSaveSupplier} className="space-y-3">
          <input
            type="text"
            required
            value={supName}
            onChange={(e) => setSupName(e.target.value)}
            placeholder="Supplier Name *"
            className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
          />
          <input
            type="text"
            value={supContact}
            onChange={(e) => setSupContact(e.target.value)}
            placeholder="Contact Person"
            className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
          />
          <input
            type="tel"
            required
            value={supPhone}
            onChange={(e) => setSupPhone(e.target.value)}
            placeholder="Mobile Number *"
            className="font-mono-num h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="email"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
              placeholder="Email"
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
            />
            <input
              type="text"
              value={supCity}
              onChange={(e) => setSupCity(e.target.value)}
              placeholder="City"
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSupplierModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Supplier
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
