import { Company } from '../../../../domain/entities/company.entity';
import { CompanyResponseDto } from './company.response.dto';

export function toCompanyResponseDto(company: Company): CompanyResponseDto {
    return new CompanyResponseDto({
        id: company.id,
        cuit: company.cuit,
        razonSocial: company.razonSocial,
        type: company.type,
        fechaAdhesion: company.fechaAdhesion,
    });
}
