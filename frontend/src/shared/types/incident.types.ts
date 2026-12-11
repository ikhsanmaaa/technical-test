export type IncidentCategory =
  | 'Bug/Technical Issue'
  | 'Billing'
  | 'Feature Request'
  | 'General Inquiry';

export type IncidentSentiment = 'Positive' | 'Neutral' | 'Negative';

export type IncidentUrgency = 'Low' | 'Medium' | 'High' | 'Critical';

export type SyncStatus = 'SKIPPED' | 'PENDING' | 'SUCCESS' | 'FAILED';

export type IncidentSortOrder = 'priority' | 'latest';

export type UrgencyFilterOption = 'All' | IncidentUrgency;

export type RetrySyncTarget = 'all' | 'notion' | 'whatsapp';

export const ALLOWED_INCIDENT_CATEGORIES: readonly IncidentCategory[] = [
  'Bug/Technical Issue',
  'Billing',
  'Feature Request',
  'General Inquiry',
];

export const URGENCY_FILTER_OPTIONS: readonly UrgencyFilterOption[] = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
];

export interface IncidentRecord {
  id: string;
  message_id: string;
  sender_phone: string;
  customer_name: string;
  message_text: string;
  received_at: string;
  category: IncidentCategory;
  sentiment: IncidentSentiment;
  urgency: IncidentUrgency;
  urgency_rank: number;
  summary: string;
  is_manual_override: boolean;
  notion_status: SyncStatus;
  notion_attempts: number;
  notion_error: string | null;
  whatsapp_status: SyncStatus;
  whatsapp_attempts: number;
  whatsapp_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface IncidentMetrics {
  total_messages: number;
  high_critical_count: number;
  by_category: Record<IncidentCategory, number>;
  by_urgency: Record<IncidentUrgency, number>;
}
