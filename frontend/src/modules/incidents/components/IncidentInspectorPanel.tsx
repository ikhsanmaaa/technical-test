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

interface IncidentInspectorPanelProps {
  incidentRecord: IncidentRecord;
  isUpdatingCategory: boolean;
  isRetryingSync: boolean;
  onOverrideCategory: (
    incidentIdentifier: string,
    nextCategory: IncidentCategory,
  ) => Promise<void>;
  onRetrySync: (incidentIdentifier: string) => Promise<void>;
}

function formatInspectorTimestamp(isoTimestamp: string): string {
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

export function IncidentInspectorPanel({
  incidentRecord,
  isUpdatingCategory,
  isRetryingSync,
  onOverrideCategory,
  onRetrySync,
}: IncidentInspectorPanelProps) {
  const canRetrySync =
    incidentRecord.notion_status === 'FAILED' ||
    incidentRecord.whatsapp_status === 'FAILED';

  return (
    <article
      key={incidentRecord.id}
      aria-label={`Incident details for ${incidentRecord.customer_name}`}
      className="animate-inspector-reveal flex flex-col gap-5 rounded-xl border border-[#e5e0d5] bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ece8df] pb-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="text-lg font-semibold text-[#1c1917]">
              {incidentRecord.customer_name}
            </h3>
            <span className="font-mono-tabular text-xs text-[#57534e]">
              {incidentRecord.sender_phone}
            </span>
          </div>
          <p className="font-mono-tabular mt-1 text-xs text-[#78716c]">
            {incidentRecord.message_id} | {formatInspectorTimestamp(incidentRecord.received_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UrgencyBadge urgency={incidentRecord.urgency} />
          <SentimentBadge sentiment={incidentRecord.sentiment} />
        </div>
      </div>

      {/* Summary & Customer Message */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-xs font-medium text-[#78716c]">Summary</p>
          <p className="mt-1 text-sm leading-relaxed text-[#1c1917]">
            {incidentRecord.summary}
          </p>
        </div>

        <blockquote className="rounded-lg border border-[#e5e0d5] bg-[#f6f4ef] px-4 py-3 text-sm leading-relaxed text-[#292524]">
          <span className="block text-xs font-medium text-[#78716c]">
            Original message
          </span>
          <span className="mt-1 block">&ldquo;{incidentRecord.message_text}&rdquo;</span>
        </blockquote>
      </div>

      {/* Category Override */}
      <div className="flex flex-col gap-2.5 border-t border-[#ece8df] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#78716c]">
            Category Override
          </span>
          <div className="flex items-center gap-2">
            {incidentRecord.is_manual_override && (
              <span className="inline-flex items-center rounded-md border border-[#99c9c4] bg-[#ebf5f4] px-2 py-0.5 text-xs font-medium text-[#0f5c5c]">
                Manual
              </span>
            )}
            {isUpdatingCategory && (
              <span className="font-mono-tabular text-xs text-[#0f5c5c]">
                Saving...
              </span>
            )}
          </div>
        </div>

        <div
          role="group"
          aria-label={`Override category for ${incidentRecord.customer_name}`}
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {ALLOWED_INCIDENT_CATEGORIES.map((categoryOption) => {
            const isCurrentCategory = incidentRecord.category === categoryOption;
            return (
              <button
                key={categoryOption}
                type="button"
                aria-pressed={isCurrentCategory}
                disabled={isUpdatingCategory || isCurrentCategory}
                onClick={() => {
                  void onOverrideCategory(incidentRecord.id, categoryOption);
                }}
                className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                  isCurrentCategory
                    ? 'border-[#0f5c5c] bg-[#ebf5f4] text-[#0f5c5c]'
                    : 'border-[#e5e0d5] bg-white text-[#44403c] hover:border-[#a8a29e] hover:bg-[#faf8f4] disabled:opacity-60'
                }`}
              >
                {categoryOption}
              </button>
            );
          })}
        </div>
      </div>

      {/* External Sync Status */}
      <div className="flex flex-col gap-3 border-t border-[#ece8df] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#78716c]">
            External Sync
          </span>
          {canRetrySync && (
            <button
              type="button"
              disabled={isRetryingSync}
              onClick={() => {
                void onRetrySync(incidentRecord.id);
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#b91c1c] bg-[#fef2f2] px-4 py-2 text-xs font-semibold text-[#b91c1c] transition-all duration-150 hover:bg-[#fee2e2] active:scale-[0.98] disabled:border-[#d6d3d1] disabled:bg-[#f5f5f4] disabled:text-[#78716c]"
            >
              {isRetryingSync ? 'Retrying...' : 'Retry Sync'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#e5e0d5] bg-[#faf8f4] p-3">
            <SyncStatusBadge
              integrationLabel="Notion"
              status={incidentRecord.notion_status}
              attemptsCount={incidentRecord.notion_attempts}
              errorMessage={incidentRecord.notion_error}
            />
          </div>
          <div className="rounded-lg border border-[#e5e0d5] bg-[#faf8f4] p-3">
            <SyncStatusBadge
              integrationLabel="WhatsApp"
              status={incidentRecord.whatsapp_status}
              attemptsCount={incidentRecord.whatsapp_attempts}
              errorMessage={incidentRecord.whatsapp_error}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
