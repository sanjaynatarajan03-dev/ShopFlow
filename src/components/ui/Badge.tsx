import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const badgeClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F5F8F5] text-[#46574D] border-[#E3EAE4]',
  primary: 'bg-[#E5F1E8] text-[#263B32] border-[#C5E0CE]',
  success: 'bg-[#E5F1E8] text-[#24834A] border-[#C5E0CE]',
  warning: 'bg-[#FEF6E7] text-[#C18425] border-[#F3D79B]',
  danger: 'bg-[#FDECEC] text-[#C74747] border-[#F5C2C2]',
};

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold',
        badgeClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
