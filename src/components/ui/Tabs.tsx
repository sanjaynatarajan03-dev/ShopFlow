import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
  ariaLabel?: string;
}

export function Tabs<T extends string>({
  items,
  activeTab,
  onChange,
  ariaLabel = 'Section tabs',
}: TabsProps<T>) {
  return (
    <div
      className="inline-flex flex-wrap rounded-[8px] border border-[#E2E8F0] bg-white p-1 shadow-2xs"
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-[6px] px-3.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30',
              isActive
                ? 'bg-[#2563EB] text-white shadow-2xs'
                : 'text-[#475569] hover:text-[#0F172A]',
            )}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
