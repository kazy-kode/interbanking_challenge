import { v4 as uuidv4 } from 'uuid';

export interface TransferProps {
    id: string;
    importe: number;
    empresaId: string;
    cuentaDebito: string;
    cuentaCredito: string;
    fecha: Date;
}

export interface CreateTransferProps {
    importe: number;
    empresaId: string;
    cuentaDebito: string;
    cuentaCredito: string;
}

export class Transfer {
    readonly id: string;
    readonly importe: number;
    readonly empresaId: string;
    readonly cuentaDebito: string;
    readonly cuentaCredito: string;
    readonly fecha: Date;

    constructor(props: TransferProps) {
        this.id = props.id;
        this.importe = props.importe;
        this.empresaId = props.empresaId;
        this.cuentaDebito = props.cuentaDebito;
        this.cuentaCredito = props.cuentaCredito;
        this.fecha = props.fecha;
    }

    static create(props: CreateTransferProps): Transfer {
        return new Transfer({
            id: uuidv4(),
            importe: props.importe,
            empresaId: props.empresaId,
            cuentaDebito: props.cuentaDebito,
            cuentaCredito: props.cuentaCredito,
            fecha: new Date(),
        });
    }
}
