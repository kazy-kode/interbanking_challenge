import { Company } from '../entities/company.entity';

export const COMPANY_REPOSITORY = Symbol('COMPANY_REPOSITORY');

export interface CompanyRepositoryPort {
    save(company: Company): Promise<Company>;
    findByCuit(cuit: string): Promise<Company | null>;
    findByAdhesionDateAfter(date: Date): Promise<Company[]>;
    findByIds(ids: string[]): Promise<Company[]>;
}
