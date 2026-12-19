import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Minus,
  Phone,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { INITIAL_PRODUCTS, formatINR, type MockProduct } from '@/data/mockData';
import {
  SYSTEM_CATEGORIES,
  classifyProduct,
} from '@/features/products/services/categoryClassifier';
import { ReceiptModal, type PersistedSale, type SaleLineItem } from './components/ReceiptModal';

type SalesTab = 'pos' | 'listing';

interface CartItem {
  product: MockProduct;
  quantity: number;
}

interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
}

const initialCustomers: CustomerRecord[] = [
  { id: 'CUST-01', name: 'Meera Deshmukh', mobile: '9876543210' },
  { id: 'CUST-02', name: 'Anil Kulkarni', mobile: '9822011223' },
  { id: 'CUST-03', name: 'Sunita Joshi', mobile: '9765432109' },
  { id: 'CUST-04', name: 'Vikram Patil', mobile: '9890123456' },
];

const initialSales: PersistedSale[] = [
  {
    id: 'INV-2026-108',
    date: '2026-12-16',
    time: '10:45 AM',
    customer: 'Walk-in Customer',
    items: [],
    subtotal: 1420,
    discount: 0,
    total: 1420,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
  },
  {
    id: 'INV-2026-107',
    date: '2026-12-16',
    time: '09:30 AM',
    customer: 'Meera Deshmukh',
    items: [],
    subtotal: 2850,
    discount: 0,
    total: 2850,
    paymentStatus: 'Paid',
    paymentMethod: 'Cash',
  },
  {
    id: 'INV-2026-106',
    date: '2026-12-15',
    time: '06:15 PM',
    customer: 'Anil Kulkarni',
    items: [],
    subtotal: 940,
    discount: 0,
    total: 940,
    paymentStatus: 'Partial',
    paymentMethod: 'UPI',
  },
];

