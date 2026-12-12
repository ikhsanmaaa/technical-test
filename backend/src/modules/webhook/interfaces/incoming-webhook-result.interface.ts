import { WebhookIncidentResponseDto } from '../dto/response/webhook-incident.response.dto';

export interface IncomingWebhookResult {
  isDuplicate: boolean;
  incident: WebhookIncidentResponseDto;
}
