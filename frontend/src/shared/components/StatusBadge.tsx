import type {
  IncidentSentiment,
  IncidentUrgency,
  SyncStatus,
} from '../types/incident.types';

const URGENCY_BADGE_STYLES: Record<IncidentUrgency, string> = {
  Critical: 'border-[#7f1d1d] bg-[#2a1215] text-[#fca5a5]',
  High: 'border-[#7c2d12] bg-[#2a1a0e] text-[#fdba74]',
  Medium: 'border-[#713f12] bg-[#26200d] text-[#fde047]',
  Low: 'border-[#334155] bg-[#1e2534] text-[#cbd5e1]',
};

const SENTIMENT_BADGE_STYLES: Record<IncidentSentiment, string> = {
  Negative: 'border-[#7f1d1d] bg-[#241114] text-[#fca5a5]',
  Neutral: 'border-[#334155] bg-[#1b2230] text-[#cbd5e1]',
  Positive: 'border-[#166534] bg-[#0f261a] text-[#86efac]',
};

const SYNC_STATUS_BADGE_STYLES: Record<SyncStatus, string> = {
  SUCCESS: 'border-[#166534] bg-[#0f261a] text-[#86efac]',
  FAILED: 'border-[#7f1d1d] bg-[#2a1215] text-[#fca5a5]',
  PENDING: 'border-[#713f12] bg-[#26200d] text-[#fde047]',
  SKIPPED: 'border-[#334155] bg-[#1b2230] text-[#94a3b8]',
};

interface UrgencyBadgeProps {
  urgency: IncidentUrgency;
}

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-0.5 text-xs font-semibold ${URGENCY_BADGE_STYLES[urgency]}`}
    >
      {urgency === 'Critical' && (
        <span
          className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#f87171]"
          aria-hidden="true"
        />
      )}
      {urgency}
    </span>
  );
}

interface SentimentBadgeProps {
  sentiment: IncidentSentiment;
}

export function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${SENTIMENT_BADGE_STYLES[sentiment]}`}
    >
      {sentiment}
    </span>
  );
}

interface SyncStatusBadgeProps {
  integrationLabel: string;
  status: SyncStatus;
  attemptsCount: number;
  errorMessage: string | null;
}

export function SyncStatusBadge({
  integrationLabel,
  status,
  attemptsCount,
  errorMessage,
}: SyncStatusBadgeProps) {
  const statusLabel = `${integrationLabel}: ${status}`;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-nowrap items-center gap-1.5">
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-colors duration-200 ${SYNC_STATUS_BADGE_STYLES[status]}`}
          title={errorMessage ?? statusLabel}
        >
          {status === 'FAILED' && (
            <span
              className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#f87171]"
              aria-hidden="true"
            />
          )}
          {statusLabel}
        </span>
        {attemptsCount > 0 && (
          <span className="font-mono-tabular whitespace-nowrap text-xs text-[#94a3b8]">
            ({attemptsCount} {attemptsCount === 1 ? 'attempt' : 'attempts'})
          </span>
        )}
      </div>
      {status === 'FAILED' && errorMessage && (
        <p className="max-w-xs whitespace-normal break-words text-xs text-[#fca5a5]">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
