import {
  IncidentCategory,
  IncidentSentiment,
  IncidentUrgency,
  SyncStatus,
} from '../../../../core/contracts/incident.constants';

export interface IncidentResponseDto {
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
