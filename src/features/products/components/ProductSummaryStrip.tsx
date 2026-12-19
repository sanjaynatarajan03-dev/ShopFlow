import { AlertTriangle, CheckCircle2, IndianRupee, Package } from 'lucide-react';
import { formatINR } from '@/data/mockData';

interface ProductSummaryStripProps {
  totalCount: number;
  inventoryValue: number;
  activeCount: number;
  lowStockCount: number;
}

export function ProductSummaryStrip({
  totalCount,
  inventoryValue,
  activeCount,
  lowStockCount,
}: ProductSummaryStripProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Total Products — Prominent Forest-Green Surface */}
      <div className="rounded-[12px] border border-[#163B2B] bg-[#163B2B] p-4 text-white">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#C5E0CE] uppercase">
            Total Products
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-white/10 text-[#E5F1E8]">
            <Package className="h-3.5 w-3.5" />
          </div>
        </div>
        <p className="font-mono-num mt-2 text-2xl font-bold text-white">{totalCount}</p>
      </div>

      {/* 2. Inventory Value — Soft Mint Surface */}
      <div className="rounded-[12px] border border-[#C5E0CE] bg-[#E5F1E8] p-4 text-[#163B2B]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#2F6B4F] uppercase">
            Stock Value at Cost
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#163B2B]/10 text-[#163B2B]">
            <IndianRupee className="h-3.5 w-3.5" />
          </div>
        </div>
        <p className="font-mono-num mt-2 text-2xl font-bold text-[#163B2B]">
          {formatINR(inventoryValue)}
        </p>
      </div>

      {/* 3. Active Products — White Surface with Success Indicator */}
      <div className="rounded-[12px] border border-[#E3EAE4] bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
            Active Products
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#E5F1E8] text-[#24834A]">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </div>
        </div>
        <p className="font-mono-num mt-2 text-2xl font-bold text-[#172B21]">{activeCount}</p>
      </div>

      {/* 4. Low Stock — White Surface with Amber Warning Indicator */}
      <div className="rounded-[12px] border border-[#E3EAE4] bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-[#78877D] uppercase">
            Low Stock
          </span>
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-[6px] ${
              lowStockCount > 0 ? 'bg-[#FEF6E7] text-[#C18425]' : 'bg-[#F5F8F5] text-[#78877D]'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
          </div>
        </div>
        <p
          className={`font-mono-num mt-2 text-2xl font-bold ${
            lowStockCount > 0 ? 'text-[#C18425]' : 'text-[#172B21]'
          }`}
        >
          {lowStockCount}
        </p>
      </div>
    </div>
  );
}
