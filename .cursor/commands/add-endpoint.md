# Command: add-endpoint

## Purpose
Add a new API endpoint to an existing NestJS module with full observability.

## Usage
```
@add-endpoint <module-name> <method> <path> <description>
```

Example:
```
@add-endpoint scenario POST /api/scenarios/:type/run "Run a scenario by type"
```

## What It Does
1. Adds new endpoint to controller
2. Implements service method
3. Adds DTOs if needed
4. Includes observability (logs, metrics)
5. Updates Swagger documentation
6. Adds basic tests

## Steps

### 1. Identify Module
Locate the module files:
```
apps/core/src/<module-name>/
├── controllers/<module-name>.controller.ts
├── services/<module-name>.service.ts
├── dtos/<module-name>.dtos.ts
```

### 2. Add DTO (if needed)
```typescript
// dtos/<module-name>.dtos.ts

export class NewOperationDto {
  @ApiProperty({ description: 'Parameter description' })
  @IsString()
  param: string;
}

export class NewOperationResponseDto {
  @ApiProperty()
  id: string;
  
  @ApiProperty()
  result: string;
}
```

### 3. Add Service Method
```typescript
// services/<module-name>.service.ts

async newOperation(dto: NewOperationDto): Promise<NewOperationResponseDto> {
  const start = Date.now();
  const context = { operation: 'newOperation', ...dto };
  
  this.logger.info('Operation started', context);
  this.metrics.incrementCounter('operation_total', { operation: 'newOperation', status: 'started' });
  
  try {
    // Business logic here
    const result = await this.performOperation(dto);
    
    const duration = Date.now() - start;
    this.logger.info('Operation completed', { ...context, duration });
    this.metrics.incrementCounter('operation_total', { operation: 'newOperation', status: 'success' });
    this.metrics.recordHistogram('operation_duration_ms', duration, { operation: 'newOperation' });
    
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    this.logger.error('Operation failed', { ...context, error, duration });
    this.metrics.incrementCounter('operation_total', { operation: 'newOperation', status: 'error' });
    Sentry.captureException(error, { tags: { operation: 'newOperation' } });
    throw error;
  }
}
```

### 4. Add Controller Endpoint
```typescript
// controllers/<module-name>.controller.ts

@Post('new-operation')
@ApiOperation({ summary: 'Perform new operation' })
@ApiResponse({ status: 200, type: NewOperationResponseDto })
@ApiResponse({ status: 400, description: 'Bad request' })
async newOperation(@Body() dto: NewOperationDto): Promise<NewOperationResponseDto> {
  return this.service.newOperation(dto);
}
```

For different HTTP methods:
```typescript
// GET
@Get('resource/:id')
async getResource(@Param('id') id: string) { }

// POST
@Post('resource')
async createResource(@Body() dto: CreateDto) { }

// PUT
@Put('resource/:id')
async updateResource(@Param('id') id: string, @Body() dto: UpdateDto) { }

// DELETE
@Delete('resource/:id')
async deleteResource(@Param('id') id: string) { }

// PATCH
@Patch('resource/:id')
async patchResource(@Param('id') id: string, @Body() dto: PatchDto) { }
```

### 5. Add Tests
```typescript
// services/<module-name>.service.spec.ts

describe('newOperation', () => {
  it('should perform operation successfully', async () => {
    const dto = { param: 'test' };
    const expected = { id: '1', result: 'success' };
    
    jest.spyOn(service, 'performOperation').mockResolvedValue(expected);
    
    const result = await service.newOperation(dto);
    
    expect(result).toEqual(expected);
  });

  it('should handle errors', async () => {
    const dto = { param: 'test' };
    const error = new Error('Operation failed');
    
    jest.spyOn(service, 'performOperation').mockRejectedValue(error);
    
    await expect(service.newOperation(dto)).rejects.toThrow(error);
  });
});
```

### 6. Test Locally
```bash
# Start services
docker compose up -d

# Test endpoint
curl -X POST http://localhost:3002/api/v1/core/<module-name>/new-operation \
  -H "Content-Type: application/json" \
  -d '{"param":"test"}'

# Check logs
docker logs signal-lab-backend --tail 50

# Check metrics
curl http://localhost:3002/api/v1/core/metrics | grep operation_total
```

### 7. Verify Observability
- [ ] Logs appear in console/Loki
- [ ] Metrics appear in Prometheus
- [ ] Errors sent to Sentry (if error occurs)
- [ ] Swagger docs updated (http://localhost:3002/api/v1/core/docs)

## Common Patterns

### Query Parameters
```typescript
@Get('search')
async search(
  @Query('q') query: string,
  @Query('limit') limit: number = 10,
  @Query('offset') offset: number = 0,
) {
  return this.service.search({ query, limit, offset });
}
```

### Path Parameters
```typescript
@Get(':id/details')
async getDetails(@Param('id') id: string) {
  return this.service.getDetails(id);
}
```

### Request Headers
```typescript
@Get('profile')
async getProfile(@Headers('authorization') auth: string) {
  return this.service.getProfile(auth);
}
```

### File Upload
```typescript
@Post('upload')
@UseInterceptors(FileInterceptor('file'))
async upload(@UploadedFile() file: Express.Multer.File) {
  return this.service.processFile(file);
}
```

## Checklist
- [ ] DTO created with validation
- [ ] Service method implemented
- [ ] Controller endpoint added
- [ ] Observability included (logs, metrics)
- [ ] Swagger documentation added
- [ ] Tests written
- [ ] Tested locally
- [ ] Error handling implemented
- [ ] No sensitive data in logs

## Related
- `.cursor/skills/observability-skill.md` - Observability patterns
- `.cursor/rules/code-conventions.md` - Coding standards
- `.cursor/rules/observability-guardrails.md` - Observability requirements
