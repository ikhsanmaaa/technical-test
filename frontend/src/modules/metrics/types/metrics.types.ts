import type { IncidentCategory, IncidentMetrics } from '../../../shared/types/incident.types';

export interface CategoryDistributionItem {
  category: IncidentCategory;
  count: number;
  percentage: number;
}

export interface IncidentMetricsState {
  metricsData: IncidentMetrics | null;
  isLoading: boolean;
  errorMessage: string | null;
  reloadMetrics: () => void;
}
