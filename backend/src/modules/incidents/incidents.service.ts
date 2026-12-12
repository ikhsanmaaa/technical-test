import { Injectable, NotFoundException } from '@nestjs/common';
import { Incident, Prisma } from '@prisma/client';
import {
  ALLOWED_CATEGORIES,
  ALLOWED_URGENCIES,
  IncidentCategory,
  IncidentSentiment,
  IncidentSortOrder,
  IncidentUrgency,
  RetrySyncTarget,
  SyncStatus,
} from '../../core/contracts/incident.constants';
import { IncidentMetricsResponseDto } from './dto/response/incident-metrics.response.dto';
import { IncidentResponseDto } from './dto/response/incident.response.dto';
import { IntegrationsService } from '../integrations/integrations.service';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class IncidentsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly integrationsService: IntegrationsService,
  ) {}

  serializeIncident(incidentRecord: Incident): IncidentResponseDto {
    return {
      id: incidentRecord.id,
      message_id: incidentRecord.messageId,
      sender_phone: incidentRecord.senderPhone,
      customer_name: incidentRecord.customerName,
      message_text: incidentRecord.messageText,
      received_at: incidentRecord.receivedAt.toISOString(),
      category: incidentRecord.category as IncidentCategory,
      sentiment: incidentRecord.sentiment as IncidentSentiment,
      urgency: incidentRecord.urgency as IncidentUrgency,
      urgency_rank: incidentRecord.urgencyRank,
      summary: incidentRecord.summary,
      is_manual_override: incidentRecord.isManualOverride,
      notion_status: incidentRecord.notionStatus as SyncStatus,
      notion_attempts: incidentRecord.notionAttempts,
      notion_error: incidentRecord.notionError,
      whatsapp_status: incidentRecord.whatsappStatus as SyncStatus,
      whatsapp_attempts: incidentRecord.whatsappAttempts,
      whatsapp_error: incidentRecord.whatsappError,
      created_at: incidentRecord.createdAt.toISOString(),
      updated_at: incidentRecord.updatedAt.toISOString(),
    };
  }

  async listIncidents(
    urgency?: IncidentUrgency,
    sortOrder: IncidentSortOrder = 'priority',
    maximumRecords = 200,
  ): Promise<IncidentResponseDto[]> {
    const whereClause: Prisma.IncidentWhereInput = urgency ? { urgency } : {};
    const orderByClause: Prisma.IncidentOrderByWithRelationInput[] =
      sortOrder === 'latest'
        ? [{ receivedAt: 'desc' }]
        : [{ urgencyRank: 'desc' }, { receivedAt: 'desc' }];

    const boundedTake = Math.min(Math.max(maximumRecords, 1), 500);

    const incidentRecords = await this.prismaService.incident.findMany({
      where: whereClause,
      orderBy: orderByClause,
      take: boundedTake,
    });

    return incidentRecords.map((incidentRecord) =>
      this.serializeIncident(incidentRecord),
    );
  }

  async getMetrics(): Promise<IncidentMetricsResponseDto> {
    const [totalMessages, categoryGroups, urgencyGroups] = await Promise.all([
      this.prismaService.incident.count(),
      this.prismaService.incident.groupBy({
        by: ['category'],
        _count: {
          _all: true,
        },
      }),
      this.prismaService.incident.groupBy({
        by: ['urgency'],
        _count: {
          _all: true,
        },
      }),
    ]);

    const byCategory: Record<IncidentCategory, number> = {
      'Bug/Technical Issue': 0,
      Billing: 0,
      'Feature Request': 0,
      'General Inquiry': 0,
    };

    for (const categoryGroup of categoryGroups) {
      const matchedCategory = ALLOWED_CATEGORIES.find(
        (allowedCategory) => allowedCategory === categoryGroup.category,
      );
      if (matchedCategory) {
        byCategory[matchedCategory] = categoryGroup._count._all;
      }
    }

    const byUrgency: Record<IncidentUrgency, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };

    for (const urgencyGroup of urgencyGroups) {
      const matchedUrgency = ALLOWED_URGENCIES.find(
        (allowedUrgency) => allowedUrgency === urgencyGroup.urgency,
      );
      if (matchedUrgency) {
        byUrgency[matchedUrgency] = urgencyGroup._count._all;
      }
    }

    const highCriticalCount = byUrgency.High + byUrgency.Critical;

    return {
      total_messages: totalMessages,
      high_critical_count: highCriticalCount,
      by_category: byCategory,
      by_urgency: byUrgency,
    };
  }

  async updateIncidentCategory(
    incidentId: string,
    category: IncidentCategory,
  ): Promise<IncidentResponseDto> {
    const existingIncident = await this.prismaService.incident.findUnique({
      where: { id: incidentId },
    });

    if (!existingIncident) {
      throw new NotFoundException(`Incident ${incidentId} not found`);
    }

    const updatedIncident = await this.prismaService.incident.update({
      where: { id: incidentId },
      data: {
        category,
        isManualOverride: true,
      },
    });

    return this.serializeIncident(updatedIncident);
  }

  async retryIncidentSync(
    incidentId: string,
    requestedTarget: RetrySyncTarget = 'all',
  ): Promise<IncidentResponseDto> {
    const existingIncident = await this.prismaService.incident.findUnique({
      where: { id: incidentId },
    });

    if (!existingIncident) {
      throw new NotFoundException(`Incident ${incidentId} not found`);
    }

    const canRetryNotion =
      (requestedTarget === 'all' || requestedTarget === 'notion') &&
      (existingIncident.notionStatus === 'FAILED' ||
        existingIncident.notionStatus === 'PENDING');

    const canRetryWhatsapp =
      (requestedTarget === 'all' || requestedTarget === 'whatsapp') &&
      (existingIncident.whatsappStatus === 'FAILED' ||
        existingIncident.whatsappStatus === 'PENDING');

    if (!canRetryNotion && !canRetryWhatsapp) {
      return this.serializeIncident(existingIncident);
    }

    const effectiveTarget: RetrySyncTarget =
      canRetryNotion && canRetryWhatsapp
        ? 'all'
        : canRetryNotion
          ? 'notion'
          : 'whatsapp';

    const syncResult = await this.integrationsService.syncIncidentIntegrations(
      existingIncident,
      effectiveTarget,
      true,
    );

    const updatedIncident = await this.prismaService.incident.update({
      where: { id: incidentId },
      data: {
        notionStatus: syncResult.notionStatus,
        notionAttempts: syncResult.notionAttempts,
        notionError: syncResult.notionError,
        whatsappStatus: syncResult.whatsappStatus,
        whatsappAttempts: syncResult.whatsappAttempts,
        whatsappError: syncResult.whatsappError,
      },
    });

    return this.serializeIncident(updatedIncident);
  }
}
