import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { FileLogger } from './utils/file-logger';

// Global patch to allow NestJS / JSON.stringify to serialize BigInt fields automatically
(BigInt.prototype as any).toJSON = function () {
  const num = Number(this);
  return Number.isSafeInteger(num) ? num : this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    bodyParser: true,
    logger: new FileLogger('Bootstrap'),
  });
  app.use(cookieParser());

  // Security headers (XSS, clickjacking, MIME sniffing, etc.)
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // Enable global validation pipe for request DTO checking
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true, // Reject requests with extra unknown fields
    }),
  );

  // Swagger — disabled in production to prevent API schema enumeration
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Solifyn API')
      .setDescription(
        'Secure & Global Business Infrastructure for Payments & Billing',
      )
      .setVersion('1.0.0')
      .addTag('Products')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  // Strip /v1/ prefix from incoming requests for full compatibility with OpenAPI spec paths
  app.use((req: any, res: any, next: any) => {
    if (req.url.startsWith('/v1/')) {
      req.url = req.url.replace(/^\/v1/, '');
    }
    next();
  });
  const allowedOrigins = (
    process.env.ALLOWED_ORIGINS ||
    'http://localhost:3000,http://localhost:3001,http://localhost:3002'
  )
    .split(',')
    .map((o) => o.trim());
  if (!allowedOrigins.includes('http://localhost:3010')) {
    allowedOrigins.push('http://localhost:3010');
  }
  app.enableCors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        // Localhost patterns (development)
        origin.endsWith('.localhost:3002') ||
        /\.localhost(:\d+)?$/.test(origin) ||
        /localhost(:\d+)?$/.test(origin) ||
        /127\.0\.0\.1(:\d+)?$/.test(origin) ||
        // Production domains
        origin === 'https://app.solifyn.com' ||
        /^https:\/\/([a-z0-9-]+\.)*solifyn\.store$/.test(origin) ||
        /^https:\/\/([a-z0-9-]+\.)*solifyn\.com$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 8000);
}
bootstrap();
