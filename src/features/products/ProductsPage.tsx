import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, ChevronUp, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Tabs } from '@/components/ui/Tabs';
import { INITIAL_PRODUCTS, formatINR, type MockProduct } from '@/data/mockData';
import {
  addProductSchema,
  editProductSchema,
  type AddProductFormValues,
  type EditProductFormValues,
} from './schemas';

type ProductsTab = 'listing' | 'add';

export function ProductsPage() {
  const [products, setProducts] = useState<MockProduct[]>(INITIAL_PRODUCTS);
  const [activeTab, setActiveTab] = useState<ProductsTab>('listing');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<MockProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<MockProduct | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) => product.name.toLowerCase().includes(query));
  }, [products, searchQuery]);

  const addForm = useForm<AddProductFormValues>({
    resolver: zodResolver(addProductSchema),
    defaultValues: {
      name: '',
      sku: '',
      sellingPrice: 0,
      purchasePrice: 0,
      openingStock: 0,
    },
  });

  const editForm = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema),
    defaultValues: {
      name: '',
      sku: '',
      sellingPrice: 0,
      purchasePrice: 0,
    },
  });

  const handleToggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleOpenEdit = (product: MockProduct) => {
    setEditingProduct(product);
    editForm.reset({
      name: product.name,
      sku: product.sku,
      sellingPrice: product.sellingPrice,
      purchasePrice: product.purchasePrice,
    });
  };

  const handleAddSubmit = addForm.handleSubmit((values) => {
    const newProduct: MockProduct = {
      id: `PRD-${1000 + products.length + 1}`,
      name: values.name.trim(),
      sku: values.sku?.trim() || '',
      categoryId: 'cat-1',
      sellingPrice: values.sellingPrice,
      purchasePrice: values.purchasePrice,
      currentStock: values.openingStock,
      reorderThreshold: 10,
      unit: 'pcs',
    };

    setProducts((prev) => [newProduct, ...prev]);
    addForm.reset();
    setActiveTab('listing');
    setNotice({ type: 'success', message: `Preview: "${newProduct.name}" added to listing.` });
  });

  const handleEditSubmit = editForm.handleSubmit((values) => {
    if (!editingProduct) return;
    setProducts((prev) =>
      prev.map((item) =>
        item.id === editingProduct.id
          ? {
              ...item,
              name: values.name.trim(),
              sku: values.sku?.trim() || '',
              sellingPrice: values.sellingPrice,
              purchasePrice: values.purchasePrice,
            }
          : item,
      ),
    );
    setEditingProduct(null);
    setNotice({ type: 'success', message: 'Preview: Product details updated.' });
  });

  const handleArchiveConfirm = () => {
    if (!deletingProduct) return;
    setProducts((prev) => prev.filter((item) => item.id !== deletingProduct.id));
    if (expandedId === deletingProduct.id) {
      setExpandedId(null);
    }
    setDeletingProduct(null);
    setNotice({ type: 'success', message: 'Preview: Product archived from listing.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage your product catalog and opening stock."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        ariaLabel="Products sections"
        items={[
          { id: 'listing', label: 'Product Listing' },
          { id: 'add', label: 'Add Product', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <section className="space-y-4" aria-label="Product Listing">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search products by name..."
            ariaLabel="Search products by name"
          />

          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Package className="h-8 w-8" />}
              title={searchQuery.trim() ? 'No matching products found' : 'No products added yet'}
              description={
                searchQuery.trim()
                  ? 'Try a different search term.'
                  : 'Switch to Add Product to create your first product.'
              }
            />
          ) : (
            <div className="space-y-2.5">
              {filteredProducts.map((product) => {
                const isExpanded = expandedId === product.id;

                return (
                  <Card key={product.id} className="overflow-hidden transition-shadow hover:shadow-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleExpand(product.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2563EB]/30"
                    >
                      <span className="text-sm font-medium text-[#0F172A]">{product.name}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" />
                      )}
                    </button>

                    <div
                      className={`grid transition-all duration-200 ease-in-out ${
                        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-[#E2E8F0] px-5 py-4">
                          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">Product Name</dt>
                              <dd className="mt-0.5 font-medium text-[#0F172A]">{product.name}</dd>
                            </div>
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">Product ID</dt>
                              <dd className="mt-0.5 font-mono text-xs text-[#475569]">
                                {product.id}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">SKU</dt>
                              <dd className="mt-0.5 font-mono text-xs text-[#475569]">
                                {product.sku || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">Selling Price</dt>
                              <dd className="mt-0.5 font-medium text-[#0F172A]">
                                {formatINR(product.sellingPrice)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">Cost Price</dt>
                              <dd className="mt-0.5 font-medium text-[#0F172A]">
                                {formatINR(product.purchasePrice)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs font-medium text-[#64748B]">Stock Quantity</dt>
                              <dd className="mt-0.5 font-medium text-[#0F172A]">
                                {product.currentStock} {product.unit}
                              </dd>
                            </div>
                          </dl>

                          <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEdit(product)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit Product
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setDeletingProduct(product)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Product
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Add New Product</h2>
          <p className="mt-1 text-[13px] text-[#475569]">
            Product ID is automatically generated by the database. SKU is optional.
          </p>

          <form onSubmit={handleAddSubmit} className="mt-6 space-y-5" noValidate>
            <Input
              label="Product Name"
              required
              {...addForm.register('name')}
              placeholder="e.g., Tata Salt (1 kg)"
              error={addForm.formState.errors.name?.message}
            />

            <Input
              label="SKU (optional)"
              {...addForm.register('sku')}
              placeholder="e.g., SALT-1KG"
              error={addForm.formState.errors.sku?.message}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Input
                label="Selling Price (₹)"
                type="number"
                step="0.01"
                min="0"
                {...addForm.register('sellingPrice')}
                error={addForm.formState.errors.sellingPrice?.message}
              />
              <Input
                label="Cost Price (₹)"
                type="number"
                step="0.01"
                min="0"
                {...addForm.register('purchasePrice')}
                error={addForm.formState.errors.purchasePrice?.message}
              />
              <Input
                label="Opening Stock Quantity"
                type="number"
                step="1"
                min="0"
                {...addForm.register('openingStock')}
                error={addForm.formState.errors.openingStock?.message}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  addForm.reset();
                  setActiveTab('listing');
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Save Product</Button>
            </div>
          </form>
        </Card>
      )}

      <Dialog
        open={Boolean(editingProduct)}
        title="Edit Product"
        onClose={() => setEditingProduct(null)}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4" noValidate>
          <Input
            label="Product Name"
            required
            {...editForm.register('name')}
            error={editForm.formState.errors.name?.message}
          />
          <Input
            label="SKU (optional)"
            {...editForm.register('sku')}
            error={editForm.formState.errors.sku?.message}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Selling Price (₹)"
              type="number"
              step="0.01"
              min="0"
              {...editForm.register('sellingPrice')}
              error={editForm.formState.errors.sellingPrice?.message}
            />
            <Input
              label="Cost Price (₹)"
              type="number"
              step="0.01"
              min="0"
              {...editForm.register('purchasePrice')}
              error={editForm.formState.errors.purchasePrice?.message}
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setEditingProduct(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Archive Product"
        description={`Are you sure you want to archive "${deletingProduct?.name ?? ''}"? Historical sales and purchase records will be preserved.`}
        confirmLabel="Archive Product"
        onConfirm={handleArchiveConfirm}
        onCancel={() => setDeletingProduct(null)}
      />
    </div>
  );
}
