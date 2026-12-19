import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, id, className, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-[13px] font-medium text-[#0F172A]">
            {label}
            {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-10 w-full rounded-[8px] border border-[#C5E0CE] bg-white px-3.5 text-sm text-[#172B21] transition-colors duration-150 placeholder:text-[#78877D] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none disabled:bg-[#F5F8F5] disabled:text-[#78877D]',
            error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-[#DC2626]">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-[#64748B]">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
