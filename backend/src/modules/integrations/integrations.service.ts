import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Incident } from '@prisma/client';
import {
  IntegrationSyncResult,
  RetryExecutionResult,
  RetrySyncTarget,
  SyncStatus,
} from '../../core/contracts/incident.constants';
import { RetryableError } from './interfaces/retryable-error.interface';

const DEFAULT_MAXIMUM_ATTEMPTS = 3;
const DEFAULT_BASE_DELAY_MILLISECONDS = 200;
const TEST_BASE_DELAY_MILLISECONDS = 5;

@Injectable()
export class IntegrationsService {
  private readonly logger = new Logger(IntegrationsService.name);

  constructor(private readonly configService: ConfigService) {}

  async executeWithRetry(
    operation: (attemptNumber: number) => Promise<void>,
    maximumAttempts: number = DEFAULT_MAXIMUM_ATTEMPTS,
    baseDelayMilliseconds?: number,
  ): Promise<RetryExecutionResult> {
    const resolvedBaseDelay =
      baseDelayMilliseconds ??
      (process.env.NODE_ENV === 'test'
        ? TEST_BASE_DELAY_MILLISECONDS
        : DEFAULT_BASE_DELAY_MILLISECONDS);

    let attemptsExecuted = 0;
    let lastErrorMessage: string | null = null;

    for (
      let attemptNumber = 1;
      attemptNumber <= maximumAttempts;
      attemptNumber += 1
    ) {
      attemptsExecuted = attemptNumber;
      try {
        await operation(attemptNumber);
        return {
          succeeded: true,
          attempts: attemptsExecuted,
          errorMessage: null,
        };
      } catch (error: unknown) {
        lastErrorMessage = this.extractErrorMessage(error);
        const shouldRetry =
          attemptNumber < maximumAttempts && this.isRetryableError(error);

        if (!shouldRetry) {
          break;
        }

        const backoffDelayMilliseconds =
          resolvedBaseDelay * Math.pow(2, attemptNumber - 1);
        await this.delay(backoffDelayMilliseconds);
      }
    }

    return {
      succeeded: false,
      attempts: attemptsExecuted,
      errorMessage: lastErrorMessage,
    };
  }

  async syncIncidentIntegrations(
    incident: Pick<
      Incident,
      | 'id'
      | 'messageId'
      | 'senderPhone'
      | 'customerName'
      | 'messageText'
      | 'category'
      | 'urgency'
      | 'summary'
      | 'notionStatus'
      | 'notionAttempts'
      | 'notionError'
      | 'whatsappStatus'
      | 'whatsappAttempts'
      | 'whatsappError'
    >,
    target: RetrySyncTarget = 'all',
    isManualRetry = false,
  ): Promise<IntegrationSyncResult> {
    const shouldRunNotion = target === 'all' || target === 'notion';
    const shouldRunWhatsapp = target === 'all' || target === 'whatsapp';

    const [notionOutcome, whatsappOutcome] = await Promise.allSettled([
      shouldRunNotion
        ? this.executeWithRetry(async () => {
            await this.simulateNotionSync(incident, isManualRetry);
          })
        : Promise.resolve<RetryExecutionResult | null>(null),
      shouldRunWhatsapp
        ? this.executeWithRetry(async () => {
            await this.simulateWhatsappAutoReply(incident, isManualRetry);
          })
        : Promise.resolve<RetryExecutionResult | null>(null),
    ]);

    const resolvedNotion = this.resolveChannelSyncState(
      notionOutcome,
      shouldRunNotion,
      incident.notionStatus as SyncStatus,
      incident.notionAttempts,
      incident.notionError,
    );

    const resolvedWhatsapp = this.resolveChannelSyncState(
      whatsappOutcome,
      shouldRunWhatsapp,
      incident.whatsappStatus as SyncStatus,
      incident.whatsappAttempts,
      incident.whatsappError,
    );

    return {
      notionStatus: resolvedNotion.status,
      notionAttempts: resolvedNotion.attempts,
      notionError: resolvedNotion.errorMessage,
      whatsappStatus: resolvedWhatsapp.status,
      whatsappAttempts: resolvedWhatsapp.attempts,
      whatsappError: resolvedWhatsapp.errorMessage,
    };
  }

