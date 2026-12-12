import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';

function resolveCorsOriginSetting(): string | string[] {
  const configuredOrigin =
    process.env.CORS_ORIGIN?.trim() ||
    'http://localhost:5173,http://127.0.0.1:5173';
  if (configuredOrigin === '*') {
    return '*';
  }
  return configuredOrigin
    .split(',')
    .map((originEntry) => originEntry.trim())
    .filter((originEntry) => originEntry.length > 0);
}

async function bootstrap(): Promise<void> {
  const application = await NestFactory.create(AppModule);

  const expressInstance = application
    .getHttpAdapter()
    .getInstance() as { disable?: (setting: string) => void };
  expressInstance.disable?.('x-powered-by');

  application.use(json({ limit: '64kb' }));
  application.use(urlencoded({ extended: true, limit: '64kb' }));

  application.setGlobalPrefix('api');
  application.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  application.enableCors({
    origin: resolveCorsOriginSetting(),
  });

  if (process.env.ENABLE_SWAGGER !== 'false') {
    const swaggerConfiguration = new DocumentBuilder()
      .setTitle('Smart Customer Feedback & Incident Triage API')
      .setDescription(
        'REST API for incoming customer webhooks, AI triage classification, and Notion/WhatsApp sync recovery.',
      )
      .setVersion('1.0')
      .build();
    const swaggerDocument = SwaggerModule.createDocument(
      application,
      swaggerConfiguration,
    );
    SwaggerModule.setup('api/docs', application, swaggerDocument);
  }

  const port = Number(process.env.PORT) || 3000;
  await application.listen(port);
}

void bootstrap();
