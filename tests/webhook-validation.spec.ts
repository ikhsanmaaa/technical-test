import 'reflect-metadata';
import {
  BadRequestException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { IncomingMessageDto } from '../backend/src/modules/webhook/dto/request/incoming-message.dto';
import { WebhookService } from '../backend/src/modules/webhook/webhook.service';
import { PrismaService } from '../backend/src/core/prisma/prisma.service';
import { AiTriageService } from '../backend/src/modules/ai-triage/ai-triage.service';
import { IntegrationsService } from '../backend/src/modules/integrations/integrations.service';
import { IncidentsService } from '../backend/src/modules/incidents/incidents.service';

describe('Webhook Validation & Processing', () => {
  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  const validPayload = {
    message_id: 'MSG-2026-001',
    sender_phone: '+6281234567890',
    customer_name: 'Budi Santoso',
    message_text: 'Aplikasi selalu force close saat saya klik tombol bayar!',
    timestamp: '2026-11-30T10:00:00Z',
  };

  it('accepts a valid incoming webhook payload', async () => {
    const validatedPayload = (await validationPipe.transform(validPayload, {
      type: 'body',
      metatype: IncomingMessageDto,
    })) as IncomingMessageDto;

    expect(validatedPayload).toBeInstanceOf(IncomingMessageDto);
    expect(validatedPayload.message_id).toBe('MSG-2026-001');
    expect(validatedPayload.sender_phone).toBe('+6281234567890');
  });

  it('rejects payload with missing required fields', async () => {
    const incompletePayload = {
      message_id: 'MSG-2026-002',
      sender_phone: '+6281234567890',
    };

    await expect(
      validationPipe.transform(incompletePayload, {
        type: 'body',
        metatype: IncomingMessageDto,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects payload with invalid ISO-8601 timestamp or phone number', async () => {
    const invalidTimestampPayload = {
      ...validPayload,
      timestamp: 'not-a-valid-date',
    };

    await expect(
      validationPipe.transform(invalidTimestampPayload, {
        type: 'body',
        metatype: IncomingMessageDto,
      }),
    ).rejects.toThrow(BadRequestException);

    const invalidPhonePayload = {
      ...validPayload,
      sender_phone: 'invalid-phone',
    };

    await expect(
      validationPipe.transform(invalidPhonePayload, {
        type: 'body',
        metatype: IncomingMessageDto,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects payload containing unexpected non-whitelisted properties', async () => {
    const extraFieldPayload = {
      ...validPayload,
      unexpected_property: 'malicious',
    };

    await expect(
      validationPipe.transform(extraFieldPayload, {
        type: 'body',
        metatype: IncomingMessageDto,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects payload with oversized message_text exceeding 4000 characters', async () => {
    const oversizedPayload = {
      ...validPayload,
      message_text: 'A'.repeat(4001),
    };

    await expect(
      validationPipe.transform(oversizedPayload, {
        type: 'body',
        metatype: IncomingMessageDto,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces idempotency on duplicate message_id without re-running AI or integrations', async () => {
    const existingIncidentRecord = {
      id: '11111111-1111-1111-1111-111111111111',
      messageId: validPayload.message_id,
      senderPhone: validPayload.sender_phone,
      customerName: validPayload.customer_name,
      messageText: validPayload.message_text,
      receivedAt: new Date(validPayload.timestamp),
      category: 'Bug/Technical Issue',
      sentiment: 'Negative',
      urgency: 'Critical',
      urgencyRank: 4,
      summary: 'Aplikasi crash saat pembayaran.',
      isManualOverride: false,
      notionStatus: 'SUCCESS',
      notionAttempts: 1,
      notionError: null,
      whatsappStatus: 'SUCCESS',
      whatsappAttempts: 1,
      whatsappError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const prismaServiceMock = {
      incident: {
        findUnique: jest.fn().mockResolvedValue(existingIncidentRecord),
        create: jest.fn(),
        update: jest.fn(),
      },
    } as unknown as PrismaService;

    const aiTriageServiceMock = {
      analyzeMessage: jest.fn(),
      getUrgencyRank: jest.fn(),
    } as unknown as AiTriageService;

    const integrationsServiceMock = {
      syncIncidentIntegrations: jest.fn(),
    } as unknown as IntegrationsService;

    const incidentsService = new IncidentsService(
      prismaServiceMock,
      integrationsServiceMock,
    );

    const configServiceMock = {
      get: () => undefined,
    } as unknown as ConfigService;

    const webhookService = new WebhookService(
      configServiceMock,
      prismaServiceMock,
      aiTriageServiceMock,
      integrationsServiceMock,
      incidentsService,
    );

    const webhookResult = await webhookService.processIncomingMessage(validPayload);

    expect(webhookResult.isDuplicate).toBe(true);
    expect(webhookResult.incident.message_id).toBe(validPayload.message_id);
    expect(aiTriageServiceMock.analyzeMessage).not.toHaveBeenCalled();
    expect(integrationsServiceMock.syncIncidentIntegrations).not.toHaveBeenCalled();
  });

  it('rejects missing or invalid webhook signature when WEBHOOK_SECRET is configured', () => {
    const configServiceMock = {
      get: (key: string) =>
        key === 'WEBHOOK_SECRET' ? 'super-secret-homelab-key' : undefined,
    } as unknown as ConfigService;

    const webhookService = new WebhookService(
      configServiceMock,
      {} as PrismaService,
      {} as AiTriageService,
      {} as IntegrationsService,
      {} as IncidentsService,
    );

    expect(() =>
      webhookService.verifyWebhookSignature(validPayload, undefined),
    ).toThrow(UnauthorizedException);

    expect(() =>
      webhookService.verifyWebhookSignature(validPayload, 'sha256=invalid'),
    ).toThrow(UnauthorizedException);
  });

  it('accepts valid HMAC-SHA256 webhook signature when WEBHOOK_SECRET is configured', () => {
    const webhookSecret = 'super-secret-homelab-key';
    const configServiceMock = {
      get: (key: string) =>
        key === 'WEBHOOK_SECRET' ? webhookSecret : undefined,
    } as unknown as ConfigService;

    const webhookService = new WebhookService(
      configServiceMock,
      {} as PrismaService,
      {} as AiTriageService,
      {} as IntegrationsService,
      {} as IncidentsService,
    );

    const validSignature = createHmac('sha256', webhookSecret)
      .update(JSON.stringify(validPayload))
      .digest('hex');

    expect(() =>
      webhookService.verifyWebhookSignature(
        validPayload,
        `sha256=${validSignature}`,
      ),
    ).not.toThrow();
  });
});
