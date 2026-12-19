import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  History,
  LayoutGrid,
  Package,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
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

type InventoryTab = 'overview' | 'adjust' | 'history';
type MovementType = 'Addition' | 'Reduction' | 'Adjustment';
type StockFilter = 'all' | 'healthy' | 'low' | 'out';
type SortOption = 'name_asc' | 'stock_asc' | 'stock_desc';

interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: MovementType | 'Opening';
  quantity: number;
  previousStock?: number;
  resultingStock?: number;
  reference: string;
  date: string;
}

const initialMovements: StockMovement[] = [
  {
    id: 'MOV-001',
    productId: 'PRD-1001',
    productName: 'Aashirvaad Shudh Chakki Atta (5 kg)',
    type: 'Addition',
    quantity: 20,
    previousStock: 22,
    resultingStock: 42,
    reference: 'PO-2026-041',
    date: '2026-12-16',
  },
  {
    id: 'MOV-002',
    productId: 'PRD-1002',
    productName: 'Tata Tea Gold (500 g)',
    type: 'Reduction',
    quantity: -4,
    previousStock: 12,
    resultingStock: 8,
    reference: 'INV-2026-108',
    date: '2026-12-16',
  },
  {
    id: 'MOV-003',
    productId: 'PRD-1006',
    productName: 'Dettol Original Soap (4 x 125 g)',
    type: 'Adjustment',
    quantity: -2,
    previousStock: 20,
    resultingStock: 18,
    reference: 'Damaged pack',
    date: '2026-12-15',
  },
];

function getStockStatus(product: MockProduct) {
  if (product.currentStock <= 0) {
    return { label: 'Out of Stock', variant: 'danger' as const };
  }
  if (product.currentStock <= product.reorderThreshold) {
    return { label: 'Low Stock', variant: 'warning' as const };
  }
  return { label: 'Healthy', variant: 'success' as const };
}