  private async simulateNotionSync(
    incident: Pick<
      Incident,
      'messageId' | 'messageText' | 'category' | 'urgency'
    >,
    isManualRetry: boolean,
  ): Promise<void> {
    const environmentForceFail =
      (this.configService.get<string>('SIMULATE_FAIL_NOTION') || '')
        .trim()
        .toLowerCase() === 'true';

    const isFailureSimulationEnabled =
      (this.configService.get<string>('ENABLE_FAILURE_SIMULATION') || '')
        .trim()
        .toLowerCase() !== 'false';

    if (
      environmentForceFail ||
      (isFailureSimulationEnabled &&
        !isManualRetry &&
        incident.messageText.includes('[SIMULATE_FAIL_NOTION]'))
    ) {
      const simulatedError: RetryableError = new Error(
        'Notion API simulated HTTP 500 Internal Server Error',
      );
      simulatedError.statusCode = 500;
      throw simulatedError;
    }

    this.logger.log(
      `Notion mock ticket created for messageId=${this.sanitizeLogValue(incident.messageId)} (${incident.category} / ${incident.urgency})`,
    );
  }

  private async simulateWhatsappAutoReply(
    incident: Pick<Incident, 'messageId' | 'senderPhone' | 'messageText'>,
    isManualRetry: boolean,
  ): Promise<void> {
    const environmentForceFail =
      (this.configService.get<string>('SIMULATE_FAIL_WHATSAPP') || '')
        .trim()
        .toLowerCase() === 'true';

    const isFailureSimulationEnabled =
      (this.configService.get<string>('ENABLE_FAILURE_SIMULATION') || '')
        .trim()
        .toLowerCase() !== 'false';

    if (
      environmentForceFail ||
      (isFailureSimulationEnabled &&
        !isManualRetry &&
        incident.messageText.includes('[SIMULATE_FAIL_WHATSAPP]'))
    ) {
      const simulatedError: RetryableError = new Error(
        'WhatsApp API simulated HTTP 429 Too Many Requests',
      );
      simulatedError.statusCode = 429;
      throw simulatedError;
    }

    this.logger.log(
      `WhatsApp mock auto-reply sent to ${this.maskPhoneNumber(incident.senderPhone)} for messageId=${this.sanitizeLogValue(incident.messageId)}`,
    );
  }

  private resolveChannelSyncState(
    settledResult: PromiseSettledResult<RetryExecutionResult | null>,
    wasExecuted: boolean,
    previousStatus: SyncStatus,
    previousAttempts: number,
    previousError: string | null,
  ): {
    status: SyncStatus;
    attempts: number;
    errorMessage: string | null;
  } {
    if (!wasExecuted) {
      return {
        status: previousStatus,
        attempts: previousAttempts,
        errorMessage: previousError,
      };
    }

    if (settledResult.status === 'rejected') {
      return {
        status: 'FAILED',
        attempts: previousAttempts + 1,
        errorMessage: this.extractErrorMessage(settledResult.reason),
      };
    }

    const executionResult = settledResult.value;
    if (!executionResult) {
      return {
        status: previousStatus,
        attempts: previousAttempts,
        errorMessage: previousError,
      };
    }

    return {
      status: executionResult.succeeded ? 'SUCCESS' : 'FAILED',
      attempts: previousAttempts + executionResult.attempts,
      errorMessage: executionResult.errorMessage,
    };
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof Error) {
      const retryableError = error as RetryableError;
      if (
        retryableError.statusCode === 429 ||
        retryableError.statusCode === 500 ||
        retryableError.isTimeout === true
      ) {
        return true;
      }

      const lowerMessage = error.message.toLowerCase();
      if (
        lowerMessage.includes('429') ||
        lowerMessage.includes('500') ||
        lowerMessage.includes('timeout') ||
        lowerMessage.includes('timed out') ||
        error.name === 'AbortError'
      ) {
        return true;
      }
    }

    return false;
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }

  private sanitizeLogValue(rawValue: string): string {
    return rawValue.replace(/[\r\n]+/g, ' ').trim();
  }

  private maskPhoneNumber(phoneNumber: string): string {
    const cleanedPhone = this.sanitizeLogValue(phoneNumber);
    if (cleanedPhone.length <= 6) {
      return '***';
    }
    return `${cleanedPhone.slice(0, 4)}****${cleanedPhone.slice(-4)}`;
  }

  private async delay(milliseconds: number): Promise<void> {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, milliseconds);
    });
  }
}
