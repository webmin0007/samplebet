'use client';

import { Search } from 'lucide-react';

interface DateFilterBarProps {
  fromDate: string;
  toDate: string;
  onFromChange: (val: string) => void;
  onToChange: (val: string) => void;
  onSubmit: () => void;
  showQuickDays?: boolean;
  showAllSelect?: boolean;
  selectValue?: string;
  onSelectChange?: (val: string) => void;
  selectOptions?: string[];
  buttonMode?: 'icon' | 'submit';
}

export function DateFilterBar({
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  onSubmit,
  showQuickDays = false,
  showAllSelect = false,
  selectValue = 'All',
  onSelectChange,
  selectOptions = ['All', 'Sports', 'Casino'],
  buttonMode = 'icon',
}: DateFilterBarProps) {
  const applyDays = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    onFromChange(start.toISOString().split('T')[0]);
    onToChange(end.toISOString().split('T')[0]);
  };

  return (
    <div className="rounded-b-[4px] bg-white p-3 shadow-sm border border-gray-200">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="date"
          value={fromDate}
          onChange={(e) => onFromChange(e.target.value)}
          className="h-9 flex-1 min-w-[140px] rounded-[4px] border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => onToChange(e.target.value)}
          className="h-9 flex-1 min-w-[140px] rounded-[4px] border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#0f2462] focus:outline-none"
        />
        {showAllSelect && onSelectChange && (
          <select
            value={selectValue}
            onChange={(e) => onSelectChange(e.target.value)}
            className="h-9 min-w-[120px] rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
          >
            {selectOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={onSubmit}
          className="flex h-9 items-center justify-center rounded-[4px] bg-[#1a3da6] px-5 text-xs font-bold text-white transition hover:bg-[#0f2462]"
          aria-label="Search"
        >
          {buttonMode === 'icon' ? <Search className="h-4 w-4" /> : 'Submit'}
        </button>
      </div>

      {showQuickDays && (
        <div className="mt-2.5 flex flex-wrap justify-center gap-2">
          {[7, 14, 21].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => applyDays(d)}
              className="rounded border border-gray-200 bg-white px-3 py-1 text-[11px] font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50"
            >
              Last {d} Days
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function EmptyRangeState({ message = 'No data available for selected date range...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="relative mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-red-50/70">
        <svg viewBox="0 0 80 80" className="h-16 w-16" fill="none">
          <rect x="20" y="14" width="34" height="44" rx="4" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="2" />
          <line x1="27" y1="24" x2="47" y2="24" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="27" y1="32" x2="42" y2="32" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="27" y1="40" x2="38" y2="40" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="48" r="11" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.5" />
          <path d="M46 44l8 8M54 44l-8 8" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="58" y1="56" x2="66" y2="64" stroke="#6B7280" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-xs font-medium text-gray-600 max-w-[220px]">{message}</p>
    </div>
  );
}

export function PaginationBar() {
  return (
    <div className="mt-4 flex items-center justify-center gap-2 py-2">
      <button
        type="button"
        disabled
        className="rounded px-2.5 py-1.5 text-xs font-medium text-gray-400 cursor-not-allowed"
      >
        « Previous
      </button>
      <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#0f2462] text-xs font-bold text-white shadow-xs">
        1
      </span>
      <button
        type="button"
        disabled
        className="rounded px-2.5 py-1.5 text-xs font-medium text-gray-400 cursor-not-allowed"
      >
        Next »
      </button>
    </div>
  );
}
