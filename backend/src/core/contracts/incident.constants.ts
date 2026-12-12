export const ALLOWED_CATEGORIES = [
  'Bug/Technical Issue',
  'Billing',
  'Feature Request',
  'General Inquiry',
] as const;

export const ALLOWED_SENTIMENTS = ['Positive', 'Neutral', 'Negative'] as const;

export const ALLOWED_URGENCIES = ['Low', 'Medium', 'High', 'Critical'] as const;

export const ALLOWED_SYNC_STATUSES = [
  'SKIPPED',
  'PENDING',
  'SUCCESS',
  'FAILED',
] as const;

export const ALLOWED_RETRY_TARGETS = ['all', 'notion', 'whatsapp'] as const;

export const ALLOWED_SORT_ORDERS = ['priority', 'latest'] as const;

export type IncidentCategory = (typeof ALLOWED_CATEGORIES)[number];
export type IncidentSentiment = (typeof ALLOWED_SENTIMENTS)[number];
export type IncidentUrgency = (typeof ALLOWED_URGENCIES)[number];
export type SyncStatus = (typeof ALLOWED_SYNC_STATUSES)[number];
export type RetrySyncTarget = (typeof ALLOWED_RETRY_TARGETS)[number];
export type IncidentSortOrder = (typeof ALLOWED_SORT_ORDERS)[number];

export const URGENCY_RANK_MAP: Readonly<Record<IncidentUrgency, number>> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export interface AiTriageResult {
  category: IncidentCategory;
  sentiment: IncidentSentiment;
  urgency: IncidentUrgency;
  summary: string;
}

export interface RetryExecutionResult {
  succeeded: boolean;
  attempts: number;
  errorMessage: string | null;
}

export interface IntegrationSyncResult {
  notionStatus: SyncStatus;
  notionAttempts: number;
  notionError: string | null;
  whatsappStatus: SyncStatus;
  whatsappAttempts: number;
  whatsappError: string | null;
}
