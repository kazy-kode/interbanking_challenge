import { Module, Global } from '@nestjs/common';
import { LoggerService, LOGGER_SERVICE } from './logger.service';

@Global()
@Module({
    providers: [
        {
            provide: LOGGER_SERVICE,
            useClass: LoggerService,
        },
    ],
    exports: [LOGGER_SERVICE],
})
export class SharedModule { }
