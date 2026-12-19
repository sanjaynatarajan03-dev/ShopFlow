import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, className, children, ...props }, ref) => {
    const selectId = id ?? props.name;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-[13px] font-medium text-[#0F172A]">
            {label}
            {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] transition-colors duration-150 focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none disabled:bg-[#F5F8F5]',
            error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-[#DC2626]">{error}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
