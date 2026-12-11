import {
  ALLOWED_INCIDENT_CATEGORIES,
  type IncidentCategory,
  type IncidentRecord,
} from '../../../shared/types/incident.types';
import {
  SentimentBadge,
  SyncStatusBadge,
  UrgencyBadge,
} from '../../../shared/components/StatusBadge';
import type { IncidentFeedState } from '../types/incidentFeed.types';
import { IncidentFiltersToolbar } from './IncidentFiltersToolbar';

type IncidentFeedTableProps = IncidentFeedState;

function formatReceivedTimestamp(isoTimestamp: string): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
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
  return (
    <section aria-label="Incident feed" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-lg font-semibold text-[#18181b]">
          Incident Feed
        </h2>
        <p className="text-xs text-[#52525b]">
          Sorted by {selectedSort === 'priority' ? 'highest urgency first' : 'most recent message first'}
        </p>
      </div>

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
          className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
            actionFeedback.tone === 'error'
              ? 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
              : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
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
          className="rounded-xl border border-[#e4e4e7] bg-white p-6"
        >
          <p className="text-sm font-medium text-[#52525b]">
            Loading incidents from backend...
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <div className="h-16 rounded-lg bg-[#f4f4f5]" />
            <div className="h-16 rounded-lg bg-[#f4f4f5]" />
            <div className="h-16 rounded-lg bg-[#f4f4f5]" />
          </div>
        </div>
      ) : errorMessage && incidents.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#991b1b]">
              Could not load incidents
            </h3>
            <p className="mt-1 text-sm text-[#7f1d1d]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reloadIncidents}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#991b1b] bg-white px-4 py-2 text-sm font-medium text-[#991b1b] transition-colors hover:bg-[#fee2e2]"
          >
            Retry Feed
          </button>
        </div>
      ) : incidents.length === 0 ? (
        <div className="rounded-xl border border-[#e4e4e7] bg-white p-8 text-center">
          <h3 className="text-base font-semibold text-[#18181b]">
            {selectedUrgency === 'All'
              ? 'No incidents recorded yet'
              : `No ${selectedUrgency} urgency incidents found`}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#52525b]">
            {selectedUrgency === 'All'
              ? 'Incoming customer messages sent to POST /api/webhooks/incoming-message will appear here after triage.'
              : 'There are currently no incidents matching this urgency level. Reset the filter to view all incidents.'}
          </p>
          {selectedUrgency !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedUrgency('All')}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f4c81] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0c3d68]"
            >
              Show All Urgencies
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table view */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#e4e4e7] bg-white lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4e4e7] bg-[#fafaf9] text-xs font-semibold uppercase tracking-wide text-[#52525b]">
                  <th scope="col" className="px-4 py-3">
                    Customer and Summary
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Urgency and Sentiment
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category Override
                  </th>
                  <th scope="col" className="px-4 py-3">
                    External Sync Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e4e7]">
                {incidents.map((incidentRecord) => {
                  const isUpdatingCategory = updatingIncidentIdentifier === incidentRecord.id;
                  const isRetryingSync = retryingIncidentIdentifier === incidentRecord.id;
                  const canRetrySync = hasFailedSync(incidentRecord);
                  const categorySelectIdentifier = `desktop-category-${incidentRecord.id}`;

                  return (
                    <tr
                      key={incidentRecord.id}
                      className="align-top transition-colors hover:bg-[#fafaf9]"
                    >
                      <td className="max-w-md px-4 py-4">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-[#18181b]">
                            {incidentRecord.customer_name}
                          </span>
                          <span className="text-xs text-[#52525b] tabular-nums">
                            {incidentRecord.sender_phone}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-medium text-[#18181b]">
                          {incidentRecord.summary}
                        </p>
                        <p className="mt-1 text-xs text-[#52525b]">
                          Original message: {incidentRecord.message_text}
                        </p>
                        <p className="mt-1.5 text-xs text-[#52525b] tabular-nums">
                          {incidentRecord.message_id} | {formatReceivedTimestamp(incidentRecord.received_at)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <UrgencyBadge urgency={incidentRecord.urgency} />
                          <SentimentBadge sentiment={incidentRecord.sentiment} />
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor={categorySelectIdentifier}
                            className="sr-only"
                          >
                            Category for {incidentRecord.customer_name}
                          </label>
                          <select
                            id={categorySelectIdentifier}
                            value={incidentRecord.category}
                            disabled={isUpdatingCategory}
                            onChange={(changeEvent) => {
                              const nextCategory = changeEvent.target.value as IncidentCategory;
                              void handleCategoryOverride(incidentRecord.id, nextCategory);
                            }}
                            className="min-h-[44px] w-48 rounded-lg border border-[#d4d4d8] bg-white px-3 py-2 text-sm text-[#18181b] disabled:bg-[#f4f4f5] disabled:text-[#52525b]"
                          >
                            {ALLOWED_INCIDENT_CATEGORIES.map((categoryOption) => (
                              <option key={categoryOption} value={categoryOption}>
                                {categoryOption}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-2">
                            {incidentRecord.is_manual_override && (
                              <span className="inline-flex items-center rounded-md border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-xs font-medium text-[#1e40af]">
                                Manual
                              </span>
                            )}
                            {isUpdatingCategory && (
                              <span className="text-xs text-[#52525b]">
                                Saving...
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <SyncStatusBadge
                            integrationLabel="Notion"
                            status={incidentRecord.notion_status}
                            attemptsCount={incidentRecord.notion_attempts}
                            errorMessage={incidentRecord.notion_error}
                          />
                          <SyncStatusBadge
                            integrationLabel="WhatsApp"
                            status={incidentRecord.whatsapp_status}
                            attemptsCount={incidentRecord.whatsapp_attempts}
                            errorMessage={incidentRecord.whatsapp_error}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-4 text-right">
                        {canRetrySync ? (
                          <button
                            type="button"
                            disabled={isRetryingSync}
                            onClick={() => {
                              void handleRetrySync(incidentRecord.id);
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#991b1b] bg-white px-3.5 py-2 text-xs font-semibold text-[#991b1b] transition-colors hover:bg-[#fef2f2] disabled:border-[#d4d4d8] disabled:text-[#52525b]"
                          >
                            {isRetryingSync ? 'Retrying...' : 'Retry Sync'}
                          </button>
                        ) : (
                          <span className="text-xs text-[#52525b]">No action needed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked card view */}
          <div className="flex flex-col gap-4 lg:hidden">
            {incidents.map((incidentRecord) => {
              const isUpdatingCategory = updatingIncidentIdentifier === incidentRecord.id;
              const isRetryingSync = retryingIncidentIdentifier === incidentRecord.id;
              const canRetrySync = hasFailedSync(incidentRecord);
              const categorySelectIdentifier = `mobile-category-${incidentRecord.id}`;

              return (
                <article
                  key={incidentRecord.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#e4e4e7] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#18181b]">
                        {incidentRecord.customer_name}
                      </h3>
                      <p className="text-xs text-[#52525b] tabular-nums">
                        {incidentRecord.sender_phone} | {formatReceivedTimestamp(incidentRecord.received_at)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <UrgencyBadge urgency={incidentRecord.urgency} />
                      <SentimentBadge sentiment={incidentRecord.sentiment} />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#18181b]">
                      {incidentRecord.summary}
                    </p>
                    <p className="mt-1 text-xs text-[#52525b]">
                      Original message: {incidentRecord.message_text}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 border-t border-[#e4e4e7] pt-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={categorySelectIdentifier}
                        className="text-xs font-semibold text-[#52525b]"
                      >
                        Category
                      </label>
                      {incidentRecord.is_manual_override && (
                        <span className="inline-flex items-center rounded-md border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-xs font-medium text-[#1e40af]">
                          Manual
                        </span>
                      )}
                    </div>
                    <select
                      id={categorySelectIdentifier}
                      value={incidentRecord.category}
                      disabled={isUpdatingCategory}
                      onChange={(changeEvent) => {
                        const nextCategory = changeEvent.target.value as IncidentCategory;
                        void handleCategoryOverride(incidentRecord.id, nextCategory);
                      }}
                      className="min-h-[44px] w-full rounded-lg border border-[#d4d4d8] bg-white px-3 py-2 text-sm text-[#18181b] disabled:bg-[#f4f4f5]"
                    >
                      {ALLOWED_INCIDENT_CATEGORIES.map((categoryOption) => (
                        <option key={categoryOption} value={categoryOption}>
                          {categoryOption}
                        </option>
                      ))}
                    </select>
                    {isUpdatingCategory && (
                      <span className="text-xs text-[#52525b]">Saving category...</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-[#e4e4e7] pt-3">
                    <span className="text-xs font-semibold text-[#52525b]">
                      External Sync Status
                    </span>
                    <SyncStatusBadge
                      integrationLabel="Notion"
                      status={incidentRecord.notion_status}
                      attemptsCount={incidentRecord.notion_attempts}
                      errorMessage={incidentRecord.notion_error}
                    />
                    <SyncStatusBadge
                      integrationLabel="WhatsApp"
                      status={incidentRecord.whatsapp_status}
                      attemptsCount={incidentRecord.whatsapp_attempts}
                      errorMessage={incidentRecord.whatsapp_error}
                    />
                  </div>

                  {canRetrySync && (
                    <div className="border-t border-[#e4e4e7] pt-3">
                      <button
                        type="button"
                        disabled={isRetryingSync}
                        onClick={() => {
                          void handleRetrySync(incidentRecord.id);
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#991b1b] bg-white px-4 py-2 text-sm font-semibold text-[#991b1b] transition-colors hover:bg-[#fef2f2] disabled:border-[#d4d4d8] disabled:text-[#52525b]"
                      >
                        {isRetryingSync ? 'Retrying Sync...' : 'Retry Sync'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
