import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E2E8F0] bg-white px-6 py-12 text-center">
      {icon && <div className="text-[#64748B]">{icon}</div>}
      <p className="mt-3 text-sm font-medium text-[#0F172A]">{title}</p>
      {description && <p className="mt-1 text-[13px] text-[#64748B]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
