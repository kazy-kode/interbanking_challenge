import { Company, CompanyType, CompanyProps } from '../../domain/entities/company.entity';
import { Transfer, TransferProps } from '../../domain/entities/transfer.entity';
import { SEED_CUITS } from '../../shared/seed.data';

/**
 * Generates mock data for seeding the in-memory database.
 * Uses validated CUITs from shared seed data to ensure consistency.
 * 
 * Companies are organized into 4 groups to test different filter combinations:
 * - Group 1: Adhered last month ONLY (no transfers)
 * - Group 2: Has transfers ONLY (old adhesion)
 * - Group 3: BOTH conditions (recent adhesion + transfers)
 * - Group 4: NEITHER condition (old adhesion, no recent transfers)
 */
export function generateMockData(): { companies: Company[]; transfers: Transfer[] } {
    const now = new Date();

    const daysAgo = (days: number): Date => {
        const date = new Date(now);
        date.setDate(date.getDate() - days);
        return date;
    };

    // Group 1: ADHERED LAST MONTH ONLY (adhered < 30 days ago, NO transfers in last month)
    // These companies will appear in: adhered-last-month
    const adheredOnlyCompanies: CompanyProps[] = [
        { id: 'adhered-only-1', cuit: SEED_CUITS.PYME_1, razonSocial: 'Nueva Empresa SRL', type: CompanyType.PYME, fechaAdhesion: daysAgo(5) },
        { id: 'adhered-only-2', cuit: SEED_CUITS.CORPORATE_1, razonSocial: 'Startup Reciente SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(10) },
        { id: 'adhered-only-3', cuit: SEED_CUITS.INDIVIDUAL_1, razonSocial: 'Comercio Nuevo', type: CompanyType.PYME, fechaAdhesion: daysAgo(20) },
        { id: 'adhered-only-4', cuit: SEED_CUITS.CORPORATE_5, razonSocial: 'Industria Fresh SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(28) },
    ];

    // Group 2: TRANSFERS LAST MONTH ONLY (adhered > 30 days ago, HAS transfers in last month)
    // These companies will appear in: with-transfers-last-month
    const transfersOnlyCompanies: CompanyProps[] = [
        { id: 'transfers-only-1', cuit: SEED_CUITS.PYME_2, razonSocial: 'Empresa Antigua Activa SRL', type: CompanyType.PYME, fechaAdhesion: daysAgo(60) },
        { id: 'transfers-only-2', cuit: SEED_CUITS.CORPORATE_2, razonSocial: 'Corporación Establecida SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(90) },
        { id: 'transfers-only-3', cuit: SEED_CUITS.INDIVIDUAL_2, razonSocial: 'Comercio Tradicional', type: CompanyType.PYME, fechaAdhesion: daysAgo(120) },
        { id: 'transfers-only-4', cuit: SEED_CUITS.CORPORATE_6, razonSocial: 'Industria Clásica SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(180) },
    ];

    // Group 3: BOTH CONDITIONS (adhered < 30 days ago, HAS transfers in last month)
    // These companies will appear in BOTH filters
    const bothConditionsCompanies: CompanyProps[] = [
        { id: 'both-1', cuit: SEED_CUITS.PYME_3, razonSocial: 'TechStart Activa SRL', type: CompanyType.PYME, fechaAdhesion: daysAgo(5) },
        { id: 'both-2', cuit: SEED_CUITS.CORPORATE_3, razonSocial: 'Innovación Dinámica SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(15) },
        { id: 'both-3', cuit: SEED_CUITS.INDIVIDUAL_3, razonSocial: 'Comercio del Sur Activo', type: CompanyType.PYME, fechaAdhesion: daysAgo(25) },
        { id: 'both-4', cuit: SEED_CUITS.CORPORATE_7, razonSocial: 'Servicios Nuevos SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(29) },
    ];

    // Group 4: NEITHER CONDITION (adhered > 30 days ago, NO transfers in last month)
    // These companies will NOT appear in either filter
    const neitherConditionCompanies: CompanyProps[] = [
        { id: 'neither-1', cuit: SEED_CUITS.PYME_4, razonSocial: 'Empresa Inactiva SRL', type: CompanyType.PYME, fechaAdhesion: daysAgo(60) },
        { id: 'neither-2', cuit: SEED_CUITS.CORPORATE_4, razonSocial: 'Corporación Dormida SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(90) },
        { id: 'neither-3', cuit: SEED_CUITS.INDIVIDUAL_4, razonSocial: 'Comercio Pausado', type: CompanyType.PYME, fechaAdhesion: daysAgo(120) },
        { id: 'neither-4', cuit: SEED_CUITS.CORPORATE_8, razonSocial: 'Industria Sin Actividad SA', type: CompanyType.CORPORATE, fechaAdhesion: daysAgo(365) },
    ];

    const companyData: CompanyProps[] = [
        ...adheredOnlyCompanies,
        ...transfersOnlyCompanies,
        ...bothConditionsCompanies,
        ...neitherConditionCompanies,
    ];

    // Transfers for "transfers-only" companies (recent transfers, but old adhesion)
    const transfersOnlyTransfers: TransferProps[] = [
        { id: 'transfer-to-1', importe: 150000.50, empresaId: 'transfers-only-1', cuentaDebito: '0140123456789012345678', cuentaCredito: '0170098765432109876543', fecha: daysAgo(2) },
        { id: 'transfer-to-2', importe: 500000.00, empresaId: 'transfers-only-2', cuentaDebito: '0110567890123456789012', cuentaCredito: '0290123456789012345678', fecha: daysAgo(10) },
        { id: 'transfer-to-3', importe: 75000.25, empresaId: 'transfers-only-3', cuentaDebito: '0200111122223333444455', cuentaCredito: '0110555566667777888899', fecha: daysAgo(20) },
        { id: 'transfer-to-4', importe: 250000.00, empresaId: 'transfers-only-4', cuentaDebito: '0140123456789012345678', cuentaCredito: '0340999988887777666655', fecha: daysAgo(28) },
    ];

    // Transfers for "both conditions" companies (recent transfers AND recent adhesion)
    const bothTransfers: TransferProps[] = [
        { id: 'transfer-both-1', importe: 200000.00, empresaId: 'both-1', cuentaDebito: '0720444455556666777788', cuentaCredito: '0830111100009999888877', fecha: daysAgo(3) },
        { id: 'transfer-both-2', importe: 350000.75, empresaId: 'both-2', cuentaDebito: '0440222233334444555566', cuentaCredito: '0150666677778888999900', fecha: daysAgo(12) },
        { id: 'transfer-both-3', importe: 100000.00, empresaId: 'both-3', cuentaDebito: '0140111122223333444455', cuentaCredito: '0170555566667777888899', fecha: daysAgo(18) },
        { id: 'transfer-both-4', importe: 450000.00, empresaId: 'both-4', cuentaDebito: '0110222233334444555566', cuentaCredito: '0290666677778888999900', fecha: daysAgo(25) },
    ];

    // Old transfers for "neither" companies (old transfers, no recent activity)
    const neitherTransfers: TransferProps[] = [
        { id: 'transfer-neither-1', importe: 50000.00, empresaId: 'neither-1', cuentaDebito: '0140333344445555666677', cuentaCredito: '0170777788889999000011', fecha: daysAgo(60) },
        { id: 'transfer-neither-2', importe: 80000.00, empresaId: 'neither-2', cuentaDebito: '0110444455556666777788', cuentaCredito: '0290888899990000111122', fecha: daysAgo(100) },
    ];

    const transferData: TransferProps[] = [
        ...transfersOnlyTransfers,
        ...bothTransfers,
        ...neitherTransfers,
    ];

    const companies = companyData.map((props) => new Company(props));
    const transfers = transferData.map((props) => new Transfer(props));

    return { companies, transfers };
}
