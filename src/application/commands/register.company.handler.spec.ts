import { RegisterCompanyHandler } from './register.company.handler';
import { RegisterCompanyCommand } from './register.company.command';
import { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { Company, CompanyType } from '../../domain/entities/company.entity';
import { InvalidCuitError } from '../../domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../../domain/errors/duplicate.cuit.error';
import {
    VALID_CUITS,
    INVALID_CUITS,
    COMPANIES,
    createMockCompanyRepository,
} from '../../../test/fixtures/test.fixtures';

describe('RegisterCompanyHandler', () => {
    let handler: RegisterCompanyHandler;
    let mockCompanyRepository: jest.Mocked<CompanyRepositoryPort>;

    beforeEach(() => {
        mockCompanyRepository = createMockCompanyRepository();
        handler = new RegisterCompanyHandler(mockCompanyRepository);
    });

    describe('execute', () => {
        describe('successful registration', () => {
            it('should create and save a new PYME company', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(null);
                mockCompanyRepository.save.mockImplementation(async (company) => company);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'Mi Empresa PYME S.A.',
                    type: CompanyType.PYME,
                };

                const result = await handler.execute(command);

                expect(result).toBeInstanceOf(Company);
                expect(result.cuit).toBe(VALID_CUITS.PYME_1);
                expect(result.razonSocial).toBe('Mi Empresa PYME S.A.');
                expect(result.type).toBe(CompanyType.PYME);
                expect(result.id).toBeDefined();
                expect(result.fechaAdhesion).toBeInstanceOf(Date);
            });

            it('should create and save a new CORPORATE company', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(null);
                mockCompanyRepository.save.mockImplementation(async (company) => company);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.CORPORATE_1,
                    razonSocial: 'Mi Empresa Corporativa S.A.',
                    type: CompanyType.CORPORATE,
                };

                const result = await handler.execute(command);

                expect(result.type).toBe(CompanyType.CORPORATE);
            });

            it('should normalize CUIT with dashes', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(null);
                mockCompanyRepository.save.mockImplementation(async (company) => company);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1_WITH_DASHES,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                const result = await handler.execute(command);

                expect(result.cuit).toBe(VALID_CUITS.PYME_1);
            });

            it('should check for existing company before saving', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(null);
                mockCompanyRepository.save.mockImplementation(async (company) => company);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await handler.execute(command);

                expect(mockCompanyRepository.findByCuit).toHaveBeenCalledWith(VALID_CUITS.PYME_1);
                expect(mockCompanyRepository.save).toHaveBeenCalledTimes(1);
            });
        });

        describe('CUIT validation errors', () => {
            it('should throw InvalidCuitError for CUIT with wrong length', async () => {
                const command: RegisterCompanyCommand = {
                    cuit: INVALID_CUITS.TOO_SHORT,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow(InvalidCuitError);
            });

            it('should throw InvalidCuitError for CUIT with invalid checksum', async () => {
                const command: RegisterCompanyCommand = {
                    cuit: INVALID_CUITS.BAD_CHECKSUM,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow(InvalidCuitError);
            });

            it('should throw InvalidCuitError for non-numeric CUIT', async () => {
                const command: RegisterCompanyCommand = {
                    cuit: INVALID_CUITS.WITH_LETTERS,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow(InvalidCuitError);
            });
        });

        describe('duplicate CUIT errors', () => {
            it('should throw DuplicateCuitError when CUIT already exists', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(COMPANIES.PYME_1);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'New Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow(DuplicateCuitError);
            });

            it('should not save when CUIT already exists', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(COMPANIES.PYME_1);

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'New Company',
                    type: CompanyType.PYME,
                };

                try {
                    await handler.execute(command);
                } catch {
                    // Expected to throw
                }

                expect(mockCompanyRepository.save).not.toHaveBeenCalled();
            });
        });

        describe('repository errors', () => {
            it('should propagate repository errors during findByCuit', async () => {
                mockCompanyRepository.findByCuit.mockRejectedValue(new Error('Database connection failed'));

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow('Database connection failed');
            });

            it('should propagate repository errors during save', async () => {
                mockCompanyRepository.findByCuit.mockResolvedValue(null);
                mockCompanyRepository.save.mockRejectedValue(new Error('Save failed'));

                const command: RegisterCompanyCommand = {
                    cuit: VALID_CUITS.PYME_1,
                    razonSocial: 'Test Company',
                    type: CompanyType.PYME,
                };

                await expect(handler.execute(command)).rejects.toThrow('Save failed');
            });
        });
    });
});
