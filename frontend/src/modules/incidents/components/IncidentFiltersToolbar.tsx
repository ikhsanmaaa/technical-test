import {
  URGENCY_FILTER_OPTIONS,
  type IncidentSortOrder,
  type UrgencyFilterOption,
} from '../../../shared/types/incident.types';

interface IncidentFiltersToolbarProps {
  selectedUrgency: UrgencyFilterOption;
  selectedSort: IncidentSortOrder;
  totalVisibleCount: number;
  onSelectUrgency: (urgencyOption: UrgencyFilterOption) => void;
  onSelectSort: (sortOrder: IncidentSortOrder) => void;
}

export function IncidentFiltersToolbar({
  selectedUrgency,
  selectedSort,
  totalVisibleCount,
  onSelectUrgency,
  onSelectSort,
}: IncidentFiltersToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#e5e0d5] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)] sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filter incidents by urgency"
        className="flex flex-wrap items-center gap-1.5"
      >
        {URGENCY_FILTER_OPTIONS.map((urgencyOption) => {
          const isSelected = selectedUrgency === urgencyOption;
          return (
            <button
              key={urgencyOption}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectUrgency(urgencyOption)}
              className={`min-h-[44px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                isSelected
                  ? 'bg-[#0f5c5c] text-white'
                  : 'bg-transparent text-[#57534e] hover:bg-[#f6f4ef] hover:text-[#1c1917]'
              }`}
            >
              {urgencyOption}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono-tabular text-xs text-[#78716c]">
          {totalVisibleCount} shown
        </span>
        <div
          role="group"
          aria-label="Sort incidents"
          className="inline-flex rounded-lg border border-[#e5e0d5] bg-[#f6f4ef] p-0.5"
        >
          <button
            type="button"
            aria-pressed={selectedSort === 'priority'}
            onClick={() => onSelectSort('priority')}
            className={`min-h-[40px] rounded-md px-3 py-1 text-xs font-semibold transition-all duration-150 ${
              selectedSort === 'priority'
                ? 'bg-white text-[#1c1917] shadow-xs'
                : 'text-[#57534e] hover:text-[#1c1917]'
            }`}
          >
            Priority
          </button>
          <button
            type="button"
            aria-pressed={selectedSort === 'latest'}
            onClick={() => onSelectSort('latest')}
            className={`min-h-[40px] rounded-md px-3 py-1 text-xs font-semibold transition-all duration-150 ${
              selectedSort === 'latest'
                ? 'bg-white text-[#1c1917] shadow-xs'
                : 'text-[#57534e] hover:text-[#1c1917]'
            }`}
          >
            Latest
          </button>
        </div>
      </div>
    </div>
  );
}
