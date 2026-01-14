import { INestApplication, ValidationPipe } from '@nestjs/common';
import { LOGGER_SERVICE, LoggerService } from './shared/logger.service';
import { GlobalExceptionFilter } from './infrastructure/http/filters/global.exception.filter';

/**
 * Applies global configuration to the NestJS application.
 * This is the single source of truth for app configuration.
 * Used by both main.ts (production) and tests.
 */
export function configureApp(app: INestApplication): void {
    const logger = app.get<LoggerService>(LOGGER_SERVICE);

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.useGlobalFilters(new GlobalExceptionFilter(logger));
}
