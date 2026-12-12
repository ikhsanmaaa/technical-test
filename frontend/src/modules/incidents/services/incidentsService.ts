import {
  requestJson,
  requestJsonWithStatus,
} from '../../../shared/services/apiClient';
import type {
  IncidentCategory,
  IncidentRecord,
  IncidentSortOrder,
  RetrySyncTarget,
  UrgencyFilterOption,
} from '../../../shared/types/incident.types';

export interface FetchIncidentsParameters {
  urgency: UrgencyFilterOption;
  sort: IncidentSortOrder;
  signal?: AbortSignal;
}

export async function fetchIncidents({
  urgency,
  sort,
  signal,
}: FetchIncidentsParameters): Promise<IncidentRecord[]> {
  const queryParameters = new URLSearchParams();
  if (urgency !== 'All') {
    queryParameters.set('urgency', urgency);
  }
  queryParameters.set('sort', sort);

  const queryString = queryParameters.toString();
  const endpointPath = queryString.length > 0 ? `/incidents?${queryString}` : '/incidents';

  return requestJson<IncidentRecord[]>(endpointPath, {
    method: 'GET',
    signal,
  });
}

export async function overrideIncidentCategory(
  incidentIdentifier: string,
  category: IncidentCategory,
): Promise<IncidentRecord> {
  return requestJson<IncidentRecord>(
    `/incidents/${encodeURIComponent(incidentIdentifier)}/category`,
    {
      method: 'PATCH',
      body: { category },
    },
  );
}

import type { IncomingWebhookPayload } from '../types/incidentFeed.types';

export async function retryIncidentSync(
  incidentIdentifier: string,
  targetIntegration: RetrySyncTarget = 'all',
): Promise<IncidentRecord> {
  return requestJson<IncidentRecord>(
    `/incidents/${encodeURIComponent(incidentIdentifier)}/retry-sync`,
    {
      method: 'POST',
      body: { target: targetIntegration },
    },
  );
}

export interface SendWebhookResult {
  incident: IncidentRecord;
  isDuplicate: boolean;
  statusCode: number;
}

export async function sendIncomingWebhook(
  payload: IncomingWebhookPayload,
): Promise<SendWebhookResult> {
  const responseResult = await requestJsonWithStatus<IncidentRecord>(
    '/webhooks/incoming-message',
    {
      method: 'POST',
      body: payload,
    },
  );
  return {
    incident: responseResult.data,
    isDuplicate: responseResult.statusCode === 200,
    statusCode: responseResult.statusCode,
  };
}
