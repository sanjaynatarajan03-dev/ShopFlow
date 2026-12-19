import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight, Layers, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatINR, type MockProduct } from '@/data/mockData';
import {
  SYSTEM_CATEGORIES,
  classifyProduct,
  saveCategoryCorrection,
  type ClassificationResult,
} from '../services/categoryClassifier';
import {
  addProductSchema,
  editProductSchema,
  type AddProductFormValues,
  type EditProductFormValues,
} from '../schemas';

interface QuickAddDrawerProps {
  open: boolean;
  editingProduct: MockProduct | null;
  onClose: () => void;
  onCreate: (
    values: AddProductFormValues & { categoryId: string; unit: string; reorderThreshold: number },
  ) => void;
  onUpdate: (id: string, values: EditProductFormValues & { categoryId: string }) => void;
}

const inputCls =
  'h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] placeholder:text-[#78877D] transition-colors focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/20';

export function QuickAddDrawer({
  open,
  editingProduct,
  onClose,
  onCreate,
  onUpdate,
}: QuickAddDrawerProps) {
  const isEditing = Boolean(editingProduct);
  const [guidedMode, setGuidedMode] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [categoryId, setCategoryId] = useState('cat-unclassified');
  const [manualOverride, setManualOverride] = useState(false);
  const [classification, setClassification] = useState<ClassificationResult | null>(null);
  const [unit, setUnit] = useState('pcs');
  const [reorderThreshold, setReorderThreshold] = useState(10);
  const [supplier, setSupplier] = useState('');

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

  useEffect(() => {
    if (!open) return;
    setGuidedMode(false);
    setStep(1);
    setManualOverride(false);
    if (editingProduct) {
      setCategoryId(editingProduct.categoryId);
      setClassification(null);
      editForm.reset({
        name: editingProduct.name,
        sku: editingProduct.sku,
        sellingPrice: editingProduct.sellingPrice,
        purchasePrice: editingProduct.purchasePrice,
      });
    } else {
      setCategoryId('cat-unclassified');
      setClassification(null);
      setUnit('pcs');
      setReorderThreshold(10);
      setSupplier('');
      addForm.reset({
        name: '',
        sku: '',
        sellingPrice: 0,
        purchasePrice: 0,
        openingStock: 0,
      });
    }
  }, [open, editingProduct, addForm, editForm]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const watchedAdd = addForm.watch();
  const watchedAddName = addForm.watch('name');

  useEffect(() => {
    if (!open || isEditing || manualOverride) return;
    if (!watchedAddName?.trim()) {
      setClassification(null);
      setCategoryId('cat-unclassified');
      return;
    }
    const result = classifyProduct(watchedAddName, 'default');
    setClassification(result);
    setCategoryId(result.categoryId);
  }, [watchedAddName, open, isEditing, manualOverride]);

  if (!open) return null;

  const handleCategoryChange = (newCatId: string, productName: string) => {
    setCategoryId(newCatId);
    setManualOverride(true);
    if (productName.trim()) {
      saveCategoryCorrection('default', productName, newCatId);
    }
  };

  const handleSubmitAdd = addForm.handleSubmit((values) => {
    onCreate({ ...values, categoryId, unit, reorderThreshold });
  });

  const handleSubmitEdit = editForm.handleSubmit((values) => {
    if (!editingProduct) return;
    onUpdate(editingProduct.id, { ...values, categoryId });
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#172B21]/25 backdrop-blur-[1px] transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="sf-page-enter relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-[#E3EAE4] bg-white shadow-2xl shadow-[#172B21]/15"
        aria-label={isEditing ? 'Edit Product' : 'Add New Product'}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E3EAE4] px-6 py-5">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#172B21]">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="mt-0.5 text-xs text-[#78877D]">
              {isEditing
                ? 'Update product identity and pricing. Stock is managed via Adjustments.'
                : 'Add a product to your catalogue.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-[8px] p-1.5 text-[#78877D] transition-colors hover:bg-[#F5F8F5] hover:text-[#172B21]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher for New Product */}
        {!isEditing && (
          <div className="flex items-center justify-between border-b border-[#E3EAE4] bg-[#F5F8F5] px-6 py-2.5">
            <span className="text-xs font-medium text-[#46574D]">
              {guidedMode ? `Guided Form · Step ${step} of 3` : 'Quick Add Mode'}
            </span>
            <button
              type="button"
              onClick={() => {
                setGuidedMode((prev) => !prev);
                setStep(1);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F6B4F] hover:underline"
            >
              <Layers className="h-3.5 w-3.5" />
              {guidedMode ? 'Switch to Quick Add' : 'Use Guided 3-Step Form'}
            </button>
          </div>
        )}

        {/* Form Body */}
        {isEditing ? (
          <form onSubmit={handleSubmitEdit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#172B21]">
                  Product Name <span className="text-[#D66A45]">*</span>
                </label>
                <input
                  {...editForm.register('name')}
                  placeholder="e.g., Aashirvaad Atta 5 kg"
                  className={inputCls}
                />
                {editForm.formState.errors.name && (
                  <p className="text-xs text-[#C74747]">{editForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value, editForm.getValues('name'))
                    }
                    className={inputCls}
                  >
                    {SYSTEM_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">SKU</label>
                  <input
                    {...editForm.register('sku')}
                    placeholder="Optional SKU"
                    className={`${inputCls} font-mono-num`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">
                    Selling Price (₹) <span className="text-[#D66A45]">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...editForm.register('sellingPrice')}
                    className={`${inputCls} font-mono-num`}
                  />
                  {editForm.formState.errors.sellingPrice && (
                    <p className="text-xs text-[#C74747]">
                      {editForm.formState.errors.sellingPrice.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#172B21]">
                    Cost Price (₹) <span className="text-[#D66A45]">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...editForm.register('purchasePrice')}
                    className={`${inputCls} font-mono-num`}
                  />
                  {editForm.formState.errors.purchasePrice && (
                    <p className="text-xs text-[#C74747]">
                      {editForm.formState.errors.purchasePrice.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#E3EAE4] bg-[#F5F8F5]/60 px-6 py-4">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitAdd} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Guided Progress Bar */}
              {guidedMode && (
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className={`h-1.5 rounded-full transition-colors ${
                        s <= step ? 'bg-[#163B2B]' : 'bg-[#E3EAE4]'
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Step 1: Product Identity */}
              {(!guidedMode || step === 1) && (
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Product Information
                  </h3>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#172B21]">
                      Product Name <span className="text-[#D66A45]">*</span>
                    </label>
                    <input
                      {...addForm.register('name')}
                      placeholder="e.g., Fortune Sunflower Oil 1 L"
                      className={inputCls}
                    />
                    {addForm.formState.errors.name && (
                      <p className="text-xs text-[#C74747]">
                        {addForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Category <span className="text-[#D66A45]">*</span>
                      </label>
                      <select
                        value={categoryId}
                        onChange={(e) => handleCategoryChange(e.target.value, watchedAddName)}
                        className={inputCls}
                      >
                        {SYSTEM_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">SKU</label>
                      <input
                        {...addForm.register('sku')}
                        placeholder="Optional SKU"
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>

                  {classification && (
                    <div
                      className={`flex items-center justify-between rounded-[8px] border px-3 py-2 text-xs ${
                        classification.confidence === 'high'
                          ? 'border-[#C5E0CE] bg-[#E5F1E8]/70 text-[#163B2B]'
                          : classification.confidence === 'medium'
                            ? 'border-[#F3D79B] bg-[#FEF6E7] text-[#C18425]'
                            : 'border-[#E3EAE4] bg-[#F5F8F5] text-[#78877D]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Sparkles className="h-3.5 w-3.5" />
                        {classification.confidence === 'high'
                          ? `Auto-detected · ${classification.categoryName} → ${classification.subcategory}`
                          : classification.confidence === 'medium'
                            ? `Suggested category: ${classification.categoryName}`
                            : 'Category not confidently identified'}
                      </span>
                      {manualOverride && (
                        <span className="text-[11px] font-semibold text-[#2F6B4F]">Corrected</span>
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* Step 2: Pricing & Inventory */}
              {(!guidedMode || step === 2) && (
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Pricing &amp; Inventory
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Cost Price (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        {...addForm.register('purchasePrice')}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Selling Price (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        {...addForm.register('sellingPrice')}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">
                        Opening Stock
                      </label>
                      <input
                        type="number"
                        {...addForm.register('openingStock')}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">Unit</label>
                      <select
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className={inputCls}
                      >
                        <option value="pcs">pcs</option>
                        <option value="kg">kg</option>
                        <option value="pack">pack</option>
                        <option value="bag">bag</option>
                        <option value="bottle">bottle</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-[#172B21]">Reorder</label>
                      <input
                        type="number"
                        value={reorderThreshold}
                        onChange={(e) => setReorderThreshold(Number(e.target.value) || 0)}
                        className={`${inputCls} font-mono-num`}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* Step 3: Supplier & Review */}
              {(!guidedMode || step === 3) && (
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
                    Supplier {guidedMode ? '& Review' : '(Optional)'}
                  </h3>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#172B21]">
                      Preferred Supplier
                    </label>
                    <input
                      type="text"
                      value={supplier}
                      onChange={(e) => setSupplier(e.target.value)}
                      placeholder="e.g., Metro Cash & Carry"
                      className={inputCls}
                    />
                  </div>

                  {guidedMode && (
                    <div className="space-y-2 rounded-[10px] border border-[#C5E0CE] bg-[#E5F1E8]/50 p-4 text-sm">
                      <p className="font-semibold text-[#172B21]">
                        {watchedAdd.name || 'Unnamed Product'}
                      </p>
                      <p className="text-xs text-[#46574D]">
                        Selling: {formatINR(Number(watchedAdd.sellingPrice) || 0)} · Cost:{' '}
                        {formatINR(Number(watchedAdd.purchasePrice) || 0)}
                      </p>
                      <p className="text-xs text-[#46574D]">
                        Opening Stock: {Number(watchedAdd.openingStock) || 0} {unit}
                      </p>
                    </div>
                  )}
                </section>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#E3EAE4] bg-[#F5F8F5]/60 px-6 py-4">
              {guidedMode && step > 1 ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              ) : (
                <Button type="button" variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
              )}

              {guidedMode && step < 3 ? (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setStep((prev) => (prev === 1 ? 2 : 3))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" variant="primary">
                  Create Product
                </Button>
              )}
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
