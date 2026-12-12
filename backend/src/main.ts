import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const application = await NestFactory.create(AppModule);

  application.setGlobalPrefix('api');
  application.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const corsOrigin = process.env.CORS_ORIGIN || '*';
  application.enableCors({
    origin: corsOrigin,
  });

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

  const port = Number(process.env.PORT) || 3000;
  await application.listen(port);
}

void bootstrap();
