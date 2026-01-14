import { Transfer } from '../entities/transfer.entity';

export const TRANSFER_REPOSITORY = Symbol('TRANSFER_REPOSITORY');

export interface TransferRepositoryPort {
    save(transfer: Transfer): Promise<Transfer>;
    findCompanyIdsWithTransfersAfter(date: Date): Promise<string[]>;
}
