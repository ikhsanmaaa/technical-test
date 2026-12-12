import {
  IncidentCategory,
  IncidentUrgency,
} from '../../../../core/contracts/incident.constants';

export interface IncidentMetricsResponseDto {
  total_messages: number;
  high_critical_count: number;
  by_category: Record<IncidentCategory, number>;
  by_urgency: Record<IncidentUrgency, number>;
}
