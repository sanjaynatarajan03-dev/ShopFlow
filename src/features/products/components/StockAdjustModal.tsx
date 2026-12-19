import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { MockProduct } from '@/data/mockData';

export type StockAdjustmentType = 'add' | 'remove' | 'correction';

interface StockAdjustModalProps {
  product: MockProduct | null;
  onClose: () => void;
  onConfirm: (productId: string, newStock: number, reason: string) => void;
}

export function StockAdjustModal({ product, onClose, onConfirm }: StockAdjustModalProps) {
  const [type, setType] = useState<StockAdjustmentType>('add');
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState('Restock');
  const [note, setNote] = useState('');

  if (!product) return null;

  const resultingStock =
    type === 'add'
      ? product.currentStock + Math.max(0, quantity)
      : type === 'remove'
        ? Math.max(0, product.currentStock - Math.max(0, quantity))
        : Math.max(0, quantity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(product.id, resultingStock, reason);
  };

  return (
    <Dialog open={Boolean(product)} onClose={onClose} title="Adjust Stock">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5] p-3">
          <p className="text-sm font-semibold text-[#172B21]">{product.name}</p>
          <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
            Current Stock: {product.currentStock} {product.unit} → Resulting: {resultingStock}{' '}
            {product.unit}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(['add', 'remove', 'correction'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setType(opt)}
              className={`rounded-[6px] border py-2 text-xs font-semibold capitalize transition-colors ${
                type === opt
                  ? 'border-[#163B2B] bg-[#163B2B] text-white'
                  : 'border-[#E3EAE4] bg-white text-[#46574D] hover:bg-[#F5F8F5]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#172B21]">Quantity</label>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 0)}
              className="font-mono-num h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#172B21]">Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
            >
              <option value="Restock">Restock</option>
              <option value="Damaged / Expired">Damaged / Expired</option>
              <option value="Stock Count Correction">Stock Count Correction</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-[#172B21]">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional reference..."
            className="h-10 w-full rounded-[8px] border border-[#C5E0CE] px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Confirm Adjustment
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
