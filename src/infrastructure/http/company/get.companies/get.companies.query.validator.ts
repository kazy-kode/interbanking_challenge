import { IsEnum, IsNotEmpty } from 'class-validator';
import { CompanyFilter } from '../../../../application/queries/get.companies.query';

export class GetCompaniesQueryValidator {
    @IsNotEmpty({ message: 'Filter is required' })
    @IsEnum(CompanyFilter, { message: `Filter must be one of: ${Object.values(CompanyFilter).join(', ')}` })
    filter: CompanyFilter;
}
