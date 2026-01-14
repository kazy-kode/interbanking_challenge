import { Injectable, Inject } from '@nestjs/common';
import { Company } from '../../domain/entities/company.entity';
import type { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { COMPANY_REPOSITORY } from '../../domain/ports/company.repository.port';
import type { TransferRepositoryPort } from '../../domain/ports/transfer.repository.port';
import { TRANSFER_REPOSITORY } from '../../domain/ports/transfer.repository.port';
import { GetCompaniesQuery, CompanyFilter } from './get.companies.query';

@Injectable()
export class GetCompaniesHandler {
    constructor(
        @Inject(COMPANY_REPOSITORY)
        private readonly companyRepository: CompanyRepositoryPort,
        @Inject(TRANSFER_REPOSITORY)
        private readonly transferRepository: TransferRepositoryPort,
    ) { }

    async execute(query: GetCompaniesQuery): Promise<Company[]> {
        if (!query.filter) {
            return [];
        }

        const thirtyDaysAgo = this.getDateThirtyDaysAgo();

        if (query.filter === CompanyFilter.ADHERED_LAST_MONTH) {
            return this.companyRepository.findByAdhesionDateAfter(thirtyDaysAgo);
        }

        if (query.filter === CompanyFilter.WITH_TRANSFERS_LAST_MONTH) {
            const companyIds = await this.transferRepository.findCompanyIdsWithTransfersAfter(thirtyDaysAgo);
            if (companyIds.length === 0) {
                return [];
            }
            return this.companyRepository.findByIds(companyIds);
        }

        return [];
    }

    private getDateThirtyDaysAgo(): Date {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        return date;
    }
}
