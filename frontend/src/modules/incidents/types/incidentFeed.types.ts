import type {
  IncidentCategory,
  IncidentRecord,
  IncidentSortOrder,
  UrgencyFilterOption,
} from '../../../shared/types/incident.types';

export interface IncidentActionFeedback {
  tone: 'success' | 'error';
  message: string;
}

export interface IncomingWebhookPayload {
  message_id: string;
  sender_phone: string;
  customer_name: string;
  message_text: string;
  timestamp: string;
}

export interface IncidentFeedState {
  incidents: IncidentRecord[];
  selectedUrgency: UrgencyFilterOption;
  selectedSort: IncidentSortOrder;
  isLoading: boolean;
  errorMessage: string | null;
  updatingIncidentIdentifier: string | null;
  retryingIncidentIdentifier: string | null;
  actionFeedback: IncidentActionFeedback | null;
  setSelectedUrgency: (urgencyOption: UrgencyFilterOption) => void;
  setSelectedSort: (sortOrder: IncidentSortOrder) => void;
  reloadIncidents: () => void;
  handleCategoryOverride: (
    incidentIdentifier: string,
    nextCategory: IncidentCategory,
  ) => Promise<void>;
  handleRetrySync: (incidentIdentifier: string) => Promise<void>;
  dismissActionFeedback: () => void;
}
