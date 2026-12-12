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
    <div className="flex flex-col gap-3 rounded-xl border border-[#222c3c] bg-[#141922] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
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
              className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                isSelected
                  ? 'bg-[#f59e0b] text-[#0c0f14]'
                  : 'bg-transparent text-[#94a3b8] hover:bg-[#1e2534] hover:text-[#f1f5f9]'
              }`}
            >
              {urgencyOption}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono-tabular text-xs text-[#94a3b8]">
          {totalVisibleCount} shown
        </span>
        <div
          role="group"
          aria-label="Sort incidents"
          className="inline-flex rounded-lg border border-[#263042] bg-[#0c0f14] p-0.5"
        >
          <button
            type="button"
            aria-pressed={selectedSort === 'priority'}
            onClick={() => onSelectSort('priority')}
            className={`min-h-[40px] rounded-md px-3 py-1 text-xs font-semibold transition-all duration-150 ${
              selectedSort === 'priority'
                ? 'bg-[#1e293b] text-[#f8fafc]'
                : 'text-[#94a3b8] hover:text-[#f1f5f9]'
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
                ? 'bg-[#1e293b] text-[#f8fafc]'
                : 'text-[#94a3b8] hover:text-[#f1f5f9]'
            }`}
          >
            Latest
          </button>
        </div>
      </div>
    </div>
  );
}
