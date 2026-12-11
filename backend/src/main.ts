import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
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

  const port = Number(process.env.PORT) || 3000;
  await application.listen(port);
}

void bootstrap();
