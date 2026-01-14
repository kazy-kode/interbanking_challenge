import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

export const LOGGER_SERVICE = 'LOGGER_SERVICE';

@Injectable()
export class LoggerService implements NestLoggerService {
    log(message: string, context?: string): void {
        console.log(this.formatMessage('LOG', message, context));
    }

    error(message: string, trace?: string, context?: string): void {
        console.error(this.formatMessage('ERROR', message, context));
        if (trace) {
            console.error(trace);
        }
    }

    warn(message: string, context?: string): void {
        console.warn(this.formatMessage('WARN', message, context));
    }

    debug(message: string, context?: string): void {
        console.debug(this.formatMessage('DEBUG', message, context));
    }

    verbose(message: string, context?: string): void {
        console.log(this.formatMessage('VERBOSE', message, context));
    }

    private formatMessage(level: string, message: string, context?: string): string {
        const timestamp = new Date().toISOString();
        const contextStr = context ? `[${context}]` : '';
        return `${timestamp} ${level} ${contextStr} ${message}`;
    }
}
