import { Injectable, Inject } from '@nestjs/common';
import { Company } from '../../domain/entities/company.entity';
import { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { LOGGER_SERVICE, LoggerService } from '../../shared/logger.service';

@Injectable()
export class InMemoryCompanyRepository implements CompanyRepositoryPort {
    private companies: Map<string, Company> = new Map();

    constructor(
        @Inject(LOGGER_SERVICE)
        private readonly logger: LoggerService,
    ) { }

    async save(company: Company): Promise<Company> {
        try {
            this.companies.set(company.id, company);
            return company;
        } catch (error) {
            this.logger.error(`Failed to save company: ${company.id}`, error instanceof Error ? error.stack : undefined, 'InMemoryCompanyRepository');
            throw error;
        }
    }

    async findByCuit(cuit: string): Promise<Company | null> {
        try {
            for (const company of this.companies.values()) {
                if (company.cuit === cuit) {
                    return company;
                }
            }
            return null;
        } catch (error) {
            this.logger.error(`Failed to find company by CUIT: ${cuit}`, error instanceof Error ? error.stack : undefined, 'InMemoryCompanyRepository');
            throw error;
        }
    }

    async findByAdhesionDateAfter(date: Date): Promise<Company[]> {
        try {
            return Array.from(this.companies.values()).filter(
                (company) => company.fechaAdhesion >= date,
            );
        } catch (error) {
            this.logger.error(`Failed to find companies by adhesion date`, error instanceof Error ? error.stack : undefined, 'InMemoryCompanyRepository');
            throw error;
        }
    }

    async findByIds(ids: string[]): Promise<Company[]> {
        try {
            const idSet = new Set(ids);
            return Array.from(this.companies.values()).filter((company) =>
                idSet.has(company.id),
            );
        } catch (error) {
            this.logger.error(`Failed to find companies by IDs`, error instanceof Error ? error.stack : undefined, 'InMemoryCompanyRepository');
            throw error;
        }
    }
}
