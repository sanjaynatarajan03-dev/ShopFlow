import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { formatINR } from '@/data/mockData';

interface PaymentModalProps {
  open: boolean;
  totalAmount: number;
  customerName: string;
  onClose: () => void;
  onConfirm: (paymentMethod: 'Cash' | 'UPI' | 'Card', amountReceived: number) => void;
}

export function PaymentModal({
  open,
  totalAmount,
  customerName,
  onClose,
  onConfirm,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Card'>('UPI');
  const [amountReceived, setAmountReceived] = useState(String(totalAmount));
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const receivedNum = Number(amountReceived) || 0;
  const changeToReturn = paymentMethod === 'Cash' ? Math.max(0, receivedNum - totalAmount) : 0;
  const isInsufficient = paymentMethod === 'Cash' && receivedNum < totalAmount;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isInsufficient) return;
    setIsSubmitting(true);
    onConfirm(paymentMethod, paymentMethod === 'Cash' ? receivedNum : totalAmount);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onClose={onClose} title="Payment Checkout">
      <form onSubmit={handleConfirm} className="space-y-5">
        <div className="rounded-[10px] border border-[#C5E0CE] bg-[#E5F1E8]/60 p-4">
          <div className="flex items-center justify-between text-xs text-[#46574D]">
            <span>Customer</span>
            <span className="font-semibold text-[#172B21]">{customerName}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm font-medium text-[#172B21]">Invoice Amount</span>
            <span className="font-mono-num text-2xl font-bold text-[#163B2B]">
              {formatINR(totalAmount)}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold tracking-wide text-[#78877D] uppercase">
            Payment Method
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['UPI', 'Cash', 'Card'] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => {
                  setPaymentMethod(method);
                  setAmountReceived(String(totalAmount));
                }}
                className={`h-11 rounded-[8px] border text-sm font-semibold transition-colors ${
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
          <div className="space-y-3 rounded-[10px] border border-[#E3EAE4] bg-[#F5F8F5] p-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#172B21]">Cash Received (₹)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                className="font-mono-num h-11 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#46574D]">Change to Return</span>
              <span className="font-mono-num font-bold text-[#24834A]">
                {formatINR(changeToReturn)}
              </span>
            </div>
            {isInsufficient && (
              <p className="text-xs font-medium text-[#C74747]">
                Received amount is less than the invoice total.
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[#E3EAE4] pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || isInsufficient}
            isLoading={isSubmitting}
          >
            <CheckCircle2 className="h-4 w-4" />
            Complete Sale
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
