/**
 * Shared test fixtures for consistent mock data across unit and E2E tests.
 * Use these pre-defined instances instead of creating new ones in each test.
 * 
 * All CUITs are imported from the shared seed data to ensure consistency
 * between production seeds and test fixtures.
 */

import { Company, CompanyType, CompanyProps } from '../../src/domain/entities/company.entity';
import { Transfer, TransferProps } from '../../src/domain/entities/transfer.entity';
import { SEED_CUITS, SEED_CUITS_FORMATTED, INVALID_CUITS } from '../../src/shared/seed.data';

// Re-export for convenience
export { SEED_CUITS, SEED_CUITS_FORMATTED, INVALID_CUITS };

// ============================================================
// Valid CUITs (aliases for backwards compatibility)
// ============================================================
export const VALID_CUITS = {
    PYME_1: SEED_CUITS.PYME_1,
    PYME_1_WITH_DASHES: SEED_CUITS_FORMATTED.PYME_1,
    PYME_2: SEED_CUITS.PYME_2,
    CORPORATE_1: SEED_CUITS.CORPORATE_1,
    CORPORATE_2: SEED_CUITS.CORPORATE_5,
} as const;

// ============================================================
// Fixed Dates (for deterministic testing)
// ============================================================
export const FIXED_DATES = {
    NOW: new Date('2024-01-15T12:00:00.000Z'),
    YESTERDAY: new Date('2024-01-14T12:00:00.000Z'),
    LAST_WEEK: new Date('2024-01-08T12:00:00.000Z'),
    LAST_MONTH: new Date('2023-12-15T12:00:00.000Z'),
    TWO_MONTHS_AGO: new Date('2023-11-15T12:00:00.000Z'),
} as const;

// ============================================================
// Company Props (raw data for creating instances)
// ============================================================
export const COMPANY_PROPS: Record<string, CompanyProps> = {
    PYME_1: {
        id: 'company-pyme-1',
        cuit: VALID_CUITS.PYME_1,
        razonSocial: 'Test PYME S.R.L.',
        type: CompanyType.PYME,
        fechaAdhesion: FIXED_DATES.LAST_WEEK,
    },
    PYME_2: {
        id: 'company-pyme-2',
        cuit: VALID_CUITS.PYME_2,
        razonSocial: 'Otra PYME S.A.',
        type: CompanyType.PYME,
        fechaAdhesion: FIXED_DATES.LAST_MONTH,
    },
    CORPORATE_1: {
        id: 'company-corp-1',
        cuit: VALID_CUITS.CORPORATE_1,
        razonSocial: 'Gran Corporación S.A.',
        type: CompanyType.CORPORATE,
        fechaAdhesion: FIXED_DATES.YESTERDAY,
    },
    CORPORATE_2: {
        id: 'company-corp-2',
        cuit: VALID_CUITS.CORPORATE_2,
        razonSocial: 'Mega Corp Internacional',
        type: CompanyType.CORPORATE,
        fechaAdhesion: FIXED_DATES.TWO_MONTHS_AGO,
    },
};

// ============================================================
// Company Instances (ready to use in tests)
// ============================================================
export const COMPANIES = {
    PYME_1: new Company(COMPANY_PROPS.PYME_1),
    PYME_2: new Company(COMPANY_PROPS.PYME_2),
    CORPORATE_1: new Company(COMPANY_PROPS.CORPORATE_1),
    CORPORATE_2: new Company(COMPANY_PROPS.CORPORATE_2),
} as const;

// ============================================================
// Transfer Props (raw data for creating instances)
// ============================================================
export const TRANSFER_PROPS: Record<string, TransferProps> = {
    RECENT_1: {
        id: 'transfer-recent-1',
        importe: 150000.50,
        empresaId: COMPANY_PROPS.PYME_1.id,
        cuentaDebito: '0140123456789012345678',
        cuentaCredito: '0170098765432109876543',
        fecha: FIXED_DATES.YESTERDAY,
    },
    RECENT_2: {
        id: 'transfer-recent-2',
        importe: 500000.00,
        empresaId: COMPANY_PROPS.CORPORATE_1.id,
        cuentaDebito: '0110567890123456789012',
        cuentaCredito: '0290123456789012345678',
        fecha: FIXED_DATES.LAST_WEEK,
    },
    OLD_1: {
        id: 'transfer-old-1',
        importe: 75000.25,
        empresaId: COMPANY_PROPS.PYME_2.id,
        cuentaDebito: '0200111122223333444455',
        cuentaCredito: '0110555566667777888899',
        fecha: FIXED_DATES.TWO_MONTHS_AGO,
    },
};

// ============================================================
// Transfer Instances (ready to use in tests)
// ============================================================
export const TRANSFERS = {
    RECENT_1: new Transfer(TRANSFER_PROPS.RECENT_1),
    RECENT_2: new Transfer(TRANSFER_PROPS.RECENT_2),
    OLD_1: new Transfer(TRANSFER_PROPS.OLD_1),
} as const;

// ============================================================
// Helper Functions
// ============================================================

/**
 * Creates a company with custom overrides
 */
export function createCompany(overrides: Partial<CompanyProps> = {}): Company {
    return new Company({
        ...COMPANY_PROPS.PYME_1,
        id: `company-${Date.now()}`,
        ...overrides,
    });
}

/**
 * Creates a transfer with custom overrides
 */
export function createTransfer(overrides: Partial<TransferProps> = {}): Transfer {
    return new Transfer({
        ...TRANSFER_PROPS.RECENT_1,
        id: `transfer-${Date.now()}`,
        ...overrides,
    });
}

/**
 * Returns an array of sample companies for list tests
 */
export function getCompanyList(): Company[] {
    return [COMPANIES.PYME_1, COMPANIES.CORPORATE_1];
}

// ============================================================
// Mock Repository Factories
// ============================================================

import { CompanyRepositoryPort } from '../../src/domain/ports/company.repository.port';
import { TransferRepositoryPort } from '../../src/domain/ports/transfer.repository.port';

/**
 * Creates a mocked CompanyRepositoryPort for unit tests
 */
export function createMockCompanyRepository(): jest.Mocked<CompanyRepositoryPort> {
    return {
        save: jest.fn(),
        findByCuit: jest.fn(),
        findByAdhesionDateAfter: jest.fn(),
        findByIds: jest.fn(),
    };
}

/**
 * Creates a mocked TransferRepositoryPort for unit tests
 */
export function createMockTransferRepository(): jest.Mocked<TransferRepositoryPort> {
    return {
        save: jest.fn(),
        findCompanyIdsWithTransfersAfter: jest.fn(),
    };
}
