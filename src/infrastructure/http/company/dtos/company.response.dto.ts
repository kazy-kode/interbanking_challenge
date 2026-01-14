import { CompanyType } from '../../../../domain/entities/company.entity';

export class CompanyResponseDto {
    id: string;
    cuit: string;
    razonSocial: string;
    type: CompanyType;
    fechaAdhesion: string;

    constructor(props: {
        id: string;
        cuit: string;
        razonSocial: string;
        type: CompanyType;
        fechaAdhesion: Date;
    }) {
        this.id = props.id;
        this.cuit = props.cuit;
        this.razonSocial = props.razonSocial;
        this.type = props.type;
        this.fechaAdhesion = props.fechaAdhesion.toISOString();
    }
}
