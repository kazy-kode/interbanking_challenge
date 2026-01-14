# Interbanking Challenge - SOOFT Technology

API para gestión de empresas y transferencias de interbanking implementada con **NestJS** y **Arquitectura Hexagonal**.

## 📑 Índice

**Inicio Rápido**
- [Quick Start](#-quick-start)
- [Endpoints](#-endpoints)

**Testing**
- [Tests](#-tests)

**Arquitectura & Diseño**
- [Arquitectura](#️-arquitectura)
- [Modelos de Datos](#-modelos-de-datos)
- [Validación de CUIT](#-validación-de-cuit)
- [Tecnologías](#️-tecnologías)

**AWS Lambda**
- [Lambda (Diseño Teórico)](#️-aws-lambda-diseño-teórico)

**Documentación**
- [Características Implementadas](#-características-implementadas)
- [Notas y Extras](#notas-y-extras-implementados)
- [Decisiones de Diseño](#-decisiones-de-diseño)
- [Next Steps](#-next-steps-mejoras-futuras)
- [Estructura de Archivos](#-estructura-de-archivos)

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run start:dev

# La API estará disponible en http://localhost:3000
```

---

## 📋 Endpoints

### 1. Registrar una empresa

```bash
curl -X POST http://localhost:3000/companies \
  -H "Content-Type: application/json" \
  -d '{
    "cuit": "20-30405061-7",
    "razonSocial": "Mi Empresa SRL",
    "type": "PYME"
  }'
```

**Response (201)**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "cuit": "20304050609",
  "razonSocial": "Mi Empresa SRL",
  "type": "PYME",
  "fechaAdhesion": "2026-01-14T12:30:45.123Z"
}
```

### 2. Empresas adheridas en el último mes

```bash
curl "http://localhost:3000/companies?filter=adhered-last-month"
```

**Response (200)**:
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "cuit": "20304050609",
    "razonSocial": "Mi Empresa SRL",
    "type": "PYME",
    "fechaAdhesion": "2026-01-10T12:30:45.123Z"
  }
]
```

### 3. Empresas con transferencias en el último mes

```bash
curl "http://localhost:3000/companies?filter=with-transfers-last-month"
```

> **Nota**: El parámetro `filter` es obligatorio. Si no se provee, el resultado será `400 Bad Request`.

---

## 🧪 Tests

```bash
# Ejecutar todos los tests unitarios
npm run test

# Tests E2E
npm run test:e2e
```

### Cobertura de tests

| Capa | Qué se testea |
|------|---------------|
| **Domain** | Entidades (`Company`, `Transfer`) y Value Objects (`Cuit`) |
| **Application** | Handlers/Use cases (`GetCompaniesHandler`, `RegisterCompanyHandler`) |
| **Infrastructure** | Controllers HTTP & Persistencia |
| **E2E** | Casos de uso completos y manejo de errores |

---

## 🏗️ Arquitectura

El proyecto sigue una **Arquitectura Hexagonal** con fuertes opiniones de **Onion Architecture** y DDD (Domain Driven Design):

```
src/
├── domain/                # Capa de dominio
│   ├── entities/          # Entidades (Company, Transfer)
│   ├── value-objects/     # Value Objects (Cuit)
│   ├── errors/            # Errores de dominio
│   └── ports/             # Interfaces (repository ports)
│
├── application/           # Casos de uso
│   ├── commands/          # Comandos (RegisterCompany)
│   └── queries/           # Queries (GetCompanies)
│
├── infrastructure/        # Adaptadores externos
│   ├── persistence/       # Repositorios
│   └── http/              # Controladores
│
├── shared/                # Servicios compartidos (Logger)
└── main.ts                # Punto de entrada
```

### Principios aplicados

- **Clean Architecture**: Dependencias apuntan hacia el dominio y garantizan un always-valid domain model, leverageando VO's como CUIT, ya que se autovalidan en el instanciamiento.
- **CQRS**: Separación de comandos y queries es mas practico para una mayoria de casos y es mas facil mantener el aislamientos, escalabilidad, concerns, y vistas de datos.
- **Dependency Injection**: IOC & DI, utilizando injection strings para mejor escalabilidad de codigo, aislamiento en funcionalidad y concerns, y facilidad de overrides en el caso de necesitarlo para testing.
- **Value Objects**: Validación encapsulada (CUIT)

---

## 📦 Modelos de Datos
Acorde exacto a la consigna:
- Datos de la empresa: CUIT, Razón Social, Fecha Adhesión.
- Datos de la transferencia: Importe, Id Empresa, Cuenta Débito, Cuenta Crédito.

### Company

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único |
| `cuit` | string | CUIT (11 dígitos) |
| `razonSocial` | string | Nombre legal |
| `type` | enum | `PYME` \| `CORPORATE` |
| `fechaAdhesion` | ISO8601 | Fecha de registro |

### Transfer

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único |
| `importe` | number | Monto en ARS |
| `empresaId` | UUID | Referencia a Company |
| `cuentaDebito` | string | CBU origen (22 dígitos) |
| `cuentaCredito` | string | CBU destino (22 dígitos) |
| `fecha` | ISO8601 | Fecha de la transferencia |

---

## 🔐 Validación de CUIT

El CUIT se valida según el [algoritmo oficial argentino](https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria):
- 11 dígitos exactos
- Verificación de checksum con pesos `[5,4,3,2,7,6,5,4,3,2]`
- Acepta formato con o sin guiones (se normaliza internamente)


---

## ☁️ AWS Lambda (Diseño Teórico)
La funcion de AWS leveragea la arquitectura hexagonal para reutilizar la logica de negocio implementada en la seccion de aplicacion y dominio, manteniendo la separacion de concerns y el aislamiento de la logica de negocio de la logica de infraestructura.

Ver [aws-lambda/README.md](./aws-lambda/README.md) para:
- Código de la función Lambda
- Input/Output esperados
- Integración con el sistema

---

## 🛠️ Tecnologías

- **NestJS** 11.x - Framework
- **TypeScript** 5.x - Lenguaje
- **Jest** - Testing
- **class-validator** - Validación de DTOs
- **UUID** - Generación de IDs

---

## ✨ Características Implementadas

### Requerimientos Funcionales
- ✅ Obtener empresas que realizaron transferencias en el último mes
- ✅ Obtener empresas que se adhirieron en el último mes
- ✅ Registrar adhesión de empresa (PYME o CORPORATE)

### Requerimientos No Funcionales
- ✅ NestJS standalone
- ✅ Sin Docker
- ✅ Ejecución local
- ✅ No desplegar
- ✅ Persistencia in-memory con datos mockeados
- ✅ Arquitectura Hexagonal
- ✅ Tests unitarios de controllers, handlers y value objects


## Notas y Extras Implementados

- ✅ GlobalExceptionFilter
  - Maneja centralizadamente errores HTTP con fallbacks y loggeo
- ✅ Loggeo en capa de persistencia
- ✅ Injection tokens (Symbols) para inyección de dependencias para practicidades generales, aislamiento de concerns, facilidad de DI, y facilitar overrides en tests.
- ✅ Self-validating Value Objects (CUIT)
- ✅ DTOs con class-validator y class-transformer validando datos en request.
- ✅ Fixtures/mock data reutilizables en tests y para alimentar al seed.

### Notas y Extras Implementados acerca del .env
- ✅ ConfigService para configurar la aplicacion dependiendo del entorno y tener control sobre las variables de entorno, como puerto y ENV.
- ✅ .env commiteable **exclusivamente por practicidad de este ejercicio y facilidad de ejecucion del proyecto**. **Jamas habria que commitear un .env en un proyecto real**; mantengo el .env.example como plantilla.
- ✅ Autoseed solo si ENV='local'
- ✅ Autovalidacion de ENV para garantizar que todas las env vars esten correctamente seteadas.

### Notas Tests E2E
Yo considero que los tests E2E son vitales en una aplicacion de Nest, ya que el framework incita, y fuertemente sugiere en su documentacion que los tests deben ser planteados de tal manera de levantar la aplicacion con su configuracion plena, y pickear los elementos que se requieren para el test; servicios, u otros.
Tambien asi es posible realmente testear requests y respuestas.

- ✅ Configuración compartida entre app productiva y tests (`createInterbankingTestingApp`)
- ✅ Tests E2E cubriendo casos de uso de HTTP y errores

---

### Nota sobre "Último Mes"

La consigna "último mes" se interpretó como **los últimos 30 días** desde la fecha actual (rolling window), no como "el mes calendario anterior". Esta es la interpretación más común en APIs similares y proporciona un comportamiento más predecible.

---
### Nota sobre Filtros Obligatorios

El endpoint `GET /companies` requiere el parámetro `filter`. Esta decisión se tomó porque:
- No se solicitó explícitamente un endpoint sin filtro
- Es común en APIs de reportes o datasets grandes
- Evita retornar datasets potencialmente muy grandes sin intención (parcialmente, vease paginado abajo.)

---

## 🔮 Next Steps (Mejoras Futuras)

- Usar paginado en el endpoint `GET /companies`
- Posibilidad de combinar filtros `adhered-last-month` y `with-transfers-last-month`

---

## 💡 Decisiones de Diseño

### Problematicas y decisiones técnicas adicionales
## Data Model Assumptions

### 1. Diferenciacion de company type
- Como diferenciar PYME vs Corporate companies en el data model?  
Lo mas facil es tener un type enum con valores PYME | CORPORATE. No se ha hecho otro tipo de distincion-- seria overkill para este proyecto. Caso contrario, se podrian hacer tablas diferentes.

### 2. Validar CUIT o no?
- Validar CUIT o no?
Asumi que si para ejemplificar VO with always valid domain model/vo's.
[Algoritmo de verificacion de CUIT](https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria), tambien linkeado en el archivo en si.

### 3. Definicion de 'ultimo mes'
Asumido como 'los ultimos 30 dias' desde la fecha actual (rolling window), no como "el mes calendario anterior". Esta es la interpretación más común en APIs similares y proporciona un comportamiento más predecible. (Tambien aclarado arriba.)

### 4. Formato de respuesta para la consigna 'Obtener las empresas que realizaron transferencias en el último mes.'
Devolver Ids o full company objects?
Asumi que se devuelven full company objects para facilidad del uso de la API y reducir calls adicionales de parte de otros servicios.

### 5. Formato de errores
Utilize el out-of-the-box de NestJS + class-validator/class-transformer junto a global exception filter.

```json
{
    "statusCode": 400,
    "message": [
        "Filter must be one of: adhered-last-month, with-transfers-last-month",
        "Filter is required"
    ],
    "timestamp": "2026-01-14T15:54:15.275Z",
    "path": "/companies"
}
```

### 6. Generacion de Ids con UUIDv4
Es practico, y mas flexible que usar un autoincrement o similar (mas alla de que usar un objeto in memory tendria sus caveats,) y tambien mas estandard en el environment de DDD, asi el domain model puede tener control de como generar sus IDs. ULID seria una opcion mas moderna, pero prefiero lo establecida y flexibles que son las UUIDs.

---

## 📁 Estructura de Archivos

```
interbanking_challenge/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   ├── value-objects/
│   │   ├── errors/
│   │   └── ports/
│   ├── application/
│   │   ├── commands/
│   │   └── queries/
│   ├── infrastructure/
│   │   ├── persistence/
│   │   └── http/
│   ├── shared/
│   ├── app.module.ts
│   └── main.ts
├── aws-lambda/
│   ├── handler.ts
│   └── README.md
├── test/
│   ├── companies.e2e-spec.ts
│   ├── fixtures/
│   └── utils/
├── CLARIFICATIONS.md
├── package.json
└── README.md
```
