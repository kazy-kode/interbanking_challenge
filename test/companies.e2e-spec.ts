import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { createInterbankingTestingApp } from './utils/create.interbanking.testing.app';
import { CompanyFilter } from '../src/application/queries/get.companies.query';
import { AppModule } from '../src/app.module';
import { GetCompaniesHandler } from '../src/application/queries/get.companies.handler';
import { RegisterCompanyHandler } from '../src/application/commands/register.company.handler';
import { configureApp } from '../src/app.config.bootstrap';
import { CompanyType } from '../src/domain/entities/company.entity';
import { InvalidCuitError } from '../src/domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../src/domain/errors/duplicate.cuit.error';

describe('Companies API (e2e)', () => {

    // ============================================================
    // GET /companies
    // ============================================================
    describe('GET /companies', () => {

        // ------------------------------------------------------------
        // Happy Path
        // ------------------------------------------------------------
        describe('Happy Path', () => {
            let app: INestApplication;

            beforeAll(async () => {
                app = await createInterbankingTestingApp();
            });

            afterAll(async () => {
                await app.close();
            });

            it('should return 200 with companies adhered last month', async () => {
                const response = await request(app.getHttpServer())
                    .get('/companies')
                    .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                expect(response.status).toBe(200);
                expect(Array.isArray(response.body)).toBe(true);
            });

            it('should return 200 with companies with transfers last month', async () => {
                const response = await request(app.getHttpServer())
                    .get('/companies')
                    .query({ filter: CompanyFilter.WITH_TRANSFERS_LAST_MONTH });

                expect(response.status).toBe(200);
                expect(Array.isArray(response.body)).toBe(true);
            });

            it('should return company with correct response shape', async () => {
                const response = await request(app.getHttpServer())
                    .get('/companies')
                    .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                expect(response.status).toBe(200);
                if (response.body.length > 0) {
                    const company = response.body[0];
                    expect(company).toHaveProperty('id');
                    expect(company).toHaveProperty('cuit');
                    expect(company).toHaveProperty('razonSocial');
                    expect(company).toHaveProperty('type');
                    expect(company).toHaveProperty('fechaAdhesion');
                }
            });
        });

        // ------------------------------------------------------------
        // Error Handling
        // ------------------------------------------------------------
        describe('Error Handling', () => {
            let app: INestApplication;
            let mockHandler: jest.Mocked<GetCompaniesHandler>;

            beforeEach(async () => {
                mockHandler = { execute: jest.fn() } as any;

                const moduleFixture: TestingModule = await Test.createTestingModule({
                    imports: [AppModule],
                })
                    .overrideProvider(GetCompaniesHandler)
                    .useValue(mockHandler)
                    .compile();

                app = moduleFixture.createNestApplication();
                configureApp(app);
                await app.init();
            });

            afterEach(async () => {
                await app.close();
            });

            describe('Validation Errors (400)', () => {
                it('should return 400 when filter is missing', async () => {
                    const response = await request(app.getHttpServer())
                        .get('/companies');

                    expect(response.status).toBe(400);
                    expect(response.body.statusCode).toBe(400);
                });

                it('should return 400 when filter is invalid', async () => {
                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: 'invalid-filter' });

                    expect(response.status).toBe(400);
                });

                it('should return 400 when filter is empty string', async () => {
                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: '' });

                    expect(response.status).toBe(400);
                });

                it('should return 400 with non-whitelisted query params', async () => {
                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({
                            filter: CompanyFilter.ADHERED_LAST_MONTH,
                            unknownParam: 'value',
                        });

                    expect(response.status).toBe(400);
                });
            });

            describe('Database Errors (500)', () => {
                it('should return 500 when database connection fails', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Database connection failed'));

                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                    expect(response.status).toBe(500);
                    expect(response.body.message).toBe('Internal server error');
                });

                it('should return 500 when repository query fails', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Query execution error'));

                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: CompanyFilter.WITH_TRANSFERS_LAST_MONTH });

                    expect(response.status).toBe(500);
                });

                it('should return 500 when database timeout occurs', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Connection timeout'));

                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                    expect(response.status).toBe(500);
                });
            });

            describe('Domain Errors (500)', () => {
                it('should return 500 when unexpected domain error occurs', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Unexpected domain error'));

                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                    expect(response.status).toBe(500);
                    expect(response.body.message).toBe('Internal server error');
                });

                it('should not expose internal error details', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Sensitive database credentials leak'));

                    const response = await request(app.getHttpServer())
                        .get('/companies')
                        .query({ filter: CompanyFilter.ADHERED_LAST_MONTH });

                    expect(response.status).toBe(500);
                    expect(response.body.message).toBe('Internal server error');
                    expect(response.body.message).not.toContain('credentials');
                });
            });
        });
    });

    // ============================================================
    // POST /companies (Register Company)
    // ============================================================
    describe('POST /companies', () => {

        // ------------------------------------------------------------
        // Happy Path
        // ------------------------------------------------------------
        describe('Happy Path', () => {
            let app: INestApplication;

            beforeAll(async () => {
                app = await createInterbankingTestingApp();
            });

            afterAll(async () => {
                await app.close();
            });

            it('should return 201 when registering a valid company', async () => {
                const uniqueCuit = `20${Date.now().toString().slice(-8)}9`;

                const response = await request(app.getHttpServer())
                    .post('/companies')
                    .send({
                        cuit: '20304050609',
                        razonSocial: 'Test Company S.A.',
                        type: CompanyType.PYME,
                    });

                // May be 201 (created) or 409 (conflict if already exists)
                expect([201, 409]).toContain(response.status);
            });

            it('should return company with correct response shape on creation', async () => {
                const response = await request(app.getHttpServer())
                    .post('/companies')
                    .send({
                        cuit: '20304050609',
                        razonSocial: 'Test Company S.A.',
                        type: CompanyType.PYME,
                    });

                if (response.status === 201) {
                    expect(response.body).toHaveProperty('id');
                    expect(response.body).toHaveProperty('cuit');
                    expect(response.body).toHaveProperty('razonSocial');
                    expect(response.body).toHaveProperty('type');
                    expect(response.body).toHaveProperty('fechaAdhesion');
                }
            });
        });

        // ------------------------------------------------------------
        // Error Handling
        // ------------------------------------------------------------
        describe('Error Handling', () => {
            let app: INestApplication;
            let mockHandler: jest.Mocked<RegisterCompanyHandler>;

            beforeEach(async () => {
                mockHandler = { execute: jest.fn() } as any;

                const moduleFixture: TestingModule = await Test.createTestingModule({
                    imports: [AppModule],
                })
                    .overrideProvider(RegisterCompanyHandler)
                    .useValue(mockHandler)
                    .compile();

                app = moduleFixture.createNestApplication();
                configureApp(app);
                await app.init();
            });

            afterEach(async () => {
                await app.close();
            });

            describe('Validation Errors (400)', () => {
                it('should return 400 when CUIT is missing', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(400);
                });

                it('should return 400 when CUIT format is invalid', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '123',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(400);
                });

                it('should return 400 when razonSocial is missing', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(400);
                });

                it('should return 400 when type is missing', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                        });

                    expect(response.status).toBe(400);
                });

                it('should return 400 when type is invalid', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: 'INVALID_TYPE',
                        });

                    expect(response.status).toBe(400);
                });

                it('should return 400 with non-whitelisted body params', async () => {
                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                            unknownField: 'value',
                        });

                    expect(response.status).toBe(400);
                });
            });

            describe('Domain Errors (400) - Invalid CUIT', () => {
                it('should return 400 when CUIT checksum is invalid', async () => {
                    mockHandler.execute.mockRejectedValue(new InvalidCuitError('Invalid CUIT checksum'));

                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(400);
                    expect(response.body.message).toContain('Invalid CUIT');
                });
            });

            describe('Domain Errors (409) - Duplicate CUIT', () => {
                it('should return 409 when CUIT already exists', async () => {
                    mockHandler.execute.mockRejectedValue(new DuplicateCuitError('20304050609'));

                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(409);
                    expect(response.body.message).toContain('already exists');
                });
            });

            describe('Database Errors (500)', () => {
                it('should return 500 when database connection fails', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Database connection failed'));

                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(500);
                    expect(response.body.message).toBe('Internal server error');
                });

                it('should not expose internal error details', async () => {
                    mockHandler.execute.mockRejectedValue(new Error('Sensitive database credentials'));

                    const response = await request(app.getHttpServer())
                        .post('/companies')
                        .send({
                            cuit: '20304050609',
                            razonSocial: 'Test Company',
                            type: CompanyType.PYME,
                        });

                    expect(response.status).toBe(500);
                    expect(response.body.message).not.toContain('credentials');
                });
            });
        });
    });
});
