# API Documentation

## Overview

The PackPartner API uses OpenAPI 3.0 specification for automatic client generation and type safety between the backend and frontend.

## Architecture

- **Backend**: NestJS with `@nestjs/swagger` for automatic OpenAPI spec generation
- **Frontend**: Next.js with `@hey-api/openapi-ts` for typed API client generation
- **Type Safety**: Single source of truth - types are defined in the backend DTOs and automatically propagated to the frontend

## Development Setup

### Backend

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Start the development server:
   ```bash
   npm run start:dev
   ```

3. View API documentation:
   - Swagger UI: http://localhost:3001/api/docs
   - OpenAPI JSON: http://localhost:3001/api/docs-json

4. Export OpenAPI spec (for frontend code generation):
   ```bash
   npm run openapi:export
   ```

### Frontend

1. Ensure the backend OpenAPI spec is exported:
   ```bash
   cd server && npm run openapi:export
   ```

2. Install dependencies and generate API client:
   ```bash
   cd ui
   npm install
   npm run generate:api
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The `generate:api` command will:
- Read `../server/openapi.json`
- Generate TypeScript types and API client in `ui/lib/api/generated/`
- Create a typed fetch-based client

## Usage

### Making API Calls

Instead of raw `fetch`, use the generated API client:

```typescript
import { packingControllerGenerateList } from '@/lib/api/generated/sdk.gen';
import { apiClient } from '@/lib/api/client';
import type { GenerateListDto, PackingListResponse } from '@/lib/api/generated/types.gen';

const response = await packingControllerGenerateList({
  client: apiClient,
  body: {
    gender: 'male',
    age: 30,
    packingStyle: 'backpack',
    destination: ['Paris'],
    startDate: '2024-06-15',
    endDate: '2024-06-22',
    activities: ['sightseeing'],
    locale: 'en',
  },
});

if (response.error) {
  console.error(response.error);
} else {
  const packingList: PackingListResponse = response.data;
  // Use the typed response
}
```

### Adding New API Endpoints

1. Create a DTO in the backend with validation decorators:
   ```typescript
   export class MyDto {
     @ApiProperty({ description: 'Field description' })
     @IsString()
     myField: string;
   }
   ```

2. Add the endpoint to a controller:
   ```typescript
   @ApiOperation({ summary: 'My endpoint' })
   @ApiResponse({ status: 200, type: MyResponseDto })
   @Post('my-endpoint')
   async myEndpoint(@Body() dto: MyDto): Promise<MyResponseDto> {
     // Implementation
   }
   ```

3. Export the OpenAPI spec:
   ```bash
   cd server && npm run openapi:export
   ```

4. Regenerate the frontend client:
   ```bash
   cd ui && npm run generate:api
   ```

5. Use the new endpoint in the frontend:
   ```typescript
   import { myControllerMyEndpoint } from '@/lib/api/generated/sdk.gen';
   ```

## CI/CD Integration

The CI/CD pipeline automatically:
1. Builds the backend and exports the OpenAPI spec
2. Generates the frontend API client from the spec
3. Builds the frontend with the generated client
4. Builds and deploys Docker images

This ensures the frontend and backend are always in sync.

## Benefits

✅ **Type Safety**: Compile-time type checking for API calls
✅ **Single Source of Truth**: Types defined once in the backend
✅ **Auto-completion**: Full IDE support with TypeScript
✅ **Documentation**: Swagger UI for API exploration
✅ **Validation**: Request/response validation at both ends
✅ **No Type Drift**: Frontend and backend types can't diverge
✅ **Better DX**: Catch API mismatches at build time, not runtime

## API Endpoints

### POST /api/generate
Generate a personalized packing list based on trip details.

**Request Body**: `GenerateListDto`
```typescript
{
  gender: 'male' | 'female' | 'other';
  age: number;
  packingStyle: 'backpack' | 'hikingpack' | 'suitcase' | 'trolley';
  destination: string[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  activities?: string[];
  customNotes?: string;
  locale?: 'en' | 'he';
}
```

**Response**: `PackingListResponse`
```typescript
{
  preFlightTasks: PreFlightTaskItem[];
  packingItems: PackingCategory[];
}
```

### GET /api/templates
Get packing templates from the database.

### GET /api/health/liveness
Kubernetes liveness probe.

### GET /api/health/readiness
Kubernetes readiness probe with database connectivity check.
