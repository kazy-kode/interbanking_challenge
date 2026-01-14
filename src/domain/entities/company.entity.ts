import { v4 as uuidv4 } from 'uuid';

export enum CompanyType {
  PYME = 'PYME',
  CORPORATE = 'CORPORATE',
}

export interface CompanyProps {
  id: string;
  cuit: string;
  razonSocial: string;
  type: CompanyType;
  fechaAdhesion: Date;
}

export interface CreateCompanyProps {
  cuit: string;
  razonSocial: string;
  type: CompanyType;
}

export class Company {
  readonly id: string;
  readonly cuit: string;
  readonly razonSocial: string;
  readonly type: CompanyType;
  readonly fechaAdhesion: Date;

  constructor(props: CompanyProps) {
    this.id = props.id;
    this.cuit = props.cuit;
    this.razonSocial = props.razonSocial;
    this.type = props.type;
    this.fechaAdhesion = props.fechaAdhesion;
  }

  static create(props: CreateCompanyProps): Company {
    return new Company({
      id: uuidv4(),
      cuit: props.cuit,
      razonSocial: props.razonSocial,
      type: props.type,
      fechaAdhesion: new Date(),
    });
  }
}
