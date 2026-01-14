import { GetCompaniesController } from './get.companies.controller';
import { GetCompaniesHandler } from '../../../../application/queries/get.companies.handler';
import { GetCompaniesQuery, CompanyFilter } from '../../../../application/queries/get.companies.query';
import { GetCompaniesQueryValidator } from './get.companies.query.validator';
import { COMPANIES, getCompanyList, FIXED_DATES } from '../../../../../test/fixtures/test.fixtures';

describe('GetCompaniesController', () => {
    let controller: GetCompaniesController;
    let mockHandler: jest.Mocked<GetCompaniesHandler>;

    beforeEach(() => {
        mockHandler = {
            execute: jest.fn(),
        } as any;

        controller = new GetCompaniesController(mockHandler);
    });

    describe('Happy Path', () => {
        it('should call handler with ADHERED_LAST_MONTH filter', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            mockHandler.execute.mockResolvedValue([]);

            await controller.getCompanies(query);

            expect(mockHandler.execute).toHaveBeenCalledWith(
                expect.any(GetCompaniesQuery)
            );
            expect(mockHandler.execute.mock.calls[0][0].filter).toBe(CompanyFilter.ADHERED_LAST_MONTH);
        });

        it('should call handler with WITH_TRANSFERS_LAST_MONTH filter', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.WITH_TRANSFERS_LAST_MONTH };
            mockHandler.execute.mockResolvedValue([]);

            await controller.getCompanies(query);

            expect(mockHandler.execute.mock.calls[0][0].filter).toBe(CompanyFilter.WITH_TRANSFERS_LAST_MONTH);
        });

        it('should return mapped DTOs from handler result', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            mockHandler.execute.mockResolvedValue(getCompanyList());

            const result = await controller.getCompanies(query);

            expect(result).toHaveLength(2);
            expect(result[0].id).toBe(COMPANIES.PYME_1.id);
            expect(result[0].cuit).toBe(COMPANIES.PYME_1.cuit);
            expect(result[0].razonSocial).toBe(COMPANIES.PYME_1.razonSocial);
            expect(result[0].type).toBe(COMPANIES.PYME_1.type);
        });

        it('should return empty array when handler returns empty', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            mockHandler.execute.mockResolvedValue([]);

            const result = await controller.getCompanies(query);

            expect(result).toEqual([]);
        });

        it('should format fechaAdhesion as ISO string in response', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            mockHandler.execute.mockResolvedValue([COMPANIES.PYME_1]);

            const result = await controller.getCompanies(query);

            expect(result[0].fechaAdhesion).toBe(FIXED_DATES.LAST_WEEK.toISOString());
        });
    });

    describe('Error Handling', () => {
        it('should propagate handler errors', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            const error = new Error('Database connection failed');
            mockHandler.execute.mockRejectedValue(error);

            await expect(controller.getCompanies(query)).rejects.toThrow('Database connection failed');
        });

        it('should propagate unexpected errors without modification', async () => {
            const query: GetCompaniesQueryValidator = { filter: CompanyFilter.ADHERED_LAST_MONTH };
            const error = new Error('Unexpected error');
            mockHandler.execute.mockRejectedValue(error);

            await expect(controller.getCompanies(query)).rejects.toThrow(error);
        });
    });
});
