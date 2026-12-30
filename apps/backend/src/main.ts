import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { ResponseWrapperInterceptor } from './common/interceptors/response-wrapper.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Attach a request id to every request and set response header
  const requestIdMiddleware = new RequestIdMiddleware();
  app.use((req: Request & { requestId?: string }, res: Response, next: NextFunction) =>
    requestIdMiddleware.use(req, res, next),
  );

  // Global interceptor to enforce standardized response shape
  app.useGlobalInterceptors(new ResponseWrapperInterceptor());

  // Global exception filter to enforce standardized error responses
  app.useGlobalFilters(new AllExceptionsFilter());

  const config = new DocumentBuilder()
    .setTitle('Hotel Booking API')
    .setDescription('Backend API for hotel room search, booking, staff dashboard, and audit logs.')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Backend listening on http://localhost:${port}`);
  console.log(`Swagger documentation available at http://localhost:${port}/docs`);
}

bootstrap();
