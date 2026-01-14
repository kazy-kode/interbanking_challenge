# AWS Lambda - Company Registration

Este directorio contiene el **diseño teorico** para una funcion Lambda de AWS que maneja requests de registro de empresas. Esto es un documento de diseno.

---

## 🏗️ Monorepo Pattern

La Lambda **reutiliza la logica de dominio de la aplicacion principal**:

```
interbanking_challenge/          (monorepo root)
├── src/
│   ├── domain/                  ← Shared domain layer
│   │   ├── entities/            (Company, Transfer)
│   │   ├── value-objects/       (Cuit)
│   │   └── errors/              (InvalidCuitError, DuplicateCuitError)
│   └── application/
│       └── commands/            (RegisterCompanyCommand)
│
└── aws-lambda/
    └── handler.ts               ← Imports from ../src/domain/
```

### Beneficios de esta enfoque

1. **DRY Principle** - No se duplica la logica de validacion de negocio
2. **Consistency** - Reglas de negocio consistentes en la API HTTP y la Lambda
3. **Single Source of Truth** - Un solo lugar para corregir errores
4. **Testability** - Logica de dominio ya probada

### Aspectos Lambda-Specific

- **DynamoDB repository adapter** (en lugar de in-memory)
- **API Gateway event handling** (LambdaEvent/LambdaResponse types)
- **Error mapping** to HTTP responses (400, 409, 500)

---

## Diagrama de Arquitectura

```
┌──────────────┐     ┌─────────────────┐     ┌───────────────┐     ┌───────────┐
│   Client     │────▶│   API Gateway   │────▶│    Lambda     │────▶│ DynamoDB  │
│              │     │   (REST API)    │     │   Function    │     │  (Table)  │
└──────────────┘     └─────────────────┘     └───────────────┘     └───────────┘
                                                    │
                                                    ▼
                                           ┌───────────────┐
                                           │  Shared Code  │
                                           │  from src/    │
                                           │  - Cuit VO    │
                                           │  - Company    │
                                           │  - Errors     │
                                           └───────────────┘
```

---

## Formato

### Request

```http
POST /companies
Content-Type: application/json

{
  "cuit": "20-30405060-9",
  "razonSocial": "Mi Empresa SRL",
  "type": "PYME"
}
```


###  Response (201 Created)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "cuit": "20304050609",
  "razonSocial": "Mi Empresa SRL",
  "type": "PYME",
  "fechaAdhesion": "2026-01-14T12:30:45.123Z"
}
```

### Validation Error Response (400 Bad Request)

```json
{
  "message": "Invalid CUIT checksum"
}
```

### Conflict Error Response (409 Conflict)

```json
{
  "message": "Company with CUIT 20-30405060-9 already exists"
}
```

### Server Error Response (500 Internal Server Error)

```json
{
  "message": "Internal server error"
}
```

---

## Validation Rules

Validacion de dominio exactamente igual que la de la api HHTP.

---

## Integration with Main System

### API Gateway Trigger

Preferiblemente codeado con CDK.

```yaml
# serverless.yml example
functions:
  registerCompany:
    handler: aws-lambda/handler.handler
    events:
      - http:
          path: /companies
          method: post
          cors: true
          authorizer:
            type: COGNITO_USER_POOLS
            authorizerId: !Ref ApiGatewayAuthorizer
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `TABLE_NAME` | DynamoDB table name |
| `AWS_REGION` | AWS region |

---

## IAM Permissions Required

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:Query"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/Companies",
        "arn:aws:dynamodb:*:*:table/Companies/index/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

---

## Production Monorepo Considerations

En un monorepo productivo, se deberia:

1. **Usar npm/yarn workspaces** para compartir paquetes:
   ```
   packages/
   ├── domain/           # @company/domain
   ├── api/              # NestJS app
   └── lambda/           # AWS Lambda
   ```

2. **Bundle para Lambda** usar esbuild/webpack para incluir el codigo compartido

3. **Separar TypeScript configs** para cada paquete

4. **Pipeline CI/CD** para desplegar tanto la API como la Lambda desde el mismo repo