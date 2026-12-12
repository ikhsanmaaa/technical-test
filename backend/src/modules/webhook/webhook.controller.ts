import {
  Body,
  Controller,
  Headers,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { IncomingMessageDto } from './dto/request/incoming-message.dto';
import { WebhookIncidentResponseDto } from './dto/response/webhook-incident.response.dto';
import { WebhookService } from './webhook.service';

@ApiTags('Webhook')
@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('incoming-message')
  async receiveIncomingMessage(
    @Body() payload: IncomingMessageDto,
    @Headers('x-webhook-signature') signatureHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<WebhookIncidentResponseDto> {
    this.webhookService.verifyWebhookSignature(payload, signatureHeader);
    const result = await this.webhookService.processIncomingMessage(payload);
    response.status(
      result.isDuplicate ? HttpStatus.OK : HttpStatus.CREATED,
    );
    return result.incident;
  }
}
