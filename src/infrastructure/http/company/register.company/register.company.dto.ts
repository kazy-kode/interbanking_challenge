import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { CompanyType } from '../../../../domain/entities/company.entity';

export class RegisterCompanyDto {
    @IsNotEmpty({ message: 'CUIT is required' })
    @IsString({ message: 'CUIT must be a string' })
    @Matches(/^[\d-]{11,13}$/, { message: 'CUIT must be 11 digits (dashes optional)' })
    cuit: string;

    @IsNotEmpty({ message: 'Razón Social is required' })
    @IsString({ message: 'Razón Social must be a string' })
    razonSocial: string;

    @IsNotEmpty({ message: 'Company type is required' })
    @IsEnum(CompanyType, { message: 'Type must be PYME or CORPORATE' })
    type: CompanyType;
}
