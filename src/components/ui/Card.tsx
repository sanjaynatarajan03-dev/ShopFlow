import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[12px] border border-[#E3EAE4] bg-white text-[#46574D] shadow-[0_1px_2px_rgba(23,43,33,0.04)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
