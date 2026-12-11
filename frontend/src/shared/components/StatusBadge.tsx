import type {
  IncidentSentiment,
  IncidentUrgency,
  SyncStatus,
} from '../types/incident.types';

const URGENCY_BADGE_STYLES: Record<IncidentUrgency, string> = {
  Critical: 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]',
  High: 'bg-[#fff7ed] text-[#9a3412] border-[#fed7aa]',
  Medium: 'bg-[#fefce8] text-[#854d0e] border-[#fef08a]',
  Low: 'bg-[#f4f4f5] text-[#3f3f46] border-[#d4d4d8]',
};

const SENTIMENT_BADGE_STYLES: Record<IncidentSentiment, string> = {
  Negative: 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]',
  Neutral: 'bg-[#f4f4f5] text-[#3f3f46] border-[#d4d4d8]',
  Positive: 'bg-[#f0fdf4] text-[#166534] border-[#bbf7d0]',
};

const SYNC_STATUS_BADGE_STYLES: Record<SyncStatus, string> = {
  SUCCESS: 'bg-[#f0fdf4] text-[#166534] border-[#bbf7d0]',
  FAILED: 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]',
  PENDING: 'bg-[#fefce8] text-[#854d0e] border-[#fef08a]',
  SKIPPED: 'bg-[#f4f4f5] text-[#52525b] border-[#e4e4e7]',
};

interface UrgencyBadgeProps {
  urgency: IncidentUrgency;
}

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${URGENCY_BADGE_STYLES[urgency]}`}
    >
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
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${SENTIMENT_BADGE_STYLES[sentiment]}`}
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
      <div className="flex items-center gap-1.5">
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${SYNC_STATUS_BADGE_STYLES[status]}`}
          title={errorMessage ?? statusLabel}
        >
          {statusLabel}
        </span>
        {attemptsCount > 0 && (
          <span className="text-xs text-[#52525b] tabular-nums">
            ({attemptsCount} {attemptsCount === 1 ? 'attempt' : 'attempts'})
          </span>
        )}
      </div>
      {status === 'FAILED' && errorMessage && (
        <p className="max-w-xs text-xs text-[#991b1b] break-words">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
