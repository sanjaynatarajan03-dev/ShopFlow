import { Plus, Printer } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { formatINR } from '@/data/mockData';

export interface SaleLineItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface PersistedSale {
  id: string;
  date: string;
  time: string;
  customer: string;
  items: SaleLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
  paymentMethod: string;
}

interface ReceiptModalProps {
  sale: PersistedSale | null;
  onClose: () => void;
  onNewSale?: () => void;
}

export function ReceiptModal({ sale, onClose, onNewSale }: ReceiptModalProps) {
  if (!sale) return null;

  return (
    <Dialog open={Boolean(sale)} onClose={onClose} title={`Invoice — ${sale.id}`}>
      <div className="space-y-4 text-sm">
        {/* Business Header */}
        <div className="border-b border-dashed border-[#E3EAE4] pb-3 text-center">
          <p className="font-heading text-base font-bold text-[#172B21]">
            Shree Ganesh Kirana &amp; General Store
          </p>
          <p className="font-mono-num mt-0.5 text-xs text-[#78877D]">
            {sale.id} · {sale.date} {sale.time}
          </p>
        </div>

        {/* Customer & Payment */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#78877D]">
            Customer: <strong className="text-[#172B21]">{sale.customer}</strong>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[#78877D]">{sale.paymentMethod}</span>
            <Badge variant={sale.paymentStatus === 'Paid' ? 'success' : 'warning'}>
              {sale.paymentStatus}
            </Badge>
          </div>
        </div>

        {/* Line Items */}
        <div className="max-h-52 divide-y divide-[#E3EAE4] overflow-y-auto rounded-[8px] border border-[#E3EAE4] bg-[#F5F8F5]/50">
          {sale.items.length === 0 ? (
            <p className="p-3 text-xs text-[#78877D]">Summary record (items not itemized).</p>
          ) : (
            sale.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#172B21]">{item.name}</p>
                  <p className="font-mono-num text-[#78877D]">
                    {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono-num shrink-0 font-semibold text-[#172B21]">
                  {formatINR(item.lineTotal)}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Totals */}
        <div className="space-y-1.5 border-t border-dashed border-[#E3EAE4] pt-3 text-xs">
          <div className="flex justify-between text-[#46574D]">
            <span>Subtotal</span>
            <span className="font-mono-num">{formatINR(sale.subtotal)}</span>
          </div>
          {sale.discount > 0 && (
            <div className="flex justify-between text-[#24834A]">
              <span>Discount</span>
              <span className="font-mono-num">-{formatINR(sale.discount)}</span>
            </div>
          )}
          <div className="flex justify-between pt-1 text-base font-bold text-[#172B21]">
            <span>Grand Total</span>
            <span className="font-mono-num text-[#163B2B]">{formatINR(sale.total)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-2 border-t border-[#E3EAE4] pt-4">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Receipt
          </Button>
          {onNewSale && (
            <Button variant="primary" size="sm" onClick={onNewSale}>
              <Plus className="h-4 w-4" />
              New Sale
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
