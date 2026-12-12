import { Injectable } from '@nestjs/common';
import { AiTriageService } from '../ai-triage/ai-triage.service';
import { IncomingMessageDto } from './dto/request/incoming-message.dto';
import { WebhookIncidentResponseDto } from './dto/response/webhook-incident.response.dto';
import { IncidentsService } from '../incidents/incidents.service';
import { IntegrationsService } from '../integrations/integrations.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { IncomingWebhookResult } from './interfaces/incoming-webhook-result.interface';

@Injectable()
export class WebhookService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly aiTriageService: AiTriageService,
    private readonly integrationsService: IntegrationsService,
    private readonly incidentsService: IncidentsService,
  ) {}

  async processIncomingMessage(
    payload: IncomingMessageDto,
  ): Promise<IncomingWebhookResult> {
    const existingIncident = await this.prismaService.incident.findUnique({
      where: { messageId: payload.message_id },
    });

    if (existingIncident) {
      return {
        isDuplicate: true,
        incident: this.incidentsService.serializeIncident(existingIncident),
      };
    }

    const createdIncident = await this.prismaService.incident.create({
      data: {
        messageId: payload.message_id,
        senderPhone: payload.sender_phone,
        customerName: payload.customer_name,
        messageText: payload.message_text,
        receivedAt: new Date(payload.timestamp),
        notionStatus: 'PENDING',
        whatsappStatus: 'PENDING',
      },
    });

    const triageResult = await this.aiTriageService.analyzeMessage(
      payload.message_text,
    );
    const urgencyRank = this.aiTriageService.getUrgencyRank(
      triageResult.urgency,
    );

    const triagedIncident = await this.prismaService.incident.update({
      where: { id: createdIncident.id },
      data: {
        category: triageResult.category,
        sentiment: triageResult.sentiment,
        urgency: triageResult.urgency,
        urgencyRank,
        summary: triageResult.summary,
      },
    });

    const shouldTriggerIntegrations =
      triageResult.urgency === 'High' || triageResult.urgency === 'Critical';

    if (!shouldTriggerIntegrations) {
      const skippedIncident = await this.prismaService.incident.update({
        where: { id: triagedIncident.id },
        data: {
          notionStatus: 'SKIPPED',
          whatsappStatus: 'SKIPPED',
        },
      });

      return {
        isDuplicate: false,
        incident: this.incidentsService.serializeIncident(skippedIncident),
      };
    }

    const syncResult = await this.integrationsService.syncIncidentIntegrations(
      triagedIncident,
      'all',
    );

    const finalizedIncident = await this.prismaService.incident.update({
      where: { id: triagedIncident.id },
      data: {
        notionStatus: syncResult.notionStatus,
        notionAttempts: syncResult.notionAttempts,
        notionError: syncResult.notionError,
        whatsappStatus: syncResult.whatsappStatus,
        whatsappAttempts: syncResult.whatsappAttempts,
        whatsappError: syncResult.whatsappError,
      },
    });

    return {
      isDuplicate: false,
      incident: this.incidentsService.serializeIncident(finalizedIncident),
    };
  }
}
