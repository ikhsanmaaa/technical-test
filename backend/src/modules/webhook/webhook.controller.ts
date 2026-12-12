import { Body, Controller, HttpStatus, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { IncomingMessageDto } from './dto/request/incoming-message.dto';
import { WebhookIncidentResponseDto } from './dto/response/webhook-incident.response.dto';
import { WebhookService } from './webhook.service';

@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('incoming-message')
  async receiveIncomingMessage(
    @Body() payload: IncomingMessageDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<WebhookIncidentResponseDto> {
    const result = await this.webhookService.processIncomingMessage(payload);
    response.status(
      result.isDuplicate ? HttpStatus.OK : HttpStatus.CREATED,
    );
    return result.incident;
  }
}
