import { GetCompaniesHandler } from './get.companies.handler';
import { GetCompaniesQuery, CompanyFilter } from './get.companies.query';
import { CompanyRepositoryPort } from '../../domain/ports/company.repository.port';
import { TransferRepositoryPort } from '../../domain/ports/transfer.repository.port';
import {
    COMPANIES,
    COMPANY_PROPS,
    createMockCompanyRepository,
    createMockTransferRepository,
} from '../../../test/fixtures/test.fixtures';

describe('GetCompaniesHandler', () => {
    let handler: GetCompaniesHandler;
    let mockCompanyRepository: jest.Mocked<CompanyRepositoryPort>;
    let mockTransferRepository: jest.Mocked<TransferRepositoryPort>;

    beforeEach(() => {
        mockCompanyRepository = createMockCompanyRepository();
        mockTransferRepository = createMockTransferRepository();
        handler = new GetCompaniesHandler(mockCompanyRepository, mockTransferRepository);
    });

    describe('execute', () => {
        describe('when filter is ADHERED_LAST_MONTH', () => {
            it('should return companies that adhered in the last 30 days', async () => {
                mockCompanyRepository.findByAdhesionDateAfter.mockResolvedValue([COMPANIES.PYME_1]);

                const query = new GetCompaniesQuery(CompanyFilter.ADHERED_LAST_MONTH);
                const result = await handler.execute(query);

                expect(result).toEqual([COMPANIES.PYME_1]);
                expect(mockCompanyRepository.findByAdhesionDateAfter).toHaveBeenCalledTimes(1);
                expect(mockCompanyRepository.findByAdhesionDateAfter).toHaveBeenCalledWith(
                    expect.any(Date)
                );
            });

            it('should call repository with date 30 days ago', async () => {
                mockCompanyRepository.findByAdhesionDateAfter.mockResolvedValue([]);

                const query = new GetCompaniesQuery(CompanyFilter.ADHERED_LAST_MONTH);
                await handler.execute(query);

                const calledDate = mockCompanyRepository.findByAdhesionDateAfter.mock.calls[0][0];
                const now = new Date();
                const expectedDate = new Date();
                expectedDate.setDate(now.getDate() - 30);

                // Allow 1 second tolerance for test execution time
                expect(calledDate.getTime()).toBeCloseTo(expectedDate.getTime(), -4);
            });

            it('should return empty array when no companies found', async () => {
                mockCompanyRepository.findByAdhesionDateAfter.mockResolvedValue([]);

                const query = new GetCompaniesQuery(CompanyFilter.ADHERED_LAST_MONTH);
                const result = await handler.execute(query);

                expect(result).toEqual([]);
            });
        });

        describe('when filter is WITH_TRANSFERS_LAST_MONTH', () => {
            it('should return companies with transfers in the last 30 days', async () => {
                mockTransferRepository.findCompanyIdsWithTransfersAfter.mockResolvedValue([COMPANY_PROPS.PYME_1.id]);
                mockCompanyRepository.findByIds.mockResolvedValue([COMPANIES.PYME_1]);

                const query = new GetCompaniesQuery(CompanyFilter.WITH_TRANSFERS_LAST_MONTH);
                const result = await handler.execute(query);

                expect(result).toEqual([COMPANIES.PYME_1]);
                expect(mockTransferRepository.findCompanyIdsWithTransfersAfter).toHaveBeenCalledTimes(1);
                expect(mockCompanyRepository.findByIds).toHaveBeenCalledWith([COMPANY_PROPS.PYME_1.id]);
            });

            it('should return empty array when no company IDs with transfers found', async () => {
                mockTransferRepository.findCompanyIdsWithTransfersAfter.mockResolvedValue([]);

                const query = new GetCompaniesQuery(CompanyFilter.WITH_TRANSFERS_LAST_MONTH);
                const result = await handler.execute(query);

                expect(result).toEqual([]);
                expect(mockCompanyRepository.findByIds).not.toHaveBeenCalled();
            });

            it('should call transfer repository with date 30 days ago', async () => {
                mockTransferRepository.findCompanyIdsWithTransfersAfter.mockResolvedValue([]);

                const query = new GetCompaniesQuery(CompanyFilter.WITH_TRANSFERS_LAST_MONTH);
                await handler.execute(query);

                const calledDate = mockTransferRepository.findCompanyIdsWithTransfersAfter.mock.calls[0][0];
                const now = new Date();
                const expectedDate = new Date();
                expectedDate.setDate(now.getDate() - 30);

                expect(calledDate.getTime()).toBeCloseTo(expectedDate.getTime(), -4);
            });
        });

        describe('when filter is undefined', () => {
            it('should return empty array', async () => {
                const query = new GetCompaniesQuery(undefined);
                const result = await handler.execute(query);

                expect(result).toEqual([]);
                expect(mockCompanyRepository.findByAdhesionDateAfter).not.toHaveBeenCalled();
                expect(mockTransferRepository.findCompanyIdsWithTransfersAfter).not.toHaveBeenCalled();
            });
        });

        describe('error handling', () => {
            it('should propagate repository errors for adhered filter', async () => {
                mockCompanyRepository.findByAdhesionDateAfter.mockRejectedValue(new Error('Database error'));

                const query = new GetCompaniesQuery(CompanyFilter.ADHERED_LAST_MONTH);

                await expect(handler.execute(query)).rejects.toThrow('Database error');
            });

            it('should propagate repository errors for transfers filter', async () => {
                mockTransferRepository.findCompanyIdsWithTransfersAfter.mockRejectedValue(new Error('Database error'));

                const query = new GetCompaniesQuery(CompanyFilter.WITH_TRANSFERS_LAST_MONTH);

                await expect(handler.execute(query)).rejects.toThrow('Database error');
            });
        });
    });
});
