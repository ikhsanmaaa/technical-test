import { Module } from '@nestjs/common';
import { AiTriageModule } from '../ai-triage/ai-triage.module';
import { IncidentsModule } from '../incidents/incidents.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';

@Module({
  imports: [AiTriageModule, IntegrationsModule, IncidentsModule],
  controllers: [WebhookController],
  providers: [WebhookService],
})
export class WebhookModule {}
