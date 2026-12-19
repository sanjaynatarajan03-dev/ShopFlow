import { useEffect } from 'react';
import { Archive, Pencil, SlidersHorizontal, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatINR, type MockProduct } from '@/data/mockData';

export interface ProductMovement {
  id: string;
  productId: string;
  type: 'Addition' | 'Reduction' | 'Adjustment' | 'Opening';
  quantity: number;
  previousStock?: number;
  resultingStock?: number;
  reference: string;
  date: string;
}

interface ProductInspectorProps {
  product: MockProduct | null;
  categoryName: string;
  isArchived: boolean;
  movements?: ProductMovement[];
  onClose: () => void;
  onEdit: (product: MockProduct) => void;
  onAdjustStock: (product: MockProduct) => void;
  onArchive: (product: MockProduct) => void;
}

export function ProductInspector({
  product,
  categoryName,
  isArchived,
  movements = [],
  onClose,
  onEdit,
  onAdjustStock,
  onArchive,
}: ProductInspectorProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const marginAmount = product.sellingPrice - product.purchasePrice;
  const marginPercent =
    product.sellingPrice > 0 ? ((marginAmount / product.sellingPrice) * 100).toFixed(1) : '0.0';

  const stockStatus =
    product.currentStock <= 0
      ? { label: 'Out of Stock', variant: 'danger' as const }
      : product.currentStock <= product.reorderThreshold
        ? { label: 'Low Stock', variant: 'warning' as const }
        : { label: 'Healthy', variant: 'success' as const };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#172B21]/25 backdrop-blur-[1px] transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="sf-page-enter relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-[#E3EAE4] bg-white shadow-2xl shadow-[#172B21]/15"
        aria-label="Product Inspector"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E3EAE4] px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant={isArchived ? 'neutral' : 'primary'}>
                {isArchived ? 'Archived' : 'Active'}
              </Badge>
              <span className="font-mono-num text-xs text-[#78877D]">{product.id}</span>
            </div>
            <h2 className="font-heading mt-2 text-lg font-semibold text-[#172B21]">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product inspector"
            className="rounded-[8px] p-1.5 text-[#78877D] transition-colors hover:bg-[#F5F8F5] hover:text-[#172B21]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Product Identity */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Product Identity
            </h3>
            <div className="grid grid-cols-2 gap-3 rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5]/60 p-4 text-sm">
              <div>
                <p className="text-xs text-[#78877D]">SKU</p>
                <p className="font-mono-num mt-0.5 font-medium text-[#172B21]">
                  {product.sku || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#78877D]">Category</p>
                <p className="mt-0.5 font-medium text-[#172B21]">{categoryName}</p>
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Pricing &amp; Margin
            </h3>
            <div className="grid grid-cols-3 gap-3 rounded-[10px] border border-[#E3EAE4] bg-white p-4">
              <div>
                <p className="text-xs text-[#78877D]">Selling</p>
                <p className="font-mono-num mt-0.5 text-base font-bold text-[#172B21]">
                  {formatINR(product.sellingPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#78877D]">Cost</p>
                <p className="font-mono-num mt-0.5 text-base font-semibold text-[#46574D]">
                  {formatINR(product.purchasePrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#78877D]">Margin</p>
                <p className="font-mono-num mt-0.5 text-base font-semibold text-[#24834A]">
                  {marginPercent}%
                </p>
              </div>
            </div>
          </section>

          {/* Inventory */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Inventory
            </h3>
            <div className="space-y-3 rounded-[10px] border border-[#E3EAE4] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#46574D]">Current Stock</span>
                <span className="font-mono-num text-base font-bold text-[#172B21]">
                  {product.currentStock} {product.unit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#46574D]">Reorder Level</span>
                <span className="font-mono-num text-sm font-medium text-[#46574D]">
                  {product.reorderThreshold} {product.unit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#46574D]">Stock Value at Cost</span>
                <span className="font-mono-num text-sm font-semibold text-[#163B2B]">
                  {formatINR(
                    Math.max(0, product.currentStock) *
                      (Number.isFinite(product.purchasePrice) ? product.purchasePrice : 0),
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#46574D]">Status</span>
                <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
              </div>
            </div>
          </section>

          {/* Stock History */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              Stock History
            </h3>
            {movements.length === 0 ? (
              <div className="rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5]/60 p-4 text-xs text-[#78877D]">
                No stock movements recorded for this product yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E3EAE4] rounded-[10px] border border-[#E3EAE4] bg-white">
                {movements.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172B21]">
                        {m.type} · <span className="font-normal text-[#46574D]">{m.reference}</span>
                      </p>
                      <p className="font-mono-num mt-0.5 text-[11px] text-[#78877D]">
                        {m.date}
                        {m.previousStock !== undefined && m.resultingStock !== undefined
                          ? ` · ${m.previousStock} → ${m.resultingStock}`
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`font-mono-num shrink-0 text-xs font-semibold ${
                        m.quantity > 0
                          ? 'text-[#24834A]'
                          : m.quantity < 0
                            ? 'text-[#C74747]'
                            : 'text-[#C18425]'
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E3EAE4] bg-[#F5F8F5]/60 px-6 py-4">
          <Button variant="primary" size="sm" onClick={() => onEdit(product)} className="flex-1">
            <Pencil className="h-3.5 w-3.5" />
            Edit Product
          </Button>
          {!isArchived && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onAdjustStock(product)}
                className="flex-1"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Adjust Stock
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onArchive(product)}
                aria-label="Archive Product"
                className="text-[#C74747] hover:border-[#F5C2C2] hover:bg-[#FDECEC]"
              >
                <Archive className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
