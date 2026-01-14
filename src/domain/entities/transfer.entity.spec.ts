import { Transfer, TransferProps } from './transfer.entity';

describe('Transfer Entity', () => {
    describe('create', () => {
        it('should create a transfer with provided values', () => {
            const transfer = Transfer.create({
                importe: 1500.50,
                empresaId: 'company-123',
                cuentaDebito: '0140123456789012345678',
                cuentaCredito: '0170098765432109876543',
            });

            expect(transfer.importe).toBe(1500.50);
            expect(transfer.empresaId).toBe('company-123');
            expect(transfer.cuentaDebito).toBe('0140123456789012345678');
            expect(transfer.cuentaCredito).toBe('0170098765432109876543');
            expect(transfer.id).toBeDefined();
            expect(transfer.fecha).toBeInstanceOf(Date);
        });
    });

    describe('constructor', () => {
        it('should create a transfer with all provided props', () => {
            const date = new Date('2024-06-15');
            const props: TransferProps = {
                id: 'custom-id',
                importe: 2500.75,
                empresaId: 'company-456',
                cuentaDebito: '0140123456789012345678',
                cuentaCredito: '0170098765432109876543',
                fecha: date,
            };

            const transfer = new Transfer(props);

            expect(transfer.id).toBe('custom-id');
            expect(transfer.fecha).toEqual(date);
        });
    });
});
