import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    const explicitDatabaseUrl = configService.get<string>('DATABASE_URL');
    const databaseHost =
      configService.get<string>('DATABASE_HOST') ?? 'localhost';
    const databasePort = configService.get<string>('DATABASE_PORT') ?? '5432';
    const databaseName =
      configService.get<string>('DATABASE_NAME') ?? 'incident_triage';
    const databaseUsername = encodeURIComponent(
      configService.get<string>('DATABASE_USERNAME') ?? 'postgres',
    );
    const databasePassword = encodeURIComponent(
      configService.get<string>('DATABASE_PASSWORD') ?? 'postgres',
    );

    const databaseUrl =
      explicitDatabaseUrl && explicitDatabaseUrl.trim().length > 0
        ? explicitDatabaseUrl
        : `postgresql://${databaseUsername}:${databasePassword}@${databaseHost}:${databasePort}/${databaseName}?schema=public`;

    super({
      datasources: {
        database: {
          url: databaseUrl,
        },
      },
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
