import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { APP_CONFIG, AppConfig } from './config/app.config';
import { LOGGER_SERVICE, LoggerService } from './shared/logger.service';
import { configureApp } from './app.config.bootstrap';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  configureApp(app);

  const configService = app.get(ConfigService);
  const appConfig = configService.get<AppConfig>(APP_CONFIG)!;
  const logger = app.get<LoggerService>(LOGGER_SERVICE);

  await app.listen(appConfig.port);
  logger.log(`Application running on: http://localhost:${appConfig.port} [${appConfig.nodeEnv}]`, 'Bootstrap');
}
bootstrap();
