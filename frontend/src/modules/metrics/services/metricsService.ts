import { requestJson } from '../../../shared/services/apiClient';
import type { IncidentMetrics } from '../../../shared/types/incident.types';

export async function fetchIncidentMetrics(signal?: AbortSignal): Promise<IncidentMetrics> {
  return requestJson<IncidentMetrics>('/incidents/metrics', {
    method: 'GET',
    signal,
  });
}
