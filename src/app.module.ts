import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig, { Environments } from './config/app.config';
import { configValidationSchema } from './config/config.validation';
import { SharedModule } from './shared/shared.module';
import { DatabaseModule } from './infrastructure/persistence/database.module';
import { RegisterCompanyHandler } from './application/commands/register.company.handler';
import { GetCompaniesHandler } from './application/queries/get.companies.handler';
import { RegisterCompanyController } from './infrastructure/http/company/register.company/register.company.controller';
import { GetCompaniesController } from './infrastructure/http/company/get.companies/get.companies.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validationSchema: configValidationSchema,
      validationOptions: {
        abortEarly: true,
      },
    }),
    SharedModule,
    DatabaseModule.forRoot({
      seedData: process.env.NODE_ENV === Environments.LOCAL || process.env.NODE_ENV === Environments.DEVELOPMENT,
    }),
  ],
  controllers: [RegisterCompanyController, GetCompaniesController],
  providers: [RegisterCompanyHandler, GetCompaniesHandler],
})
export class AppModule { }
