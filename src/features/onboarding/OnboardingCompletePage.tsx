import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ShopFlowLogo } from '@/components/brand/ShopFlowLogo';
import { Button } from '@/components/ui/Button';

export function OnboardingCompletePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8F5] px-4 py-10 text-[#46574D]">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <ShopFlowLogo variant="full" size="sm" />
          <span className="text-xs font-semibold text-[#2F6B4F]">Step 2 of 2</span>
        </div>

        <div className="rounded-[16px] border border-[#E3EAE4] bg-white p-8 text-center shadow-[0_2px_12px_rgba(23,43,33,0.05)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E5F1E8] text-[#163B2B]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-heading mt-4 text-2xl font-bold text-[#172B21]">
            Your store is ready!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#46574D]">
            Shree Ganesh Kirana &amp; General Store has been set up. You can now add products,
            manage stock, and record sales.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/dashboard">
              <Button variant="primary" className="w-full sm:w-auto">
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="secondary" className="w-full sm:w-auto">
                Add Products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
