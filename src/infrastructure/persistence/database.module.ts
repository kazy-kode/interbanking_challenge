import { Module, OnModuleInit, Inject, DynamicModule } from '@nestjs/common';
import { COMPANY_REPOSITORY } from '../../domain/ports/company.repository.port';
import type { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { TRANSFER_REPOSITORY } from '../../domain/ports/transfer.repository.port';
import type { TransferRepositoryPort } from '../../domain/ports/transfer.repository.port';
import { InMemoryCompanyRepository } from './in.memory.company.repository';
import { InMemoryTransferRepository } from './in.memory.transfer.repository';
import { generateMockData } from './mock.data.seed';
import { LOGGER_SERVICE, LoggerService } from '../../shared/logger.service';

export interface DatabaseModuleOptions {
    seedData: boolean;
}

export const DATABASE_MODULE_OPTIONS = 'DATABASE_MODULE_OPTIONS';

@Module({})
export class DatabaseModule implements OnModuleInit {
    constructor(
        @Inject(COMPANY_REPOSITORY)
        private readonly companyRepository: CompanyRepositoryPort,
        @Inject(TRANSFER_REPOSITORY)
        private readonly transferRepository: TransferRepositoryPort,
        @Inject(DATABASE_MODULE_OPTIONS)
        private readonly options: DatabaseModuleOptions,
        @Inject(LOGGER_SERVICE)
        private readonly logger: LoggerService,
    ) { }

    static forRoot(options: DatabaseModuleOptions): DynamicModule {
        return {
            module: DatabaseModule,
            providers: [
                {
                    provide: DATABASE_MODULE_OPTIONS,
                    useValue: options,
                },
                {
                    provide: COMPANY_REPOSITORY,
                    useClass: InMemoryCompanyRepository,
                },
                {
                    provide: TRANSFER_REPOSITORY,
                    useClass: InMemoryTransferRepository,
                },
            ],
            exports: [COMPANY_REPOSITORY, TRANSFER_REPOSITORY],
        };
    }

    async onModuleInit() {
        if (this.options.seedData) {
            const { companies, transfers } = generateMockData();

            for (const company of companies) {
                await this.companyRepository.save(company);
            }
            for (const transfer of transfers) {
                await this.transferRepository.save(transfer);
            }

            this.logger.log(`Seeded ${companies.length} companies and ${transfers.length} transfers`, 'DatabaseModule');
        }
    }
}
