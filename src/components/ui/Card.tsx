import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-[12px] border border-[#E2E8F0] bg-white shadow-2xs', className)}
      {...props}
    >
      {children}
    </div>
  );
}
