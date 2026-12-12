import { useEffect, useState } from 'react';
import type { IncidentRecord, IncidentUrgency } from '../../../shared/types/incident.types';
import { UrgencyBadge } from '../../../shared/components/StatusBadge';
import type { IncidentFeedState } from '../types/incidentFeed.types';
import { IncidentFiltersToolbar } from './IncidentFiltersToolbar';
import { IncidentInspectorPanel } from './IncidentInspectorPanel';

type IncidentFeedTableProps = IncidentFeedState;

const URGENCY_ACCENT_BAR: Record<IncidentUrgency, string> = {
  Critical: 'bg-[#dc2626]',
  High: 'bg-[#ea580c]',
  Medium: 'bg-[#ca8a04]',
  Low: 'bg-[#a8a29e]',
};

function formatCompactTimestamp(isoTimestamp: string): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsedDate);
}

function hasFailedSync(incidentRecord: IncidentRecord): boolean {
  return (
    incidentRecord.notion_status === 'FAILED' ||
    incidentRecord.whatsapp_status === 'FAILED'
  );
}

export function IncidentFeedTable({
  incidents,
  selectedUrgency,
  selectedSort,
  isLoading,
  errorMessage,
  updatingIncidentIdentifier,
  retryingIncidentIdentifier,
  actionFeedback,
  setSelectedUrgency,
  setSelectedSort,
  reloadIncidents,
  handleCategoryOverride,
  handleRetrySync,
  dismissActionFeedback,
}: IncidentFeedTableProps) {
  const [selectedIncidentIdentifier, setSelectedIncidentIdentifier] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (incidents.length === 0) {
      setSelectedIncidentIdentifier(null);
      return;
    }

    const stillExists = incidents.some(
      (incidentRecord) => incidentRecord.id === selectedIncidentIdentifier,
    );
    if (!stillExists) {
      setSelectedIncidentIdentifier(incidents[0].id);
    }
  }, [incidents, selectedIncidentIdentifier]);

  const activeIncidentRecord =
    incidents.find(
      (incidentRecord) => incidentRecord.id === selectedIncidentIdentifier,
    ) ?? incidents[0] ?? null;

  return (
    <section aria-label="Incident feed" className="flex flex-col gap-4">
      <IncidentFiltersToolbar
        selectedUrgency={selectedUrgency}
        selectedSort={selectedSort}
        totalVisibleCount={incidents.length}
        onSelectUrgency={setSelectedUrgency}
        onSelectSort={setSelectedSort}
      />

      {actionFeedback && (
        <div
          role={actionFeedback.tone === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`animate-banner-enter flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
            actionFeedback.tone === 'error'
              ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
              : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]'
          }`}
        >
          <span>{actionFeedback.message}</span>
          <button
            type="button"
            onClick={dismissActionFeedback}
            className="min-h-[44px] min-w-[44px] rounded-md px-2 text-xs font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {isLoading && incidents.length === 0 ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="animate-skeleton-shimmer h-20 rounded-xl" />
            <div className="animate-skeleton-shimmer h-20 rounded-xl" />
            <div className="animate-skeleton-shimmer h-20 rounded-xl" />
          </div>
          <div className="animate-skeleton-shimmer h-80 rounded-xl lg:col-span-7" />
        </div>
      ) : errorMessage && incidents.length === 0 ? (
        <div
          role="alert"
          className="animate-banner-enter flex flex-col gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-[#b91c1c]">
              Could not load incidents
            </h2>
            <p className="mt-1 text-sm text-[#991b1b]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reloadIncidents}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#b91c1c] bg-white px-4 py-2 text-sm font-medium text-[#b91c1c] transition-colors hover:bg-[#fee2e2]"
          >
            Retry Feed
          </button>
        </div>
      ) : incidents.length === 0 ? (
        <div className="rounded-xl border border-[#e5e0d5] bg-white p-8 text-center shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <h2 className="text-base font-semibold text-[#1c1917]">
            {selectedUrgency === 'All'
              ? 'No incidents recorded yet'
              : `No ${selectedUrgency} urgency incidents found`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534e]">
            {selectedUrgency === 'All'
              ? 'Incoming customer messages sent to POST /api/webhooks/incoming-message will appear here after triage.'
              : 'There are currently no incidents matching this urgency level. Reset the filter to view all incidents.'}
          </p>
          {selectedUrgency !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedUrgency('All')}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f5c5c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0b4646]"
            >
              Show All Urgencies
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Scannable Incident List */}
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            {incidents.map((incidentRecord, rowIndex) => {
              const isSelected = activeIncidentRecord?.id === incidentRecord.id;
              const hasFailure = hasFailedSync(incidentRecord);
              const animationDelayMilliseconds = Math.min(rowIndex * 40, 280);

              return (
                <button
                  key={incidentRecord.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedIncidentIdentifier(incidentRecord.id)}
                  style={{ animationDelay: `${animationDelayMilliseconds}ms` }}
                  className={`animate-incident-row relative flex w-full flex-col gap-2 overflow-hidden rounded-xl border p-4 pl-5 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-[#0f5c5c] bg-[#f2f9f8] shadow-[0_2px_8px_rgba(15,92,92,0.08)]'
                      : 'border-[#e5e0d5] bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)] hover:border-[#c7c0b2] hover:bg-[#faf8f4]'
                  }`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1 ${URGENCY_ACCENT_BAR[incidentRecord.urgency]}`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1c1917]">
                        {incidentRecord.customer_name}
                      </p>
                      <p className="font-mono-tabular text-xs text-[#78716c]">
                        {formatCompactTimestamp(incidentRecord.received_at)}
                      </p>
                    </div>
                    <UrgencyBadge urgency={incidentRecord.urgency} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="rounded-md border border-[#e5e0d5] bg-[#f6f4ef] px-2 py-0.5 text-xs font-medium text-[#44403c]">
                      {incidentRecord.category}
                      {incidentRecord.is_manual_override ? ' (Manual)' : ''}
                    </span>

                    <div className="text-xs">
                      {hasFailure ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#b91c1c]">
                          <span
                            className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#dc2626]"
                            aria-hidden="true"
                          />
                          Sync Failed
                        </span>
                      ) : incidentRecord.notion_status === 'SUCCESS' ||
                        incidentRecord.whatsapp_status === 'SUCCESS' ? (
                        <span className="font-medium text-[#15803d]">Synced</span>
                      ) : (
                        <span className="text-[#78716c]">Skipped</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Incident Detail */}
          {activeIncidentRecord && (
            <div className="lg:sticky lg:top-20 lg:col-span-7">
              <IncidentInspectorPanel
                incidentRecord={activeIncidentRecord}
                isUpdatingCategory={
                  updatingIncidentIdentifier === activeIncidentRecord.id
                }
                isRetryingSync={
                  retryingIncidentIdentifier === activeIncidentRecord.id
                }
                onOverrideCategory={handleCategoryOverride}
                onRetrySync={handleRetrySync}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
