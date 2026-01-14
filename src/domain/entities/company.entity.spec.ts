import { Company, CompanyType, CompanyProps } from './company.entity';

const VALID_CUIT = '20304050609';

describe('Company Entity', () => {
    describe('create', () => {
        it('should create a company with provided values', () => {
            const company = Company.create({
                cuit: VALID_CUIT,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            });

            expect(company.cuit).toBe(VALID_CUIT);
            expect(company.razonSocial).toBe('Test Company');
            expect(company.type).toBe(CompanyType.PYME);
            expect(company.id).toBeDefined();
            expect(company.fechaAdhesion).toBeInstanceOf(Date);
        });
    });

    describe('constructor', () => {
        it('should create a company with all provided props', () => {
            const date = new Date('2024-01-01');
            const props: CompanyProps = {
                id: 'custom-id',
                cuit: VALID_CUIT,
                razonSocial: 'Test Company',
                type: CompanyType.CORPORATE,
                fechaAdhesion: date,
            };

            const company = new Company(props);

            expect(company.id).toBe('custom-id');
            expect(company.fechaAdhesion).toEqual(date);
        });
    });
});
