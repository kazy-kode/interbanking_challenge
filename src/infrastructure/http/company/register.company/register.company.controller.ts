import { Controller, Post, Body, HttpCode, HttpStatus, BadRequestException, ConflictException } from '@nestjs/common';
import { RegisterCompanyHandler } from '../../../../application/commands/register.company.handler';
import { CompanyResponseDto } from '../dtos/company.response.dto';
import { toCompanyResponseDto } from '../dtos/company.response.mapper';
import { InvalidCuitError } from '../../../../domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../../../../domain/errors/duplicate.cuit.error';
import { RegisterCompanyDto } from './register.company.dto';

@Controller('companies')
export class RegisterCompanyController {
    constructor(private readonly registerCompanyHandler: RegisterCompanyHandler) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async registerCompany(@Body() dto: RegisterCompanyDto): Promise<CompanyResponseDto> {
        try {
            const company = await this.registerCompanyHandler.execute(dto);
            return toCompanyResponseDto(company);
        } catch (error) {
            if (error instanceof InvalidCuitError) {
                throw new BadRequestException(error.message);
            }
            if (error instanceof DuplicateCuitError) {
                throw new ConflictException(error.message);
            }
            throw error;
        }
    }
}
