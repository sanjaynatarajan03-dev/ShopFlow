import { useState } from 'react';
import { Archive, Eye, MoreHorizontal, Pencil, SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatINR, type MockProduct } from '@/data/mockData';
import { cn } from '@/lib/utils/cn';

interface StockLedgerProps {
  products: MockProduct[];
  selectedId: string | null;
  categoryMap: Record<string, string>;
  isArchivedView: boolean;
  onSelect: (product: MockProduct) => void;
  onEdit: (product: MockProduct) => void;
  onAdjustStock: (product: MockProduct) => void;
  onArchive: (product: MockProduct) => void;
}

function getStockStatus(product: MockProduct) {
  if (product.currentStock <= 0) {
    return { label: 'Out of Stock', variant: 'danger' as const };
  }
  if (product.currentStock <= product.reorderThreshold) {
    return { label: 'Low Stock', variant: 'warning' as const };
  }
  return { label: 'Healthy', variant: 'success' as const };
}

export function StockLedger({
  products,
  selectedId,
  categoryMap,
  isArchivedView,
  onSelect,
  onEdit,
  onAdjustStock,
  onArchive,
}: StockLedgerProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#E3EAE4] bg-white">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E3EAE4] bg-[#F5F8F5] text-xs font-semibold tracking-wide text-[#78877D] uppercase">
              <th className="px-5 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Selling Price</th>
              <th className="hidden px-4 py-3 text-right lg:table-cell">Cost Price</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3EAE4]">
            {products.map((product) => {
              const status = getStockStatus(product);
              const isSelected = selectedId === product.id;

              return (
                <tr
                  key={product.id}
                  onClick={() => onSelect(product)}
                  className={cn(
                    'cursor-pointer transition-colors duration-150',
                    isSelected ? 'bg-[#E5F1E8]/70' : 'hover:bg-[#E5F1E8]/35',
                  )}
                >
                  <td className="px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#172B21]">{product.name}</p>
                      <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
                        {product.sku || product.id}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[#46574D]">
                    {categoryMap[product.categoryId] ?? 'Uncategorized'}
                  </td>
                  <td className="font-mono-num px-4 py-3.5 text-right text-[15px] font-semibold text-[#172B21]">
                    {formatINR(product.sellingPrice)}
                  </td>
                  <td className="font-mono-num hidden px-4 py-3.5 text-right text-sm text-[#78877D] lg:table-cell">
                    {formatINR(product.purchasePrice)}
                  </td>
                  <td className="font-mono-num px-4 py-3.5 text-right text-sm font-medium text-[#172B21]">
                    {product.currentStock}{' '}
                    <span className="text-xs font-normal text-[#78877D]">{product.unit}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </td>
                  <td
                    className="relative px-5 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === product.id ? null : product.id))
                      }
                      aria-label={`Actions for ${product.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#46574D] transition-colors hover:bg-[#E5F1E8] hover:text-[#163B2B]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {openMenuId === product.id && (
                      <div className="sf-dropdown-enter absolute right-5 z-20 mt-1 w-44 rounded-[10px] border border-[#E3EAE4] bg-white p-1.5 text-left shadow-lg shadow-[#172B21]/10">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onSelect(product);
                          }}
                          className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-xs font-medium text-[#172B21] hover:bg-[#F5F8F5]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#2F6B4F]" />
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onEdit(product);
                          }}
                          className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-xs font-medium text-[#172B21] hover:bg-[#F5F8F5]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#2F6B4F]" />
                          Edit Product
                        </button>
                        {!isArchivedView && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onAdjustStock(product);
                              }}
                              className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-xs font-medium text-[#172B21] hover:bg-[#F5F8F5]"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2F6B4F]" />
                              Adjust Stock
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onArchive(product);
                              }}
                              className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-xs font-medium text-[#C74747] hover:bg-[#FDECEC]"
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive Product
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact List */}
      <div className="divide-y divide-[#E3EAE4] md:hidden">
        {products.map((product) => {
          const status = getStockStatus(product);
          const isSelected = selectedId === product.id;

          return (
            <div
              key={product.id}
              onClick={() => onSelect(product)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 transition-colors',
                isSelected ? 'bg-[#E5F1E8]/70' : 'hover:bg-[#F5F8F5]',
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#172B21]">{product.name}</p>
                <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
                  {product.sku || product.id} · {product.currentStock} {product.unit}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono-num text-sm font-semibold text-[#172B21]">
                  {formatINR(product.sellingPrice)}
                </p>
                <Badge variant={status.variant} className="mt-1">
                  {status.label}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
