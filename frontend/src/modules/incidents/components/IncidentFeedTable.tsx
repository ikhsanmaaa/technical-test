import { useEffect, useState } from 'react';
import type { IncidentRecord, IncidentUrgency } from '../../../shared/types/incident.types';
import { UrgencyBadge } from '../../../shared/components/StatusBadge';
import type { IncidentFeedState } from '../types/incidentFeed.types';
import { IncidentFiltersToolbar } from './IncidentFiltersToolbar';
import { IncidentInspectorPanel } from './IncidentInspectorPanel';

type IncidentFeedTableProps = IncidentFeedState;

const URGENCY_ACCENT_BAR: Record<IncidentUrgency, string> = {
  Critical: 'bg-[#ef4444]',
  High: 'bg-[#f97316]',
  Medium: 'bg-[#eab308]',
  Low: 'bg-[#475569]',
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
    <section aria-label="Incident dispatch workbench" className="flex flex-col gap-4">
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
              ? 'border-[#7f1d1d] bg-[#2a1215] text-[#fca5a5]'
              : 'border-[#166534] bg-[#0f261a] text-[#86efac]'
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
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-3 rounded-xl border border-[#222c3c] bg-[#141922] p-4 lg:col-span-5">
            <div className="animate-skeleton-shimmer h-20 rounded-lg" />
            <div className="animate-skeleton-shimmer h-20 rounded-lg" />
            <div className="animate-skeleton-shimmer h-20 rounded-lg" />
          </div>
          <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-5 lg:col-span-7">
            <div className="animate-skeleton-shimmer h-64 rounded-lg" />
          </div>
        </div>
      ) : errorMessage && incidents.length === 0 ? (
        <div
          role="alert"
          className="animate-banner-enter flex flex-col gap-3 rounded-xl border border-[#7f1d1d] bg-[#2a1215] p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-[#fca5a5]">
              Could not load incidents
            </h2>
            <p className="mt-1 text-sm text-[#fecaca]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reloadIncidents}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#f87171] bg-[#141922] px-4 py-2 text-sm font-medium text-[#fca5a5] transition-colors hover:bg-[#3b151a]"
          >
            Retry Feed
          </button>
        </div>
      ) : incidents.length === 0 ? (
        <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-8 text-center">
          <h2 className="text-base font-semibold text-[#f8fafc]">
            {selectedUrgency === 'All'
              ? 'No incidents recorded yet'
              : `No ${selectedUrgency} urgency incidents found`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#94a3b8]">
            {selectedUrgency === 'All'
              ? 'Incoming customer messages sent to POST /api/webhooks/incoming-message will appear here after triage.'
              : 'There are currently no incidents matching this urgency level. Reset the filter to view all incidents.'}
          </p>
          {selectedUrgency !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedUrgency('All')}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#f59e0b] px-4 py-2 text-sm font-semibold text-[#0c0f14] transition-colors hover:bg-[#fbbf24]"
            >
              Show All Urgencies
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Master Queue Stream */}
          <div className="flex flex-col gap-2 lg:col-span-5">
            {incidents.map((incidentRecord, rowIndex) => {
              const isSelected = activeIncidentRecord?.id === incidentRecord.id;
              const hasFailure = hasFailedSync(incidentRecord);
              const animationDelayMilliseconds = Math.min(rowIndex * 45, 320);

              return (
                <button
                  key={incidentRecord.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedIncidentIdentifier(incidentRecord.id)}
                  style={{ animationDelay: `${animationDelayMilliseconds}ms` }}
                  className={`animate-incident-row group relative flex w-full flex-col gap-2 overflow-hidden rounded-xl border p-4 pl-5 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-[#f59e0b] bg-[#1a2232]'
                      : 'border-[#222c3c] bg-[#141922] hover:border-[#3b4a63] hover:bg-[#18202e]'
                  }`}
                >
                  {/* Functional Urgency Indicator Bar */}
                  <span
                    className={`absolute inset-y-0 left-0 w-1 ${URGENCY_ACCENT_BAR[incidentRecord.urgency]}`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#f8fafc]">
                        {incidentRecord.customer_name}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-[#64748b]">
                        {formatCompactTimestamp(incidentRecord.received_at)}
                      </p>
                    </div>
                    <UrgencyBadge urgency={incidentRecord.urgency} />
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-[#cbd5e1]">
                    {incidentRecord.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="rounded-md border border-[#263042] bg-[#0c0f14] px-2 py-0.5 text-[11px] font-medium text-[#94a3b8]">
                      {incidentRecord.category}
                      {incidentRecord.is_manual_override ? ' (Manual)' : ''}
                    </span>

                    <div className="flex items-center gap-2 text-[11px]">
                      {hasFailure ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#fca5a5]">
                          <span
                            className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#f87171]"
                            aria-hidden="true"
                          />
                          Sync Failed
                        </span>
                      ) : incidentRecord.notion_status === 'SUCCESS' ||
                        incidentRecord.whatsapp_status === 'SUCCESS' ? (
                        <span className="font-medium text-[#86efac]">Synced</span>
                      ) : (
                        <span className="text-[#64748b]">Skipped</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Inspector Panel */}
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
