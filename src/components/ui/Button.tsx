import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus:ring-[#2563EB]/30 border border-transparent',
  secondary:
    'bg-[#DBEAFE] text-[#1D4ED8] hover:bg-blue-200/80 focus:ring-[#2563EB]/20 border border-transparent',
  outline:
    'bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50 focus:ring-[#2563EB]/20',
  danger:
    'bg-[#DC2626] text-white hover:bg-red-700 focus:ring-[#DC2626]/30 border border-transparent',
  ghost:
    'bg-transparent text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] focus:ring-[#2563EB]/20 border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