export function InventoryPage() {
  const [products, setProducts] = useState<MockProduct[]>(() =>
    INITIAL_PRODUCTS.map((p) => ({
      ...p,
      categoryId: classifyProduct(p.name, 'default').categoryId,
    })),
  );
  const [activeTab, setActiveTab] = useState<InventoryTab>('overview');
  const [movements, setMovements] = useState<StockMovement[]>(initialMovements);

  // Overview filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name_asc');

  // Adjustment form state
  const [productId, setProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [movementType, setMovementType] = useState<MovementType>('Addition');
  const [quantity, setQuantity] = useState('5');
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  // History filters
  const [historyProductFilter, setHistoryProductFilter] = useState('all');
  const [historyTypeFilter, setHistoryTypeFilter] = useState('all');
  const [historyDateFilter, setHistoryDateFilter] = useState('all');

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of SYSTEM_CATEGORIES) map[c.id] = c.name;
    return map;
  }, []);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.currentStock > 0 && p.currentStock <= p.reorderThreshold).length,
    [products],
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.currentStock <= 0).length,
    [products],
  );
  const totalInventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.currentStock * p.purchasePrice, 0),
    [products],
  );

  const filteredOverview = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (stockFilter === 'healthy' && p.currentStock <= p.reorderThreshold) return false;
      if (stockFilter === 'low' && (p.currentStock <= 0 || p.currentStock > p.reorderThreshold)) {
        return false;
      }
      if (stockFilter === 'out' && p.currentStock > 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stock_asc') return a.currentStock - b.currentStock;
      if (sortBy === 'stock_desc') return b.currentStock - a.currentStock;
      return a.name.localeCompare(b.name);
    });
  }, [products, searchQuery, categoryFilter, stockFilter, sortBy]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [products, productId],
  );

  const parsedQty = Number(quantity);
  const isValidQty = Number.isFinite(parsedQty) && parsedQty > 0;

  const projectedStock = useMemo(() => {
    if (!selectedProduct) return 0;
    if (!isValidQty) return selectedProduct.currentStock;
    if (movementType === 'Addition') return selectedProduct.currentStock + parsedQty;
    if (movementType === 'Reduction') return selectedProduct.currentStock - parsedQty;
    return parsedQty;
  }, [selectedProduct, isValidQty, movementType, parsedQty]);

  const wouldBeNegative = projectedStock < 0;

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!isValidQty) {
      setNotice({ type: 'error', message: 'Quantity must be greater than 0.' });
      return;
    }
    if (wouldBeNegative) {
      setNotice({
        type: 'error',
        message: 'Reduction cannot result in negative stock.',
      });
      return;
    }

    const previousStock = selectedProduct.currentStock;
    const resultingStock = projectedStock;
    const delta = resultingStock - previousStock;

    setProducts((prev) =>
      prev.map((p) => (p.id === selectedProduct.id ? { ...p, currentStock: resultingStock } : p)),
    );

    const today = new Date().toISOString().slice(0, 10);
    setMovements((prev) => [
      {
        id: `MOV-${String(prev.length + 1).padStart(3, '0')}`,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        type: movementType,
        quantity: delta,
        previousStock,
        resultingStock,
        reference: notes.trim() || 'Manual adjustment',
        date: today,
      },
      ...prev,
    ]);

    setNotes('');
    setNotice({
      type: 'success',
      message: `Preview: ${movementType} recorded for ${selectedProduct.name}. New stock: ${resultingStock} ${selectedProduct.unit}.`,
    });
  };

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      if (historyProductFilter !== 'all' && m.productId !== historyProductFilter) return false;
      if (historyTypeFilter !== 'all' && m.type !== historyTypeFilter) return false;
      if (historyDateFilter === 'today') {
        const today = new Date().toISOString().slice(0, 10);
        if (m.date !== today) return false;
      }
      return true;
    });
  }, [movements, historyProductFilter, historyTypeFilter, historyDateFilter]);

  const hasOverviewFilters =
    searchQuery.trim() !== '' || categoryFilter !== 'all' || stockFilter !== 'all';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Monitor stock levels, record adjustments, and review stock movement history."
      />

      {/* Segmented Navigation */}
      <div
        className="inline-flex w-full flex-wrap gap-1 rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-1 sm:w-auto"
        role="tablist"
        aria-label="Inventory sections"
      >
        {[
          { id: 'overview' as const, label: 'Stock Overview', icon: LayoutGrid },
          { id: 'adjust' as const, label: 'Stock Adjustment', icon: SlidersHorizontal },
          { id: 'history' as const, label: 'Stock History', icon: History },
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

      {/* 1. STOCK OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Compact Health Strip */}
          <div className="grid grid-cols-2 divide-y divide-[#E3EAE4] rounded-[12px] border border-[#E3EAE4] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Total Products
              </p>
              <p className="font-mono-num mt-1 text-xl font-bold text-[#172B21]">
                {products.length}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Low Stock
              </p>
              <p
                className={`font-mono-num mt-1 text-xl font-bold ${
                  lowStockCount > 0 ? 'text-[#C18425]' : 'text-[#172B21]'
                }`}
              >
                {lowStockCount}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Out of Stock
              </p>
              <p
                className={`font-mono-num mt-1 text-xl font-bold ${
                  outOfStockCount > 0 ? 'text-[#C74747]' : 'text-[#172B21]'
                }`}
              >
                {outOfStockCount}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                Inventory Value
              </p>
              <p className="font-mono-num mt-1 text-xl font-bold text-[#163B2B]">
                {formatINR(totalInventoryValue)}
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white pr-3 pl-9 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {SYSTEM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as StockFilter)}
                aria-label="Filter by stock status"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
              >
                <option value="all">All Status</option>
                <option value="healthy">Healthy</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort inventory"
                className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
              >
                <option value="name_asc">Name (A–Z)</option>
                <option value="stock_asc">Stock (Low–High)</option>
                <option value="stock_desc">Stock (High–Low)</option>
              </select>

              {hasOverviewFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setStockFilter('all');
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {filteredOverview.length === 0 ? (
            <EmptyState
              icon={<Package className="h-6 w-6" />}
              title="No matching inventory items"
              description="Try adjusting your search or clearing active filters."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                      <th className="px-5 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Current Stock</th>
                      <th className="px-4 py-3 text-right">Reorder Level</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredOverview.map((item) => {
                      const status = getStockStatus(item);
                      return (
                        <tr key={item.id} className="transition-colors hover:bg-[#E5F1E8]/35">
                          <td className="px-5 py-3.5">
                            <p className="text-sm font-semibold text-[#172B21]">{item.name}</p>
                            <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
                              {item.sku || item.id}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#46574D]">
                            {categoryMap[item.categoryId] ?? 'Unclassified'}
                          </td>
                          <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold text-[#172B21]">
                            {item.currentStock}{' '}
                            <span className="text-xs font-normal text-[#78877D]">{item.unit}</span>
                          </td>
                          <td className="font-mono-num px-4 py-3.5 text-right text-sm text-[#78877D]">
                            {item.reorderThreshold} {item.unit}
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setProductId(item.id);
                                setActiveTab('adjust');
                              }}
                            >
                              Adjust
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact List */}
              <div className="divide-y divide-[#E3EAE4] md:hidden">
                {filteredOverview.map((item) => {
                  const status = getStockStatus(item);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#172B21]">{item.name}</p>
                        <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
                          {item.currentStock} {item.unit} · Reorder {item.reorderThreshold}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. STOCK ADJUSTMENT WORKSPACE */}
      {activeTab === 'adjust' && selectedProduct && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h2 className="font-heading text-lg font-semibold text-[#172B21]">
              Record Stock Adjustment
            </h2>
            <p className="mt-1 text-sm text-[#78877D]">
              Select a product, movement type, and quantity to preview the projected stock.
            </p>

            <form onSubmit={handleAdjustSubmit} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">Product</label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">Movement Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Addition', 'Reduction', 'Adjustment'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setMovementType(type)}
                        className={`h-11 rounded-[8px] border text-xs font-semibold transition-colors ${
                          movementType === type
                            ? 'border-[#163B2B] bg-[#163B2B] text-white'
                            : 'border-[#E3EAE4] bg-white text-[#46574D] hover:bg-[#F5F8F5]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">
                    {movementType === 'Adjustment' ? 'New Count Quantity' : 'Quantity'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="font-mono-num h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">
                    Reference / Reason
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Damaged goods, physical count"
                    className="h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Calculation Preview */}
              <div
                className={`rounded-[10px] border p-4 ${
                  wouldBeNegative
                    ? 'border-[#F5C2C2] bg-[#FDECEC]'
                    : 'border-[#C5E0CE] bg-[#E5F1E8]/60'
                }`}
              >
                <p className="text-xs font-semibold tracking-wide text-[#46574D] uppercase">
                  Live Stock Calculation
                </p>
                <div className="font-mono-num mt-2 flex flex-wrap items-center gap-2 text-base font-bold text-[#172B21]">
                  <span>
                    {selectedProduct.currentStock} {selectedProduct.unit}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#78877D]" />
                  <span
                    className={
                      movementType === 'Addition'
                        ? 'text-[#24834A]'
                        : movementType === 'Reduction'
                          ? 'text-[#C74747]'
                          : 'text-[#C18425]'
                    }
                  >
                    {movementType === 'Addition'
                      ? `+${isValidQty ? parsedQty : 0}`
                      : movementType === 'Reduction'
                        ? `-${isValidQty ? parsedQty : 0}`
                        : `Set to ${isValidQty ? parsedQty : 0}`}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#78877D]" />
                  <span className={wouldBeNegative ? 'text-[#C74747]' : 'text-[#163B2B]'}>
                    {projectedStock} {selectedProduct.unit}
                  </span>
                </div>
                {wouldBeNegative && (
                  <p className="mt-1.5 text-xs font-medium text-[#C74747]">
                    Resulting stock cannot be negative.
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t border-[#E3EAE4] pt-4">
                <Button type="submit" variant="primary" disabled={!isValidQty || wouldBeNegative}>
                  Apply {movementType}
                </Button>
              </div>
            </form>
          </Card>

          {/* Contextual Product Stock Panel */}
          <Card className="h-fit p-6">
            <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Selected Product
            </h3>
            <p className="font-heading mt-2 text-base font-bold text-[#172B21]">
              {selectedProduct.name}
            </p>
            <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
              {selectedProduct.sku || selectedProduct.id}
            </p>

            <div className="mt-5 space-y-3 border-t border-[#E3EAE4] pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#46574D]">Current Stock</span>
                <span className="font-mono-num font-bold text-[#172B21]">
                  {selectedProduct.currentStock} {selectedProduct.unit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#46574D]">Reorder Level</span>
                <span className="font-mono-num text-[#78877D]">
                  {selectedProduct.reorderThreshold} {selectedProduct.unit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#46574D]">Status</span>
                <Badge variant={getStockStatus(selectedProduct).variant}>
                  {getStockStatus(selectedProduct).label}
                </Badge>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 3. STOCK HISTORY JOURNAL */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={historyProductFilter}
              onChange={(e) => setHistoryProductFilter(e.target.value)}
              aria-label="Filter history by product"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            >
              <option value="all">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={historyTypeFilter}
              onChange={(e) => setHistoryTypeFilter(e.target.value)}
              aria-label="Filter history by movement type"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            >
              <option value="all">All Movement Types</option>
              <option value="Addition">Addition</option>
              <option value="Reduction">Reduction</option>
              <option value="Adjustment">Adjustment</option>
            </select>

            <select
              value={historyDateFilter}
              onChange={(e) => setHistoryDateFilter(e.target.value)}
              aria-label="Filter history by date"
              className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
            </select>
          </div>

          {filteredMovements.length === 0 ? (
            <EmptyState
              icon={<History className="h-6 w-6" />}
              title="No stock movements found"
              description="Try clearing your filters or record a new stock adjustment."
            />
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                      <th className="px-5 py-3">Date</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Movement</th>
                      <th className="px-4 py-3 text-right">Change</th>
                      <th className="hidden px-4 py-3 text-right sm:table-cell">Stock</th>
                      <th className="px-5 py-3">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE4]">
                    {filteredMovements.map((row) => (
                      <tr key={row.id} className="transition-colors hover:bg-[#F5F8F5]/70">
                        <td className="font-mono-num px-5 py-3.5 text-xs text-[#78877D]">
                          {row.date}
                        </td>
                        <td className="px-4 py-3.5 text-sm font-medium text-[#172B21]">
                          {row.productName}
                        </td>
                        <td className="px-4 py-3.5">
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
                            ) : row.type === 'Reduction' ? (
                              <ArrowDownLeft className="mr-1 h-3 w-3" />
                            ) : (
                              <SlidersHorizontal className="mr-1 h-3 w-3" />
                            )}
                            {row.type}
                          </Badge>
                        </td>
                        <td className="font-mono-num px-4 py-3.5 text-right text-sm font-semibold">
                          <span
                            className={
                              row.quantity > 0
                                ? 'text-[#24834A]'
                                : row.quantity < 0
                                  ? 'text-[#C74747]'
                                  : 'text-[#C18425]'
                            }
                          >
                            {row.quantity > 0 ? `+${row.quantity}` : row.quantity}
                          </span>
                        </td>
                        <td className="font-mono-num hidden px-4 py-3.5 text-right text-xs text-[#78877D] sm:table-cell">
                          {row.previousStock !== undefined && row.resultingStock !== undefined
                            ? `${row.previousStock} → ${row.resultingStock}`
                            : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-[#46574D]">{row.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
