import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  History,
  IndianRupee,
  LayoutGrid,
  RotateCcw,
  Search,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { INITIAL_PRODUCTS, formatINR } from '@/data/mockData';

type ReturnsView = 'overview' | 'history' | 'create';

interface OriginalSaleItem {
  productId: string;
  productName: string;
  unitPrice: number;
  originalQty: number;
  returnedQty: number;
}

interface CompletedSale {
  id: string;
  date: string;
  customer: string;
  customerMobile?: string;
  total: number;
  items: OriginalSaleItem[];
}

interface ReturnLine {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface SaleReturnRecord {
  id: string;
  invoiceId: string;
  customer: string;
  date: string;
  reason: string;
  disposition: 'Sellable' | 'Damaged';
  items: ReturnLine[];
  totalAmount: number;
  status: 'Completed' | 'Pending';
}

const initialCompletedSales: CompletedSale[] = [
  {
    id: 'INV-2026-108',
    date: '2026-12-16',
    customer: 'Walk-in Customer',
    total: 1420,
    items: [
      {
        productId: INITIAL_PRODUCTS[0].id,
        productName: INITIAL_PRODUCTS[0].name,
        unitPrice: INITIAL_PRODUCTS[0].sellingPrice,
        originalQty: 2,
        returnedQty: 0,
      },
      {
        productId: INITIAL_PRODUCTS[1].id,
        productName: INITIAL_PRODUCTS[1].name,
        unitPrice: INITIAL_PRODUCTS[1].sellingPrice,
        originalQty: 2,
        returnedQty: 0,
      },
    ],
  },
  {
    id: 'INV-2026-107',
    date: '2026-12-16',
    customer: 'Meera Deshmukh',
    customerMobile: '9876543210',
    total: 2850,
    items: [
      {
        productId: INITIAL_PRODUCTS[0].id,
        productName: INITIAL_PRODUCTS[0].name,
        unitPrice: INITIAL_PRODUCTS[0].sellingPrice,
        originalQty: 5,
        returnedQty: 1,
      },
    ],
  },
];

const initialReturns: SaleReturnRecord[] = [
  {
    id: 'SR-2026-012',
    invoiceId: 'INV-2026-107',
    customer: 'Meera Deshmukh',
    date: '2026-12-16',
    reason: 'Damaged product',
    disposition: 'Damaged',
    items: [
      {
        productId: INITIAL_PRODUCTS[0].id,
        productName: INITIAL_PRODUCTS[0].name,
        quantity: 1,
        unitPrice: INITIAL_PRODUCTS[0].sellingPrice,
        lineTotal: INITIAL_PRODUCTS[0].sellingPrice,
      },
    ],
    totalAmount: INITIAL_PRODUCTS[0].sellingPrice,
    status: 'Completed',
  },
];

const RETURN_REASONS = [
  'Damaged product',
  'Expired product',
  'Incorrect product billed',
  'Wrong product supplied',
  'Customer changed mind',
  'Other',
];

export function ReturnsPage() {
  const [view, setView] = useState<ReturnsView>('overview');
  const [sales, setSales] = useState<CompletedSale[]>(initialCompletedSales);
  const [returns, setReturns] = useState<SaleReturnRecord[]>(initialReturns);
  const [selectedReturn, setSelectedReturn] = useState<SaleReturnRecord | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // History filters
  const [historySearch, setHistorySearch] = useState('');
  const [historyDateFilter, setHistoryDateFilter] = useState('all');

  // Create Return state
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [selectedSale, setSelectedSale] = useState<CompletedSale | null>(null);
  const [returnQuantities, setReturnQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [note, setNote] = useState('');
  const [disposition, setDisposition] = useState<'Sellable' | 'Damaged'>('Sellable');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const totalReturnValue = useMemo(
    () => returns.reduce((sum, r) => sum + r.totalAmount, 0),
    [returns],
  );
  const returnsTodayCount = useMemo(
    () => returns.filter((r) => r.date === todayStr).length,
    [returns, todayStr],
  );

  const matchingSales = useMemo(() => {
    const q = invoiceQuery.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.customer.toLowerCase().includes(q) ||
        (s.customerMobile && s.customerMobile.includes(q)),
    );
  }, [sales, invoiceQuery]);

  const selectedReturnLines: ReturnLine[] = useMemo(() => {
    if (!selectedSale) return [];
    return selectedSale.items
      .map((item) => {
        const qty = returnQuantities[item.productId] ?? 0;
        if (qty <= 0) return null;
        return {
          productId: item.productId,
          productName: item.productName,
          quantity: qty,
          unitPrice: item.unitPrice,
          lineTotal: qty * item.unitPrice,
        };
      })
      .filter((x): x is ReturnLine => x !== null);
  }, [selectedSale, returnQuantities]);

  const totalRefundAmount = useMemo(
    () => selectedReturnLines.reduce((sum, l) => sum + l.lineTotal, 0),
    [selectedReturnLines],
  );

  const handleSelectSale = (sale: CompletedSale) => {
    setSelectedSale(sale);
    setReturnQuantities({});
    setReason(RETURN_REASONS[0]);
    setNote('');
  };

  const handleConfirmReturn = () => {
    if (!selectedSale || selectedReturnLines.length === 0 || isSubmitting) return;
    setIsSubmitting(true);

    const newReturn: SaleReturnRecord = {
      id: `SR-2026-0${13 + returns.length}`,
      invoiceId: selectedSale.id,
      customer: selectedSale.customer,
      date: todayStr,
      reason: note.trim() ? `${reason} (${note.trim()})` : reason,
      disposition,
      items: selectedReturnLines,
      totalAmount: totalRefundAmount,
      status: 'Completed',
    };

    // Update returnedQty on the original sale
    setSales((prev) =>
      prev.map((s) =>
        s.id === selectedSale.id
          ? {
              ...s,
              items: s.items.map((item) => {
                const ret = selectedReturnLines.find((r) => r.productId === item.productId);
                return ret ? { ...item, returnedQty: item.returnedQty + ret.quantity } : item;
              }),
            }
          : s,
      ),
    );

    setReturns((prev) => [newReturn, ...prev]);
    setSelectedSale(null);
    setReturnQuantities({});
    setIsSubmitting(false);
    setView('overview');
    setSelectedReturn(newReturn);
    setNotice({
      type: 'success',
      message: `Preview: Return ${newReturn.id} recorded for ${newReturn.invoiceId}.`,
    });
  };

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return returns.filter((r) => {
      if (
        q &&
        !r.id.toLowerCase().includes(q) &&
        !r.invoiceId.toLowerCase().includes(q) &&
        !r.customer.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (historyDateFilter === 'today' && r.date !== todayStr) return false;
      return true;
    });
  }, [returns, historySearch, historyDateFilter, todayStr]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns Desk"
        description="Manage customer returns, inspect original bills and track returned products."
        actions={
          view !== 'create' ? (
            <Button variant="primary" onClick={() => setView('create')}>
              <RotateCcw className="h-4 w-4" />
              Start a Return
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => {
                setView('overview');
                setSelectedSale(null);
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Button>
          )
        }
      />

      {view !== 'create' && (
        <div
          className="inline-flex w-full gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1 sm:w-auto"
          role="tablist"
          aria-label="Returns views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'overview'}
            onClick={() => setView('overview')}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-all duration-150 sm:flex-initial ${
              view === 'overview'
                ? 'bg-[#163B2B] text-white shadow-xs'
                : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Overview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'history'}
            onClick={() => setView('history')}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-all duration-150 sm:flex-initial ${
              view === 'history'
                ? 'bg-[#163B2B] text-white shadow-xs'
                : 'text-[#46574D] hover:bg-[#E5F1E8] hover:text-[#163B2B]'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Return History</span>
          </button>
        </div>
      )}

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* 1. OVERVIEW */}
      {view === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[#163B2B] bg-[#163B2B] p-5 text-white">
              <span className="text-xs font-semibold tracking-wide text-[#C5E0CE] uppercase">
                Total Returns
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold">{returns.length}</p>
            </div>
            <div className="rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8] p-5 text-[#163B2B]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
                  Total Return Value
                </span>
                <IndianRupee className="h-4 w-4" />
              </div>
              <p className="font-mono-num mt-2 text-2xl font-bold">{formatINR(totalReturnValue)}</p>
            </div>
            <Card className="p-5">
              <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Returns Today
              </span>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">
                {returnsTodayCount}
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#172B21]">
                Recent Returns
              </h2>
              <button
                type="button"
                onClick={() => setView('history')}
                className="text-xs font-semibold text-[#2F6B4F] hover:underline"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-[#E3EAE4]">
              {returns.slice(0, 5).map((ret) => (
                <div key={ret.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-mono-num font-semibold text-[#172B21]">
                      {ret.id} · <span className="text-[#2F6B4F]">{ret.invoiceId}</span>
                    </p>
                    <p className="text-xs text-[#78877D]">
                      {ret.customer} · {ret.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num font-semibold text-[#172B21]">
                      {formatINR(ret.totalAmount)}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedReturn(ret)}>
                      <Eye className="h-4 w-4" />
                      Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 2. RETURN HISTORY */}
      {view === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search by Return ID, Invoice or Customer..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
              />
            </div>

            <select
              value={historyDateFilter}
              onChange={(e) => setHistoryDateFilter(e.target.value)}
              aria-label="Filter returns by date"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21]"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <EmptyState
              icon={<RotateCcw className="h-6 w-6" />}
              title="No returns found"
              description="Try adjusting your search or date filter."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                      <th className="px-5 py-3">Return ID</th>
                      <th className="px-4 py-3">Original Invoice</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredHistory.map((ret) => (
                      <tr key={ret.id} className="transition-colors hover:bg-[#F5F8F5]/70">
                        <td className="font-mono-num px-5 py-3.5 text-sm font-semibold text-[#172B21]">
                          {ret.id}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-xs font-medium text-[#2F6B4F]">
                          {ret.invoiceId}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[#46574D]">{ret.customer}</td>
                        <td className="font-mono-num px-4 py-3.5 text-xs text-[#78877D]">
                          {ret.date}
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold text-[#172B21]">
                          {formatINR(ret.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={ret.status === 'Completed' ? 'success' : 'warning'}>
                            {ret.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedReturn(ret)}>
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

      {/* 3. START A RETURN — INVOICE-FIRST WORKFLOW */}
      {view === 'create' && (
        <Card className="divide-y divide-[#E3EAE4] overflow-hidden">
          {/* Step 1: Invoice Lookup */}
          <section className="p-5 sm:p-6">
            <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
              01. Identify Original Invoice
            </h2>
            <div className="relative mb-3 max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={invoiceQuery}
                onChange={(e) => setInvoiceQuery(e.target.value)}
                placeholder="Search by Invoice ID (e.g. INV-2026-108) or customer..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:outline-none"
              />
            </div>

            <div className="divide-y divide-[#E3EAE4] rounded-[8px] border border-[#E3EAE4]">
              {matchingSales.map((sale) => {
                const isSelected = selectedSale?.id === sale.id;
                return (
                  <div
                    key={sale.id}
                    className={`flex items-center justify-between px-4 py-3 text-sm ${
                      isSelected ? 'bg-[#E5F1E8]/70' : 'hover:bg-[#F5F8F5]'
                    }`}
                  >
                    <div>
                      <p className="font-mono-num font-semibold text-[#172B21]">{sale.id}</p>
                      <p className="text-xs text-[#78877D]">
                        {sale.customer} · {sale.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-semibold text-[#172B21]">
                        {formatINR(sale.total)}
                      </span>
                      <Button
                        type="button"
                        variant={isSelected ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => handleSelectSale(sale)}
                      >
                        {isSelected ? 'Selected' : 'Select Bill'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Step 2: Returnable Items */}
          {selectedSale && (
            <>
              <section className="p-5 sm:p-6">
                <h2 className="font-heading mb-3 text-base font-semibold text-[#172B21]">
                  02. Select Items to Return ({selectedSale.id})
                </h2>
                <div className="overflow-x-auto rounded-[8px] border border-[#E3EAE4]">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold text-[#78877D] uppercase">
                        <th className="px-4 py-2.5">Product</th>
                        <th className="px-3 py-2.5 text-right">Orig. Qty</th>
                        <th className="px-3 py-2.5 text-right">Returned</th>
                        <th className="px-3 py-2.5 text-right">Eligible</th>
                        <th className="px-3 py-2.5 text-center">Return Qty</th>
                        <th className="px-4 py-2.5 text-right">Return Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAE4]">
                      {selectedSale.items.map((item) => {
                        const eligible = Math.max(0, item.originalQty - item.returnedQty);
                        const qty = returnQuantities[item.productId] ?? 0;
                        return (
                          <tr key={item.productId}>
                            <td className="px-4 py-3 font-medium text-[#172B21]">
                              {item.productName}
                              <p className="font-mono-num text-xs text-[#78877D]">
                                {formatINR(item.unitPrice)} / unit
                              </p>
                            </td>
                            <td className="font-mono-num px-3 py-3 text-right">
                              {item.originalQty}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-right text-[#78877D]">
                              {item.returnedQty}
                            </td>
                            <td className="font-mono-num px-3 py-3 text-right font-semibold text-[#163B2B]">
                              {eligible}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <input
                                type="number"
                                min={0}
                                max={eligible}
                                value={qty}
                                disabled={eligible === 0}
                                onChange={(e) => {
                                  const val = Math.min(
                                    eligible,
                                    Math.max(0, Number(e.target.value) || 0),
                                  );
                                  setReturnQuantities((prev) => ({
                                    ...prev,
                                    [item.productId]: val,
                                  }));
                                }}
                                className="font-mono-num h-8 w-16 rounded-[6px] border border-[#C5E0CE] text-center text-sm"
                              />
                            </td>
                            <td className="font-mono-num px-4 py-3 text-right font-semibold text-[#172B21]">
                              {formatINR(qty * item.unitPrice)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Step 3: Reason & Stock Disposition */}
              <section className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172B21]">
                    Return Reason
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21]"
                  >
                    {RETURN_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional note..."
                    className="mt-2 h-9 w-full rounded-[8px] border border-[#E3EAE4] px-3 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#172B21]">
                    Stock Disposition
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Sellable', 'Damaged'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDisposition(opt)}
                        className={`h-10 rounded-[8px] border text-xs font-semibold transition-colors ${
                          disposition === opt
                            ? 'border-[#163B2B] bg-[#163B2B] text-white'
                            : 'border-[#E3EAE4] bg-white text-[#46574D] hover:bg-[#F5F8F5]'
                        }`}
                      >
                        {opt === 'Sellable' ? 'Sellable (Restock)' : 'Damaged / Unsellable'}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Step 4: Refund Summary & Confirmation */}
              <section className="flex flex-col gap-4 bg-[#F5F8F5]/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Final Refund / Credit Amount
                  </p>
                  <p className="font-mono-num mt-1 text-2xl font-bold text-[#163B2B]">
                    {formatINR(totalRefundAmount)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  disabled={selectedReturnLines.length === 0 || isSubmitting}
                  isLoading={isSubmitting}
                  onClick={handleConfirmReturn}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Return
                </Button>
              </section>
            </>
          )}
        </Card>
      )}

      {/* Return Details Modal */}
      <Dialog
        open={Boolean(selectedReturn)}
        onClose={() => setSelectedReturn(null)}
        title={`Return Details — ${selectedReturn?.id ?? ''}`}
      >
        {selectedReturn && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3 text-xs">
              <div>
                <span className="text-[#78877D]">Original Invoice</span>
                <p className="font-mono-num font-semibold text-[#2F6B4F]">
                  {selectedReturn.invoiceId}
                </p>
              </div>
              <div>
                <span className="text-[#78877D]">Customer</span>
                <p className="font-semibold text-[#172B21]">{selectedReturn.customer}</p>
              </div>
              <div>
                <span className="text-[#78877D]">Reason</span>
                <p className="font-medium text-[#172B21]">{selectedReturn.reason}</p>
              </div>
              <div>
                <span className="text-[#78877D]">Disposition</span>
                <p className="font-medium text-[#172B21]">{selectedReturn.disposition}</p>
              </div>
            </div>

            <div className="divide-y divide-[#E3EAE4] rounded-[8px] border border-[#E3EAE4]">
              {selectedReturn.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <span>
                    {item.productName} ({item.quantity} × {formatINR(item.unitPrice)})
                  </span>
                  <span className="font-mono-num font-semibold">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[#E3EAE4] pt-3 font-bold text-[#172B21]">
              <span>Total Refunded</span>
              <span className="font-mono-num text-[#163B2B]">
                {formatINR(selectedReturn.totalAmount)}
              </span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
