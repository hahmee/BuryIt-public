import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { PrismaClientExceptionFilter } from 'nestjs-prisma';
import { AppModule } from './app.module';
import type {
  CorsConfig,
  NestConfig,
  SwaggerConfig,
} from './common/configs/config.interface';
import { RATE_LIMITS } from './common/constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 프록시 환경 신뢰 (Railway, Vercel 등 클라우드 배포용)
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.set('trust proxy', 1);

  // Rate Limiting - DDoS/Brute-force 방어
  // DISABLE_RATE_LIMIT=true 일 때 계측 환경에서 rate limit을 비활성화
  if (process.env.DISABLE_RATE_LIMIT !== 'true') {
    const generalLimiter = rateLimit({
      windowMs: RATE_LIMITS.GENERAL.windowMs,
      max: RATE_LIMITS.GENERAL.max,
      message: { message: 'Too many requests, please try again later.' },
      standardHeaders: true,
      legacyHeaders: false,
    });
    app.use(generalLimiter);
  }

  // Security Headers (Helmet)
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false, // GraphQL Playground 호환
      contentSecurityPolicy: false, // CSP는 프론트엔드에서 관리
    }),
  );

  // Validation
  app.useGlobalPipes(new ValidationPipe());

  // enable shutdown hook
  app.enableShutdownHooks();

  // Prisma Client Exception Filter for unhandled exceptions
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new PrismaClientExceptionFilter(httpAdapter));

  const configService = app.get(ConfigService);
  const nestConfig = configService.get<NestConfig>('nest');
  const corsConfig = configService.get<CorsConfig>('cors');
  const swaggerConfig = configService.get<SwaggerConfig>('swagger');

  // Swagger Api
  if (swaggerConfig.enabled) {
    const options = new DocumentBuilder()
      .setTitle(swaggerConfig.title || 'Nestjs')
      .setDescription(swaggerConfig.description || 'The nestjs API description')
      .setVersion(swaggerConfig.version || '1.0')
      .build();
    const document = SwaggerModule.createDocument(app, options);

    SwaggerModule.setup(swaggerConfig.path || 'api', app, document);
  }

  // Cors
  if (corsConfig.enabled) {
    app.enableCors({
      origin: corsConfig.origins,
      credentials: true,
    });
  }

  await app.listen(process.env.PORT || nestConfig.port || 3000, '0.0.0.0');
}
bootstrap();
