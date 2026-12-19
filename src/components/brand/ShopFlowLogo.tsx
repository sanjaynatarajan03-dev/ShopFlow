import { cn } from '@/lib/utils/cn';

type LogoVariant = 'full' | 'compact' | 'icon';
type LogoSize = 'sm' | 'md' | 'lg';

interface ShopFlowLogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
}

const heightClasses: Record<LogoSize, string> = {
  sm: 'h-8',
  md: 'h-10',
  lg: 'h-12',
};

export function ShopFlowLogo({ variant = 'full', size = 'md', className }: ShopFlowLogoProps) {
  if (variant === 'icon') {
    return (
      <img
        src="/brand/shopflow-logo.png"
        alt="ShopFlow"
        className={cn('w-auto shrink-0 object-contain', heightClasses[size], className)}
      />
    );
  }

  return (
    <img
      src="/brand/shopflow-logo.png"
      alt="ShopFlow — Manage your business. Simply."
      className={cn('w-auto shrink-0 object-contain', heightClasses[size], className)}
    />
  );
}
