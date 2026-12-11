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
    <div className="flex flex-col gap-4 rounded-xl border border-[#e4e4e7] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#52525b]">
          Filter by Urgency
        </span>
        <div
          role="group"
          aria-label="Filter incidents by urgency"
          className="flex flex-wrap items-center gap-2"
        >
          {URGENCY_FILTER_OPTIONS.map((urgencyOption) => {
            const isSelected = selectedUrgency === urgencyOption;
            return (
              <button
                key={urgencyOption}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectUrgency(urgencyOption)}
                className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? 'border-[#0f4c81] bg-[#0f4c81] text-white'
                    : 'border-[#d4d4d8] bg-white text-[#18181b] hover:bg-[#f4f4f5]'
                }`}
              >
                {urgencyOption}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 lg:items-end">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#52525b]">
          Sort Order ({totalVisibleCount} shown)
        </span>
        <div
          role="group"
          aria-label="Sort incidents"
          className="inline-flex rounded-lg border border-[#d4d4d8] bg-[#f4f4f5] p-1"
        >
          <button
            type="button"
            aria-pressed={selectedSort === 'priority'}
            onClick={() => onSelectSort('priority')}
            className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              selectedSort === 'priority'
                ? 'bg-white text-[#18181b] shadow-xs'
                : 'text-[#52525b] hover:text-[#18181b]'
            }`}
          >
            Priority
          </button>
          <button
            type="button"
            aria-pressed={selectedSort === 'latest'}
            onClick={() => onSelectSort('latest')}
            className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              selectedSort === 'latest'
                ? 'bg-white text-[#18181b] shadow-xs'
                : 'text-[#52525b] hover:text-[#18181b]'
            }`}
          >
            Latest
          </button>
        </div>
      </div>
    </div>
  );
}
