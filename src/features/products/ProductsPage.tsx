import { useMemo, useState } from 'react';
import { Package, Plus, RotateCcw, Search } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { INITIAL_PRODUCTS, type MockProduct } from '@/data/mockData';
import { SYSTEM_CATEGORIES, classifyProduct } from './services/categoryClassifier';
import { ProductInspector, type ProductMovement } from './components/ProductInspector';
import { ProductSummaryStrip } from './components/ProductSummaryStrip';
import { QuickAddDrawer } from './components/QuickAddDrawer';
import { StockAdjustModal } from './components/StockAdjustModal';
import { StockLedger } from './components/StockLedger';
import type { AddProductFormValues, EditProductFormValues } from './schemas';

type CatalogueView = 'all' | 'low_stock' | 'out_of_stock' | 'recent' | 'archived';
type StockFilter = 'all' | 'healthy' | 'low' | 'out';
type SortOption = 'name_asc' | 'price_desc' | 'price_asc' | 'stock_asc';

export function ProductsPage() {
  const normalizedInitialProducts = useMemo(
    () =>
      INITIAL_PRODUCTS.map((p) => ({
        ...p,
        categoryId: classifyProduct(p.name, 'default').categoryId,
      })),
    [],
  );

  const [products, setProducts] = useState<MockProduct[]>(normalizedInitialProducts);
  const [archivedProducts, setArchivedProducts] = useState<MockProduct[]>([]);
  const [movements, setMovements] = useState<ProductMovement[]>([
    {
      id: 'MOV-001',
      productId: 'PRD-1001',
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
      type: 'Reduction',
      quantity: -4,
      previousStock: 12,
      resultingStock: 8,
      reference: 'INV-2026-108',
      date: '2026-12-16',
    },
  ]);
  const [activeView, setActiveView] = useState<CatalogueView>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name_asc');

  const [selectedProduct, setSelectedProduct] = useState<MockProduct | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MockProduct | null>(null);
  const [adjustingProduct, setAdjustingProduct] = useState<MockProduct | null>(null);
  const [archivingProduct, setArchivingProduct] = useState<MockProduct | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cat of SYSTEM_CATEGORIES) {
      map[cat.id] = cat.name;
    }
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
  const inventoryValue = useMemo(
    () =>
      products.reduce((sum, p) => {
        const stock = Number.isFinite(p.currentStock) ? Math.max(0, p.currentStock) : 0;
        const cost = Number.isFinite(p.purchasePrice) ? Math.max(0, p.purchasePrice) : 0;
        return sum + stock * cost;
      }, 0),
    [products],
  );

  const baseList = useMemo(() => {
    if (activeView === 'archived') return archivedProducts;
    if (activeView === 'low_stock') {
      return products.filter((p) => p.currentStock > 0 && p.currentStock <= p.reorderThreshold);
    }
    if (activeView === 'out_of_stock') {
      return products.filter((p) => p.currentStock <= 0);
    }
    if (activeView === 'recent') {
      return products.slice(0, 5);
    }
    return products;
  }, [activeView, products, archivedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = baseList.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) {
        return false;
      }
      if (stockFilter === 'healthy' && p.currentStock <= p.reorderThreshold) return false;
      if (stockFilter === 'low' && (p.currentStock <= 0 || p.currentStock > p.reorderThreshold)) {
        return false;
      }
      if (stockFilter === 'out' && p.currentStock > 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_desc') return b.sellingPrice - a.sellingPrice;
      if (sortBy === 'price_asc') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'stock_asc') return a.currentStock - b.currentStock;
      return a.name.localeCompare(b.name);
    });
  }, [baseList, searchQuery, categoryFilter, stockFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || categoryFilter !== 'all' || stockFilter !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStockFilter('all');
  };

  const handleCreateProduct = (
    values: AddProductFormValues & { categoryId: string; unit: string; reorderThreshold: number },
  ) => {
    const newProduct: MockProduct = {
      id: `PRD-${1000 + products.length + archivedProducts.length + 1}`,
      name: values.name.trim(),
      sku: values.sku?.trim() || '',
      categoryId: values.categoryId,
      sellingPrice: values.sellingPrice,
      purchasePrice: values.purchasePrice,
      currentStock: values.openingStock,
      reorderThreshold: values.reorderThreshold,
      unit: values.unit,
    };

    setProducts((prev) => [newProduct, ...prev]);
    setDrawerOpen(false);
    setNotice({ type: 'success', message: `Preview: "${newProduct.name}" added to catalogue.` });
  };

  const handleUpdateProduct = (
    id: string,
    values: EditProductFormValues & { categoryId: string },
  ) => {
    const updateList = (list: MockProduct[]) =>
      list.map((item) =>
        item.id === id
          ? {
              ...item,
              name: values.name.trim(),
              sku: values.sku?.trim() || '',
              categoryId: values.categoryId,
              sellingPrice: values.sellingPrice,
              purchasePrice: values.purchasePrice,
            }
          : item,
      );

    setProducts(updateList);
    setArchivedProducts(updateList);
    if (selectedProduct?.id === id) {
      setSelectedProduct((prev) =>
        prev
          ? {
              ...prev,
              name: values.name.trim(),
              sku: values.sku?.trim() || '',
              categoryId: values.categoryId,
              sellingPrice: values.sellingPrice,
              purchasePrice: values.purchasePrice,
            }
          : null,
      );
    }
    setEditingProduct(null);
    setDrawerOpen(false);
    setNotice({ type: 'success', message: 'Preview: Product details updated.' });
  };

  const handleConfirmStockAdjust = (productId: string, newStock: number, reason: string) => {
    const target = products.find((p) => p.id === productId);
    const previousStock = target?.currentStock ?? 0;
    const delta = newStock - previousStock;

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, currentStock: newStock } : p)),
    );
    if (selectedProduct?.id === productId) {
      setSelectedProduct((prev) => (prev ? { ...prev, currentStock: newStock } : null));
    }
    setMovements((prev) => [
      {
        id: `MOV-${String(prev.length + 1).padStart(3, '0')}`,
        productId,
        type: delta > 0 ? 'Addition' : delta < 0 ? 'Reduction' : 'Adjustment',
        quantity: delta,
        previousStock,
        resultingStock: newStock,
        reference: reason,
        date: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setAdjustingProduct(null);
    setNotice({
      type: 'success',
      message: `Preview: Stock adjusted (${reason}). New quantity: ${newStock}.`,
    });
  };

  const handleArchiveConfirm = () => {
    if (!archivingProduct) return;
    setProducts((prev) => prev.filter((p) => p.id !== archivingProduct.id));
    setArchivedProducts((prev) => [archivingProduct, ...prev]);
    if (selectedProduct?.id === archivingProduct.id) {
      setSelectedProduct(null);
    }
    setArchivingProduct(null);
    setNotice({ type: 'success', message: 'Preview: Product archived from active catalogue.' });
  };

  const navTabs: { id: CatalogueView; label: string; count: number }[] = [
    { id: 'all', label: 'All Products', count: products.length },
    { id: 'low_stock', label: 'Low Stock', count: lowStockCount },
    { id: 'out_of_stock', label: 'Out of Stock', count: outOfStockCount },
    { id: 'recent', label: 'Recently Added', count: Math.min(5, products.length) },
    { id: 'archived', label: 'Archived', count: archivedProducts.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage your product catalogue, pricing and stock."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditingProduct(null);
              setDrawerOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        }
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <ProductSummaryStrip
        totalCount={products.length + archivedProducts.length}
        inventoryValue={inventoryValue}
        activeCount={products.length}
        lowStockCount={lowStockCount}
      />

      {/* Catalogue Navigation Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E3EAE4] pb-2">
        {navTabs.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-[8px] px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#E5F1E8] font-semibold text-[#163B2B]'
                  : 'text-[#46574D] hover:bg-white hover:text-[#172B21]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono-num rounded-full px-1.5 py-0.5 text-[11px] ${
                  isActive ? 'bg-[#163B2B] text-white' : 'bg-[#E3EAE4]/70 text-[#78877D]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Search and Filtering Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78877D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, SKU or barcode..."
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
            {SYSTEM_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as StockFilter)}
            aria-label="Filter by stock status"
            className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
          >
            <option value="all">All Stock Status</option>
            <option value="healthy">Healthy</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-10 rounded-[8px] border border-[#E3EAE4] bg-white px-3 text-xs font-medium text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
          >
            <option value="name_asc">Name (A–Z)</option>
            <option value="price_desc">Price (High–Low)</option>
            <option value="price_asc">Price (Low–High)</option>
            <option value="stock_asc">Stock (Low–High)</option>
          </select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Stock Ledger or Empty States */}
      {products.length === 0 && activeView !== 'archived' ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products added yet"
          description="Start building your retail catalogue by adding your first product."
          action={
            <Button
              variant="primary"
              onClick={() => {
                setEditingProduct(null);
                setDrawerOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Your First Product
            </Button>
          }
        />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products found"
          description="Try adjusting your search query or clearing active filters."
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <StockLedger
          products={filteredProducts}
          selectedId={selectedProduct?.id ?? null}
          categoryMap={categoryMap}
          isArchivedView={activeView === 'archived'}
          onSelect={(p) => setSelectedProduct(p)}
          onEdit={(p) => {
            setEditingProduct(p);
            setDrawerOpen(true);
          }}
          onAdjustStock={(p) => setAdjustingProduct(p)}
          onArchive={(p) => setArchivingProduct(p)}
        />
      )}

      {/* Interactive Product Inspector */}
      <ProductInspector
        product={selectedProduct}
        categoryName={
          selectedProduct ? (categoryMap[selectedProduct.categoryId] ?? 'Uncategorized') : ''
        }
        isArchived={activeView === 'archived'}
        movements={
          selectedProduct ? movements.filter((m) => m.productId === selectedProduct.id) : []
        }
        onClose={() => setSelectedProduct(null)}
        onEdit={(p) => {
          setEditingProduct(p);
          setDrawerOpen(true);
        }}
        onAdjustStock={(p) => setAdjustingProduct(p)}
        onArchive={(p) => setArchivingProduct(p)}
      />

      {/* Quick Add / Edit Drawer */}
      <QuickAddDrawer
        open={drawerOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setDrawerOpen(false);
          setEditingProduct(null);
        }}
        onCreate={handleCreateProduct}
        onUpdate={handleUpdateProduct}
      />

      {/* Stock Adjustment Modal */}
      <StockAdjustModal
        product={adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        onConfirm={handleConfirmStockAdjust}
      />

      {/* Archive Confirmation */}
      <ConfirmDialog
        open={Boolean(archivingProduct)}
        onCancel={() => setArchivingProduct(null)}
        onConfirm={handleArchiveConfirm}
        title="Archive Product"
        description={`Are you sure you want to archive "${archivingProduct?.name ?? ''}"? It will be moved to the Archived tab.`}
        confirmLabel="Archive Product"
      />
    </div>
  );
}
