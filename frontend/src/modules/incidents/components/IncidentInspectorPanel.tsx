import {
  ALLOWED_INCIDENT_CATEGORIES,
  type IncidentCategory,
  type IncidentRecord,
  type SyncStatus,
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

function getPipelineStrokeColor(status: SyncStatus, isRetrying: boolean): string {
  if (isRetrying) {
    return '#f59e0b';
  }
  if (status === 'SUCCESS') {
    return '#34d399';
  }
  if (status === 'FAILED') {
    return '#f87171';
  }
  return '#334155';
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

  const notionStrokeColor = getPipelineStrokeColor(
    incidentRecord.notion_status,
    isRetryingSync && incidentRecord.notion_status === 'FAILED',
  );
  const whatsappStrokeColor = getPipelineStrokeColor(
    incidentRecord.whatsapp_status,
    isRetryingSync && incidentRecord.whatsapp_status === 'FAILED',
  );

  return (
    <article
      key={incidentRecord.id}
      aria-label={`Incident inspector for ${incidentRecord.customer_name}`}
      className="animate-inspector-reveal flex flex-col gap-5 rounded-xl border border-[#222c3c] bg-[#141922] p-5"
    >
      {/* Inspector Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1f293a] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-[#f8fafc]">
              {incidentRecord.customer_name}
            </h3>
            <span className="font-mono-tabular text-xs text-[#94a3b8]">
              {incidentRecord.sender_phone}
            </span>
          </div>
          <p className="font-mono-tabular mt-1 text-xs text-[#64748b]">
            {incidentRecord.message_id} | {formatInspectorTimestamp(incidentRecord.received_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UrgencyBadge urgency={incidentRecord.urgency} />
          <SentimentBadge sentiment={incidentRecord.sentiment} />
        </div>
      </div>

      {/* AI Triage Summary & Original Quote */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-xs font-medium text-[#94a3b8]">
            Actionable Triage Summary
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#f1f5f9]">
            {incidentRecord.summary}
          </p>
        </div>

        <blockquote className="rounded-lg border border-[#1f293a] bg-[#0c0f14] px-4 py-3 text-xs leading-relaxed text-[#cbd5e1]">
          <span className="block text-[11px] font-medium text-[#64748b]">
            Customer message
          </span>
          <span className="mt-1 block">&ldquo;{incidentRecord.message_text}&rdquo;</span>
        </blockquote>
      </div>

      {/* One-Click Category Override */}
      <div className="flex flex-col gap-2.5 border-t border-[#1f293a] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#94a3b8]">
            Category Classification
          </span>
          <div className="flex items-center gap-2">
            {incidentRecord.is_manual_override && (
              <span className="inline-flex items-center rounded-md border border-[#78350f] bg-[#271f0e] px-2 py-0.5 text-xs font-medium text-[#fcd34d]">
                Manual Override
              </span>
            )}
            {isUpdatingCategory && (
              <span className="font-mono-tabular text-xs text-[#f59e0b]">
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
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                  isCurrentCategory
                    ? 'border-[#f59e0b] bg-[#271f0e] text-[#fde68a]'
                    : 'border-[#263042] bg-[#0c0f14] text-[#cbd5e1] hover:border-[#475569] hover:bg-[#1b2230] disabled:opacity-60'
                }`}
              >
                {categoryOption}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Sync Pipeline Visualizer */}
      <div className="flex flex-col gap-3 border-t border-[#1f293a] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#94a3b8]">
            Dispatch Sync Pipeline
          </span>
          {canRetrySync && (
            <button
              type="button"
              disabled={isRetryingSync}
              onClick={() => {
                void onRetrySync(incidentRecord.id);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#f87171] bg-[#2a1215] px-4 py-2 text-xs font-semibold text-[#fca5a5] transition-all duration-150 hover:bg-[#3f181d] active:scale-[0.98] disabled:border-[#334155] disabled:bg-[#1b2230] disabled:text-[#64748b]"
            >
              {isRetryingSync ? 'Retrying Sync...' : 'Retry Failed Sync'}
            </button>
          )}
        </div>

        <div className="rounded-lg border border-[#1f293a] bg-[#0c0f14] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
            {/* Stage 1: Webhook & AI */}
            <div className="flex shrink-0 items-center gap-2 rounded-lg border border-[#166534] bg-[#0f261a] px-3 py-2 text-xs font-medium text-[#86efac]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#34d399]" aria-hidden="true" />
              Webhook + AI
            </div>

            {/* Animated SVG Connector */}
            <svg
              className="hidden h-12 w-10 shrink-0 sm:block"
              viewBox="0 0 40 48"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M0 24 C16 24, 16 12, 40 12"
                stroke={notionStrokeColor}
                strokeWidth="2"
                className={
                  isRetryingSync && incidentRecord.notion_status === 'FAILED'
                    ? 'animate-pipeline-dash'
                    : 'transition-colors duration-300'
                }
              />
              <path
                d="M0 24 C16 24, 16 36, 40 36"
                stroke={whatsappStrokeColor}
                strokeWidth="2"
                className={
                  isRetryingSync && incidentRecord.whatsapp_status === 'FAILED'
                    ? 'animate-pipeline-dash'
                    : 'transition-colors duration-300'
                }
              />
            </svg>

            {/* Stage 2: External Targets */}
            <div className="flex flex-1 flex-col gap-2.5">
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
          </div>
        </div>
      </div>
    </article>
  );
}
