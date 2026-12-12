import { ConfigService } from '@nestjs/config';
import { Incident } from '@prisma/client';
import { IntegrationsService } from '../backend/src/modules/integrations/integrations.service';
import { RetryableError } from '../backend/src/modules/integrations/interfaces/retryable-error.interface';

describe('External API Integrations Retry & Fallback', () => {
  const originalNodeEnvironment = process.env.NODE_ENV;

  beforeAll(() => {
    process.env.NODE_ENV = 'test';
  });

  afterAll(() => {
    process.env.NODE_ENV = originalNodeEnvironment;
  });

  const configServiceMock = {
    get: () => undefined,
  } as unknown as ConfigService;

  const integrationsService = new IntegrationsService(configServiceMock);

  it('retries on transient HTTP 429 and 500 errors and succeeds on the third attempt', async () => {
    let invocationCount = 0;

    const transientOperation = async (): Promise<void> => {
      invocationCount += 1;
      if (invocationCount === 1) {
        const rateLimitError = new Error('HTTP 429 Too Many Requests') as RetryableError;
        rateLimitError.statusCode = 429;
        throw rateLimitError;
      }
      if (invocationCount === 2) {
        const serverError = new Error('HTTP 500 Internal Server Error') as RetryableError;
        serverError.statusCode = 500;
        throw serverError;
      }
    };

    const retryResult = await integrationsService.executeWithRetry(
      transientOperation,
      3,
      5,
    );

    expect(retryResult.succeeded).toBe(true);
    expect(retryResult.attempts).toBe(3);
    expect(retryResult.errorMessage).toBeNull();
  });

  it('exhausts retries on persistent failure and returns FAILED metadata without throwing', async () => {
    const persistentOperation = async (): Promise<void> => {
      const serverError = new Error('HTTP 500 External Service Down') as RetryableError;
      serverError.statusCode = 500;
      throw serverError;
    };

    const retryResult = await integrationsService.executeWithRetry(
      persistentOperation,
      3,
      5,
    );

    expect(retryResult.succeeded).toBe(false);
    expect(retryResult.attempts).toBe(3);
    expect(retryResult.errorMessage).toContain('HTTP 500');
  });

  it('isolates Notion failure so WhatsApp auto-reply still succeeds via Promise.allSettled', async () => {
    const incidentRecord: Incident = {
      id: '22222222-2222-2222-2222-222222222222',
      messageId: 'MSG-2026-FAIL-NOTION',
      senderPhone: '+6281234567890',
      customerName: 'Siti Aminah',
      messageText: 'Pembayaran gagal terus [SIMULATE_FAIL_NOTION]',
      receivedAt: new Date('2026-11-30T10:00:00Z'),
      category: 'Billing',
      sentiment: 'Negative',
      urgency: 'Critical',
      urgencyRank: 4,
      summary: 'Pembayaran pelanggan gagal.',
      isManualOverride: false,
      notionStatus: 'PENDING',
      notionAttempts: 0,
      notionError: null,
      whatsappStatus: 'PENDING',
      whatsappAttempts: 0,
      whatsappError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const syncResult = await integrationsService.syncIncidentIntegrations(
      incidentRecord,
      'all',
    );

    expect(syncResult.notionStatus).toBe('FAILED');
    expect(syncResult.notionAttempts).toBe(3);
    expect(syncResult.notionError).toContain('500');
    expect(syncResult.whatsappStatus).toBe('SUCCESS');
    expect(syncResult.whatsappAttempts).toBe(1);
    expect(syncResult.whatsappError).toBeNull();
  });
});