export function SalesPage() {
  const [activeTab, setActiveTab] = useState<SalesTab>('pos');
  const [products, setProducts] = useState<MockProduct[]>(() =>
    INITIAL_PRODUCTS.map((p) => ({
      ...p,
      categoryId: classifyProduct(p.name, 'default').categoryId,
    })),
  );
  const [sales, setSales] = useState<PersistedSale[]>(initialSales);
  const [customers, setCustomers] = useState<CustomerRecord[]>(initialCustomers);

  // Section 01 — Customer state
  const [mobileInput, setMobileInput] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [isWalkIn, setIsWalkIn] = useState(true);
  const [newCustomerName, setNewCustomerName] = useState('');

  // Section 02 — Product search state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('all');

  // Section 03 & 04 — Cart & Summary state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [billDiscount, setBillDiscount] = useState('0');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Section 05 — Payment state
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Card'>('UPI');
  const [cashReceived, setCashReceived] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptSale, setReceiptSale] = useState<PersistedSale | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Sales Listing state
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatus, setListingStatus] = useState('all');

  const cleanedMobile = mobileInput.replace(/\D/g, '').slice(0, 10);
  const isValidMobile = cleanedMobile.length === 10;
  const matchedCustomer = useMemo(
    () => (isValidMobile ? (customers.find((c) => c.mobile === cleanedMobile) ?? null) : null),
    [customers, cleanedMobile, isValidMobile],
  );

  const handleRegisterCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidMobile) {
      setNotice({ type: 'error', message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!newCustomerName.trim()) {
      setNotice({ type: 'error', message: 'Customer name is required.' });
      return;
    }
    if (customers.some((c) => c.mobile === cleanedMobile)) {
      setNotice({ type: 'error', message: 'A customer with this mobile number already exists.' });
      return;
    }
    const created: CustomerRecord = {
      id: `CUST-${String(customers.length + 1).padStart(2, '0')}`,
      name: newCustomerName.trim(),
      mobile: cleanedMobile,
    };
    setCustomers((prev) => [created, ...prev]);
    setSelectedCustomer(created);
    setIsWalkIn(false);
    setNewCustomerName('');
    setNotice({ type: 'success', message: `Customer "${created.name}" registered and selected.` });
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      if (catalogCategory !== 'all' && p.categoryId !== catalogCategory) return false;
      return true;
    });
  }, [products, catalogSearch, catalogCategory]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0),
    [cart],
  );
  const numericDiscount = Math.min(subtotal, Math.max(0, Number(billDiscount) || 0));
  const grandTotal = Math.max(0, subtotal - numericDiscount);

  const cashNum = Number(cashReceived) || 0;
  const changeDue = paymentMethod === 'Cash' ? Math.max(0, cashNum - grandTotal) : 0;
  const isCashInsufficient =
    paymentMethod === 'Cash' && cashReceived !== '' && cashNum < grandTotal;

  const handleAddToCart = (product: MockProduct) => {
    if (product.currentStock <= 0) {
      setNotice({ type: 'error', message: `"${product.name}" is out of stock.` });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          setNotice({
            type: 'error',
            message: `Only ${product.currentStock} ${product.unit} available for "${product.name}".`,
          });
          return prev;
        }
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => c.product.id !== productId));
      return;
    }
    const target = products.find((p) => p.id === productId);
    if (target && nextQty > target.currentStock) {
      setNotice({
        type: 'error',
        message: `Cannot exceed available stock (${target.currentStock} ${target.unit}).`,
      });
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.product.id === productId ? { ...c, quantity: nextQty } : c)),
    );
  };

  const handleCompleteBill = () => {
    if (isSubmitting || cart.length === 0) return;
    if (paymentMethod === 'Cash' && cashReceived !== '' && cashNum < grandTotal) {
      setNotice({ type: 'error', message: 'Cash received is less than the Grand Total.' });
      return;
    }
    setIsSubmitting(true);

    const lineItems: SaleLineItem[] = cart.map((c) => ({
      productId: c.product.id,
      name: c.product.name,
      unitPrice: c.product.sellingPrice,
      quantity: c.quantity,
      lineTotal: c.product.sellingPrice * c.quantity,
    }));

    const now = new Date();
    const customerLabel =
      !isWalkIn && selectedCustomer
        ? `${selectedCustomer.name} (${selectedCustomer.mobile})`
        : 'Walk-in Customer';

    const newSale: PersistedSale = {
      id: `INV-2026-${109 + sales.length}`,
      date: now.toISOString().slice(0, 10),
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      customer: customerLabel,
      items: lineItems,
      subtotal,
      discount: numericDiscount,
      total: grandTotal,
      paymentStatus: 'Paid',
      paymentMethod,
    };

    setProducts((prev) =>
      prev.map((p) => {
        const sold = cart.find((c) => c.product.id === p.id);
        return sold ? { ...p, currentStock: Math.max(0, p.currentStock - sold.quantity) } : p;
      }),
    );

    setSales((prev) => [newSale, ...prev]);
    setCart([]);
    setBillDiscount('0');
    setCashReceived('');
    setIsSubmitting(false);
    setReceiptSale(newSale);
    setNotice({ type: 'success', message: `Preview: Bill ${newSale.id} completed.` });
  };

  const filteredSales = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return sales.filter((s) => {
      if (q && !s.id.toLowerCase().includes(q) && !s.customer.toLowerCase().includes(q)) {
        return false;
      }
      if (listingStatus !== 'all' && s.paymentStatus !== listingStatus) return false;
      return true;
    });
  }, [sales, listingSearch, listingStatus]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Billing"
        description="Sequential retail billing counter and completed invoice history."
      />

      {/* Segmented Navigation */}
      <div
        className="inline-flex w-full gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1 sm:w-auto"
        role="tablist"
        aria-label="Sales sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pos'}
          onClick={() => setActiveTab('pos')}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-all duration-150 sm:flex-initial ${
            activeTab === 'pos'
              ? 'bg-[#163B2B] text-white shadow-xs'
              : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>POS Billing Counter</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'listing'}
          onClick={() => setActiveTab('listing')}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-all duration-150 sm:flex-initial ${
            activeTab === 'listing'
              ? 'bg-[#163B2B] text-white shadow-xs'
              : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
          }`}
        >
          <Receipt className="h-4 w-4" />
          <span>Sales Listing</span>
        </button>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'pos' ? (
        /* SINGLE FULL-WIDTH VERTICAL BILLING CONTAINER */
        <Card className="divide-y divide-[#E3EAE4] overflow-hidden">
          {/* SECTION 01 — CUSTOMER DETAILS */}
          <section className="p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-base font-semibold text-[#172B21]">
                01. Customer Details
              </h2>
              <div className="flex items-center gap-2">
                <Badge variant={isWalkIn ? 'neutral' : 'primary'}>
                  {isWalkIn
                    ? 'Walk-in Customer'
                    : `${selectedCustomer?.name} (${selectedCustomer?.mobile})`}
                </Badge>
                {!isWalkIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsWalkIn(true);
                      setSelectedCustomer(null);
                      setMobileInput('');
                    }}
                    className="text-xs font-semibold text-[#2F6B4F] hover:underline"
                  >
                    Switch to Walk-in
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#46574D]">
                  Customer Mobile Number (10 digits)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={cleanedMobile}
                    onChange={(e) => setMobileInput(e.target.value)}
                    placeholder="e.g., 9876543210"
                    className="font-mono-num h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-end">
                {isValidMobile && matchedCustomer && (
                  <div className="flex w-full items-center justify-between rounded-[8px] border border-[#C5E0CE] bg-[#E5F1E8]/60 px-3.5 py-2">
                    <div>
                      <p className="text-sm font-semibold text-[#172B21]">{matchedCustomer.name}</p>
                      <p className="font-mono-num text-xs text-[#46574D]">
                        {matchedCustomer.mobile}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedCustomer(matchedCustomer);
                        setIsWalkIn(false);
                      }}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Select
                    </Button>
                  </div>
                )}

                {isValidMobile && !matchedCustomer && (
                  <form
                    onSubmit={handleRegisterCustomer}
                    className="flex w-full flex-col gap-2 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      placeholder="New customer name..."
                      className="h-9 flex-1 rounded-[6px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
                    />
                    <Button type="submit" variant="secondary" size="sm">
                      <UserPlus className="h-3.5 w-3.5" />
                      Register
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 02 — PRODUCT SELECTION */}
          <section className="p-5 sm:p-6">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              02. Product Selection
            </h2>
            <div className="mb-3 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search product by name or SKU..."
                  className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
                />
              </div>
              <select
                value={catalogCategory}
                onChange={(e) => setCatalogCategory(e.target.value)}
                aria-label="Filter products by category"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {SYSTEM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-56 divide-y divide-[#E3EAE4] overflow-y-auto rounded-[8px] border border-[#E3EAE4]">
              {filteredCatalog.map((product) => {
                const outOfStock = product.currentStock <= 0;
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#F5F8F5]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#172B21]">{product.name}</p>
                      <p className="font-mono-num text-xs text-[#78877D]">
                        {product.sku || product.id} ·{' '}
                        <span className={outOfStock ? 'text-[#C74747]' : 'text-[#46574D]'}>
                          {product.currentStock} {product.unit} available
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono-num text-sm font-semibold text-[#172B21]">
                        {formatINR(product.sellingPrice)}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add to Bill
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 03 — CURRENT BILL / CART */}
          <section className="p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#172B21]">
                03. Current Bill ({cart.reduce((s, c) => s + c.quantity, 0)} items)
              </h2>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="text-xs font-semibold text-[#C74747] hover:underline"
                >
                  Clear Bill
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="rounded-[8px] border border-dashed border-[#E3EAE4] bg-[#F5F8F5] py-8 text-center">
                <p className="text-sm font-medium text-[#172B21]">No items in the bill yet</p>
                <p className="mt-0.5 text-xs text-[#78877D]">
                  Search and add products above to begin billing.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[8px] border border-[#E3EAE4]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold text-[#78877D] uppercase">
                      <th className="px-3 py-2.5">S.No.</th>
                      <th className="px-3 py-2.5">Product</th>
                      <th className="px-3 py-2.5 text-right">Unit Price</th>
                      <th className="px-3 py-2.5 text-center">Quantity</th>
                      <th className="px-3 py-2.5 text-right">Line Total</th>
                      <th className="px-3 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {cart.map((item, idx) => (
                      <tr key={item.product.id}>
                        <td className="font-mono-num px-3 py-2.5 text-xs text-[#78877D]">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-[#172B21]">{item.product.name}</p>
                          <p className="font-mono-num text-[11px] text-[#78877D]">
                            Avail: {item.product.currentStock} {item.product.unit}
                          </p>
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-right text-[#46574D]">
                          {formatINR(item.product.sellingPrice)}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.product.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#E3EAE4] bg-[#F5F8F5] hover:bg-[#E5F1E8]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={item.product.currentStock}
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateQty(item.product.id, Number(e.target.value) || 1)
                              }
                              aria-label="Quantity"
                              className="font-mono-num h-7 w-12 rounded-[6px] border border-[#C5E0CE] text-center text-xs font-semibold text-[#172B21]"
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.product.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#E3EAE4] bg-[#F5F8F5] hover:bg-[#E5F1E8]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-right font-semibold text-[#172B21]">
                          {formatINR(item.product.sellingPrice * item.quantity)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.product.id, 0)}
                            aria-label={`Remove ${item.product.name}`}
                            className="rounded p-1 text-[#78877D] hover:bg-[#FDECEC] hover:text-[#C74747]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* SECTION 04 — BILL SUMMARY */}
          <section className="bg-[#F5F8F5]/60 p-5 sm:p-6">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              04. Bill Summary
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
              <div>
                <p className="text-xs font-medium text-[#78877D]">Subtotal</p>
                <p className="font-mono-num mt-1 text-lg font-semibold text-[#172B21]">
                  {formatINR(subtotal)}
                </p>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#78877D]">
                  Bill Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={subtotal}
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  className="font-mono-num h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
                />
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
                  Grand Total
                </p>
                <p className="font-mono-num mt-0.5 text-3xl font-bold text-[#163B2B]">
                  {formatINR(grandTotal)}
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 05 — PAYMENT & COMPLETE BILL */}
          <section className="p-5 sm:p-6">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              05. Payment
            </h2>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#46574D]">Payment Method</span>
                  <div className="inline-flex gap-2">
                    {(['UPI', 'Cash', 'Card'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`h-10 rounded-[8px] border px-4 text-sm font-semibold transition-colors ${
                          paymentMethod === method
                            ? 'border-[#163B2B] bg-[#163B2B] text-white'
                            : 'border-[#E3EAE4] bg-white text-[#46574D] hover:bg-[#F5F8F5]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMethod === 'Cash' && (
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#46574D]">
                        Cash Received (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        placeholder={String(grandTotal)}
                        className="font-mono-num h-10 w-36 rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
                      />
                    </div>
                    <div className="pb-1.5 text-sm">
                      <span className="text-[#78877D]">Change Due: </span>
                      <span className="font-mono-num font-bold text-[#24834A]">
                        {formatINR(changeDue)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <Button
                type="button"
                variant="primary"
                disabled={cart.length === 0 || isSubmitting || isCashInsufficient}
                isLoading={isSubmitting}
                onClick={handleCompleteBill}
                className="h-12 px-8 text-base"
              >
                <CheckCircle2 className="h-5 w-5" />
                Complete Bill · {formatINR(grandTotal)}
              </Button>
            </div>
          </section>
        </Card>
      ) : (
        /* SALES LISTING */
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
                placeholder="Search by Invoice ID or customer..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
              />
            </div>

            <select
              value={listingStatus}
              onChange={(e) => setListingStatus(e.target.value)}
              aria-label="Filter by payment status"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>

          {filteredSales.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-6 w-6" />}
              title="No sales found"
              description="Try adjusting your search or filter criteria."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                      <th className="px-5 py-3">Invoice</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredSales.map((sale) => (
                      <tr key={sale.id} className="transition-colors hover:bg-[#F5F8F5]/70">
                        <td className="font-mono-num px-5 py-3.5 text-sm font-semibold text-[#172B21]">
                          {sale.id}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-xs text-[#78877D]">
                          {sale.date}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[#46574D]">{sale.customer}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-[#46574D]">
                          {sale.paymentMethod}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold text-[#172B21]">
                          {formatINR(sale.total)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={sale.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                            {sale.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setReceiptSale(sale)}>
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

      {/* Persisted Receipt / Invoice Modal */}
      <ReceiptModal
        sale={receiptSale}
        onClose={() => setReceiptSale(null)}
        onNewSale={() => {
          setReceiptSale(null);
          setActiveTab('pos');
        }}
      />

      {/* Clear Cart Confirmation */}
      <ConfirmDialog
        open={confirmClearOpen}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          setCart([]);
          setConfirmClearOpen(false);
        }}
        title="Clear Current Bill"
        description="Are you sure you want to remove all items from the current bill?"
        confirmLabel="Clear Bill"
      />
    </div>
  );
}
