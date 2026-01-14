/**
 * AWS Lambda Handler for Company Registration
 * Reuses RegisterCompanyHandler from main app with DynamoDB adapter.
 */

import { RegisterCompanyHandler } from '../src/application/commands/register.company.handler';
import { RegisterCompanyCommand } from '../src/application/commands/register.company.command';
import { CompanyRepositoryPort } from '../src/domain/ports/company.repository.port';
import { Company, CompanyType } from '../src/domain/entities/company.entity';
import { InvalidCuitError } from '../src/domain/value-objects/cuit.vo';
import { DuplicateCuitError } from '../src/domain/errors/duplicate.cuit.error';

interface LambdaEvent {
    body: string;
    httpMethod: string;
    headers: Record<string, string>;
}

interface LambdaResponse {
    statusCode: number;
    headers: Record<string, string>;
    body: string;
}

interface LambdaContext {
    functionName: string;
    awsRequestId: string;
    logGroupName: string;
    logStreamName: string;
    getRemainingTimeInMillis(): number;
}

interface ValidationError {
    field: string;
    message: string;
}

class DynamoDBCompanyRepository implements CompanyRepositoryPort {
    async save(company: Company): Promise<Company> {
        console.log('[DynamoDB] save:', company.id);
        return company;
    }

    async findByCuit(cuit: string): Promise<Company | null> {
        console.log('[DynamoDB] findByCuit:', cuit);
        return null;
    }

    async findByAdhesionDateAfter(_date: Date): Promise<Company[]> {
        throw new Error('Not supported in this runtime');
    }

    async findByIds(_ids: string[]): Promise<Company[]> {
        throw new Error('Not supported in this runtime');
    }
}

function validateInput(input: unknown): { valid: boolean; data?: RegisterCompanyCommand; errors?: ValidationError[] } {
    const errors: ValidationError[] = [];

    if (!input || typeof input !== 'object') {
        return { valid: false, errors: [{ field: 'body', message: 'Request body is required' }] };
    }

    const data = input as Record<string, unknown>;

    if (!data.cuit || typeof data.cuit !== 'string') {
        errors.push({ field: 'cuit', message: 'CUIT is required and must be a string' });
    }

    if (!data.razonSocial || typeof data.razonSocial !== 'string') {
        errors.push({ field: 'razonSocial', message: 'Razón Social is required and must be a string' });
    } else if ((data.razonSocial as string).length < 2) {
        errors.push({ field: 'razonSocial', message: 'Razón Social must be at least 2 characters' });
    }

    if (!data.type || !['PYME', 'CORPORATE'].includes(data.type as string)) {
        errors.push({ field: 'type', message: 'Type must be PYME or CORPORATE' });
    }

    if (errors.length > 0) {
        return { valid: false, errors };
    }

    return {
        valid: true,
        data: {
            cuit: data.cuit as string,
            razonSocial: data.razonSocial as string,
            type: data.type as CompanyType,
        },
    };
}

function successResponse(company: Company): LambdaResponse {
    return {
        statusCode: 201,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
            id: company.id,
            cuit: company.cuit,
            razonSocial: company.razonSocial,
            type: company.type,
            fechaAdhesion: company.fechaAdhesion.toISOString(),
        }),
    };
}

function errorResponse(statusCode: number, message: string, errors?: ValidationError[]): LambdaResponse {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ message, errors }),
    };
}

export async function handler(event: LambdaEvent, context: LambdaContext): Promise<LambdaResponse> {
    console.log('Received event:', JSON.stringify(event));

    if (event.httpMethod !== 'POST') {
        return errorResponse(405, 'Method not allowed');
    }

    let body: unknown;
    try {
        body = JSON.parse(event.body || '{}');
    } catch {
        return errorResponse(400, 'Invalid JSON in request body');
    }

    const validation = validateInput(body);
    if (!validation.valid) {
        return errorResponse(400, 'Validation failed', validation.errors);
    }

    const repository = new DynamoDBCompanyRepository();
    const registerCompanyHandler = new RegisterCompanyHandler(repository);

    try {
        const savedCompany = await registerCompanyHandler.execute(validation.data!);
        console.log('Company registered:', savedCompany.id);
        return successResponse(savedCompany);
    } catch (error) {
        if (error instanceof InvalidCuitError) {
            return errorResponse(400, error.message);
        }
        if (error instanceof DuplicateCuitError) {
            return errorResponse(409, error.message);
        }
        console.error('Error:', error);
        return errorResponse(500, 'Internal server error');
    }
}
