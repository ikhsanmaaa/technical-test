import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiTriageModule } from './modules/ai-triage/ai-triage.module';
import { IncidentsModule } from './modules/incidents/incidents.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { PrismaModule } from './core/prisma/prisma.module';
import { WebhookModule } from './modules/webhook/webhook.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AiTriageModule,
    IntegrationsModule,
    IncidentsModule,
    WebhookModule,
  ],
})
export class AppModule {}
