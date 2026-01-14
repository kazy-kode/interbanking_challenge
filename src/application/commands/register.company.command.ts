import { CompanyType } from '../../domain/entities/company.entity';

export interface RegisterCompanyCommand {
    cuit: string;
    razonSocial: string;
    type: CompanyType;
}
