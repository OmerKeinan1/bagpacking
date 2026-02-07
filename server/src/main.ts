import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Request body size limits (prevent DoS)
  app.use(json({ limit: '1mb' }));
  app.use(urlencoded({ limit: '1mb', extended: true }));

  // Security headers
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'", "https://www.googletagmanager.com"],
        connectSrc: ["'self'", "https://www.google-analytics.com", "https://analytics.google.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
    strictTransportSecurity: isProduction 
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
  }));

  // CORS configuration
  const corsOrigins = configService.get<string>('CORS_ORIGINS', 'http://localhost:3000');
  app.enableCors({
    origin: corsOrigins.split(',').map((o) => o.trim()),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Graceful shutdown
  app.enableShutdownHooks();

  // Swagger API documentation
  const config = new DocumentBuilder()
    .setTitle('PackPartner API')
    .setDescription('The PackPartner API for generating packing lists')
    .setVersion('1.0')
    .addTag('packing')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('PORT', 3001);
  await app.listen(port);

  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📊 Health check: http://localhost:${port}/api/health/readiness`);
  console.log(`📚 API documentation: http://localhost:${port}/api/docs`);
}
void bootstrap();
