import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function OnboardingCompletePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-full rounded-full bg-[#16A34A]" />
        </div>

        <Card className="p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#16A34A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-[#0F172A]">Your store is ready!</h1>
          <p className="mt-2 text-sm text-[#475569]">
            Shree Ganesh Kirana &amp; General Store has been set up. You can now add products,
            manage stock, and record sales.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link to="/dashboard">
              <Button className="w-full sm:w-auto">Go to Dashboard</Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" className="w-full sm:w-auto">
                Add Products
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
