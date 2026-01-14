import { BadRequestException, ConflictException } from '@nestjs/common';
import { RegisterCompanyController } from './register.company.controller';
import { RegisterCompanyHandler } from '../../../../application/commands/register.company.handler';
import { RegisterCompanyDto } from './register.company.dto';
import { InvalidCuitError } from '../../../../domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../../../../domain/errors/duplicate.cuit.error';
import { CompanyType } from '../../../../domain/entities/company.entity';
import { COMPANIES, VALID_CUITS, INVALID_CUITS } from '../../../../../test/fixtures/test.fixtures';

describe('RegisterCompanyController', () => {
    let controller: RegisterCompanyController;
    let mockHandler: jest.Mocked<RegisterCompanyHandler>;

    beforeEach(() => {
        mockHandler = {
            execute: jest.fn(),
        } as any;

        controller = new RegisterCompanyController(mockHandler);
    });

    describe('Happy Path', () => {
        it('should call handler with DTO', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company S.A.',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockResolvedValue(COMPANIES.PYME_1);

            await controller.registerCompany(dto);

            expect(mockHandler.execute).toHaveBeenCalledWith(dto);
        });

        it('should return mapped DTO on success', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company S.A.',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockResolvedValue(COMPANIES.PYME_1);

            const result = await controller.registerCompany(dto);

            expect(result.id).toBe(COMPANIES.PYME_1.id);
            expect(result.cuit).toBe(COMPANIES.PYME_1.cuit);
            expect(result.razonSocial).toBe(COMPANIES.PYME_1.razonSocial);
            expect(result.type).toBe(COMPANIES.PYME_1.type);
            expect(result.fechaAdhesion).toBe(COMPANIES.PYME_1.fechaAdhesion.toISOString());
        });

        it('should handle CORPORATE company type', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.CORPORATE_1,
                razonSocial: 'Big Corp S.A.',
                type: CompanyType.CORPORATE,
            };
            mockHandler.execute.mockResolvedValue(COMPANIES.CORPORATE_1);

            const result = await controller.registerCompany(dto);

            expect(result.type).toBe(CompanyType.CORPORATE);
        });
    });

    describe('Error Handling - Domain Errors', () => {
        it('should throw BadRequestException for InvalidCuitError', async () => {
            const dto: RegisterCompanyDto = {
                cuit: INVALID_CUITS.BAD_CHECKSUM,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockRejectedValue(new InvalidCuitError('Invalid CUIT checksum'));

            await expect(controller.registerCompany(dto)).rejects.toThrow(BadRequestException);
        });

        it('should include error message in BadRequestException', async () => {
            const dto: RegisterCompanyDto = {
                cuit: INVALID_CUITS.BAD_CHECKSUM,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockRejectedValue(new InvalidCuitError('CUIT must be exactly 11 digits'));

            try {
                await controller.registerCompany(dto);
                fail('Should have thrown');
            } catch (error) {
                expect(error).toBeInstanceOf(BadRequestException);
                expect((error as BadRequestException).message).toContain('CUIT must be exactly 11 digits');
            }
        });

        it('should throw ConflictException for DuplicateCuitError', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockRejectedValue(new DuplicateCuitError(VALID_CUITS.PYME_1));

            await expect(controller.registerCompany(dto)).rejects.toThrow(ConflictException);
        });

        it('should include CUIT in ConflictException message', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            mockHandler.execute.mockRejectedValue(new DuplicateCuitError(VALID_CUITS.PYME_1));

            try {
                await controller.registerCompany(dto);
                fail('Should have thrown');
            } catch (error) {
                expect(error).toBeInstanceOf(ConflictException);
                expect((error as ConflictException).message).toContain('already exists');
            }
        });
    });

    describe('Error Handling - Unexpected Errors', () => {
        it('should propagate unexpected errors', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            const error = new Error('Database connection failed');
            mockHandler.execute.mockRejectedValue(error);

            await expect(controller.registerCompany(dto)).rejects.toThrow('Database connection failed');
        });

        it('should not wrap unexpected errors in HTTP exceptions', async () => {
            const dto: RegisterCompanyDto = {
                cuit: VALID_CUITS.PYME_1,
                razonSocial: 'Test Company',
                type: CompanyType.PYME,
            };
            const error = new Error('Unexpected error');
            mockHandler.execute.mockRejectedValue(error);

            await expect(controller.registerCompany(dto)).rejects.toThrow(error);
            await expect(controller.registerCompany(dto)).rejects.not.toThrow(BadRequestException);
            await expect(controller.registerCompany(dto)).rejects.not.toThrow(ConflictException);
        });
    });
});
