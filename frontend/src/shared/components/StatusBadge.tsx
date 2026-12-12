import type {
  IncidentSentiment,
  IncidentUrgency,
  SyncStatus,
} from '../types/incident.types';

const URGENCY_BADGE_STYLES: Record<IncidentUrgency, string> = {
  Critical: 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]',
  High: 'border-[#fed7aa] bg-[#fff7ed] text-[#c2410c]',
  Medium: 'border-[#fde68a] bg-[#fefce8] text-[#a16207]',
  Low: 'border-[#d6d3d1] bg-[#f5f5f4] text-[#44403c]',
};

const SENTIMENT_BADGE_STYLES: Record<IncidentSentiment, string> = {
  Negative: 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]',
  Neutral: 'border-[#d6d3d1] bg-[#f5f5f4] text-[#44403c]',
  Positive: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]',
};

const SYNC_STATUS_BADGE_STYLES: Record<SyncStatus, string> = {
  SUCCESS: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]',
  FAILED: 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]',
  PENDING: 'border-[#fde68a] bg-[#fefce8] text-[#a16207]',
  SKIPPED: 'border-[#e7e5e4] bg-[#f5f5f4] text-[#57534e]',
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
          className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#dc2626]"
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
      <div className="flex flex-nowrap items-center gap-2">
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors duration-200 ${SYNC_STATUS_BADGE_STYLES[status]}`}
          title={errorMessage ?? statusLabel}
        >
          {status === 'FAILED' && (
            <span
              className="animate-status-beacon inline-block h-1.5 w-1.5 rounded-full bg-[#dc2626]"
              aria-hidden="true"
            />
          )}
          {statusLabel}
        </span>
        {attemptsCount > 0 && (
          <span className="font-mono-tabular whitespace-nowrap text-xs text-[#78716c]">
            ({attemptsCount} {attemptsCount === 1 ? 'attempt' : 'attempts'})
          </span>
        )}
      </div>
      {status === 'FAILED' && errorMessage && (
        <p className="whitespace-normal break-words text-xs text-[#b91c1c]">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
