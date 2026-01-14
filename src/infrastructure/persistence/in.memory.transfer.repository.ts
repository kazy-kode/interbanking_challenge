import { Injectable, Inject } from '@nestjs/common';
import { Transfer } from '../../domain/entities/transfer.entity';
import { TransferRepositoryPort } from '../../domain/ports/transfer.repository.port';
import { LOGGER_SERVICE, LoggerService } from '../../shared/logger.service';

@Injectable()
export class InMemoryTransferRepository implements TransferRepositoryPort {
    private transfers: Map<string, Transfer> = new Map();

    constructor(
        @Inject(LOGGER_SERVICE)
        private readonly logger: LoggerService,
    ) { }

    async save(transfer: Transfer): Promise<Transfer> {
        try {
            this.transfers.set(transfer.id, transfer);
            return transfer;
        } catch (error) {
            this.logger.error(`Failed to save transfer: ${transfer.id}`, error instanceof Error ? error.stack : undefined, 'InMemoryTransferRepository');
            throw error;
        }
    }

    async findCompanyIdsWithTransfersAfter(date: Date): Promise<string[]> {
        try {
            const companyIds = new Set<string>();
            for (const transfer of this.transfers.values()) {
                if (transfer.fecha >= date) {
                    companyIds.add(transfer.empresaId);
                }
            }
            return Array.from(companyIds);
        } catch (error) {
            this.logger.error(`Failed to find company IDs with transfers`, error instanceof Error ? error.stack : undefined, 'InMemoryTransferRepository');
            throw error;
        }
    }
}
