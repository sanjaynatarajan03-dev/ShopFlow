interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: DateRangePickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="date"
        value={startDate}
        onChange={(e) => onStartDateChange(e.target.value)}
        aria-label="Start date"
        className="h-10 rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
      />
      <span className="text-xs text-[#64748B]">to</span>
      <input
        type="date"
        value={endDate}
        onChange={(e) => onEndDateChange(e.target.value)}
        aria-label="End date"
        className="h-10 rounded-[8px] border border-[#C5E0CE] bg-white px-3 text-sm text-[#172B21] focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 focus:outline-none"
      />
    </div>
  );
}
