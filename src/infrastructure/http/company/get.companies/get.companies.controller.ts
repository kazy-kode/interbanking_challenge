import { Controller, Get, Query } from '@nestjs/common';
import { GetCompaniesHandler } from '../../../../application/queries/get.companies.handler';
import { GetCompaniesQuery } from '../../../../application/queries/get.companies.query';
import { CompanyResponseDto } from '../dtos/company.response.dto';
import { toCompanyResponseDto } from '../dtos/company.response.mapper';
import { GetCompaniesQueryValidator } from './get.companies.query.validator';

@Controller('companies')
export class GetCompaniesController {
    constructor(private readonly getCompaniesHandler: GetCompaniesHandler) { }

    @Get()
    async getCompanies(@Query() query: GetCompaniesQueryValidator): Promise<CompanyResponseDto[]> {

        const companies = await this.getCompaniesHandler.execute(new GetCompaniesQuery(query.filter));
        return companies.map(c => toCompanyResponseDto(c));
    }
}
