import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.config.bootstrap';

/**
 * Creates a fully configured NestJS testing application.
 * Uses the same configureApp() as main.ts to guarantee identical configuration.
 */
export async function createInterbankingTestingApp(): Promise<INestApplication> {
    const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
    }).compile();

    const app = moduleFixture.createNestApplication();

    // Apply same configuration as main.ts
    configureApp(app);

    await app.init();

    return app;
}
