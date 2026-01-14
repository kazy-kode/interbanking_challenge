import { Injectable, Inject } from '@nestjs/common';
import { Company } from '../../domain/entities/company.entity';
import type { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { COMPANY_REPOSITORY } from '../../domain/ports/company.repository.port';
import { Cuit } from '../../domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../../domain/errors/duplicate.cuit.error';
import { RegisterCompanyCommand } from './register.company.command';

@Injectable()
export class RegisterCompanyHandler {
    constructor(
        @Inject(COMPANY_REPOSITORY)
        private readonly companyRepository: CompanyRepositoryPort,
    ) { }

    async execute(command: RegisterCompanyCommand): Promise<Company> {
        const validatedCuit = Cuit.create(command.cuit);

        const existingCompany = await this.companyRepository.findByCuit(validatedCuit.getValue());
        if (existingCompany) {
            throw new DuplicateCuitError(validatedCuit.getFormatted());
        }

        const company = Company.create({
            cuit: validatedCuit.getValue(),
            razonSocial: command.razonSocial,
            type: command.type,
        });

        return this.companyRepository.save(company);
    }
}
