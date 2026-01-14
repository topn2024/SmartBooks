import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // 日志
  app.useLogger(app.get(Logger));

  // 配置服务
  const configService = app.get(ConfigService);

  // 安全中间件
  app.use(helmet());
  app.use(compression());

  // CORS - 允许多个来源
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');
  app.enableCors({
    origin: corsOrigin === '*' ? '*' : [
      corsOrigin,
      'http://localhost:8081',  // Expo Web
      'http://localhost:19006', // Expo Web (alternate)
      'http://127.0.0.1:8081',
    ],
    credentials: true,
  });

  // API 版本控制
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
    prefix: 'api/v',
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger 文档
  if (configService.get<string>('NODE_ENV') !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('SmartBooks API')
      .setDescription('小微企业智能记账系统 API')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', '认证模块')
      .addTag('users', '用户管理')
      .addTag('tenants', '租户管理')
      .addTag('companies', '企业管理')
      .addTag('accounts', '会计科目')
      .addTag('vouchers', '记账凭证')
      .addTag('periods', '会计期间')
      .addTag('reports', '财务报表')
      .addTag('customers', '客户管理')
      .addTag('vendors', '供应商管理')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  // 优雅关闭
  app.enableShutdownHooks();

  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  console.log(`SmartBooks API 已启动: http://localhost:${port}`);
  console.log(`API 文档: http://localhost:${port}/api/docs`);
}

bootstrap();
