import type { ReactNode } from 'react';
import { Store } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#2563EB] text-white">
          <Store className="h-5 w-5" />
        </div>
        <div>
          <p className="text-lg font-semibold text-[#0F172A]">ShopFlow</p>
          <p className="text-xs text-[#64748B]">Manage your business. Simply.</p>
        </div>
      </div>

      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#0F172A]">{title}</h1>
          <p className="mt-1 text-sm text-[#475569]">{subtitle}</p>
        </div>
        {children}
      </Card>
    </div>
  );
}
