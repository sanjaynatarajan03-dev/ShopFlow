import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'ticket' | 'secondary' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#263B32] text-white border border-[#263B32] border-b-[3px] border-b-[#D66A45] hover:bg-[#1E3028] focus-visible:ring-[#263B32]/30',
  ticket:
    'bg-[#D66A45] text-white border border-[#C05835] border-l-[4px] border-l-[#263B32]/30 hover:bg-[#C65C38] focus-visible:ring-[#D66A45]/35',
  secondary:
    'bg-white text-[#263B32] border border-[#263B32]/30 hover:border-[#263B32] hover:bg-[#F5F8F5] focus-visible:ring-[#263B32]/25',
  outline:
    'bg-white text-[#172B21] border border-[#E3EAE4] hover:border-[#C5E0CE] hover:bg-[#F5F8F5] focus-visible:ring-[#263B32]/20',
  danger:
    'bg-[#A83D35] text-white border border-[#A83D35] hover:bg-[#8F322B] focus-visible:ring-[#A83D35]/30',
  ghost:
    'bg-transparent text-[#263B32] border border-transparent hover:underline underline-offset-4 focus-visible:ring-[#263B32]/20',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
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
  const isDisabled = disabled || isLoading;

  return (
    <button
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[6px] font-medium transition-all duration-[180ms] ease-out focus:outline-none focus-visible:ring-2',
        !isDisabled && 'hover:-translate-y-[3px] active:scale-[0.97] active:duration-[100ms]',
        isDisabled && 'cursor-not-allowed opacity-50',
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
