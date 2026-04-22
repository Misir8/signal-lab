# NestJS Module Creation Skill

## Purpose
Create a new NestJS module following project conventions and best practices.

## When to Use
- Adding a new feature domain (e.g., users, orders, notifications)
- Creating a new API resource
- Extracting shared functionality into a module

## What This Skill Does
1. Creates proper module structure (controller, service, repository, DTOs)
2. Sets up dependency injection
3. Implements observability from the start
4. Follows project naming conventions
5. Includes basic tests

## Prerequisites
- You know the module name (e.g., "scenario", "user", "notification")
- You understand the basic operations needed (CRUD, custom actions)
- You have Prisma schema ready (if data persistence needed)

## Step-by-Step Process

### Step 1: Create Module Structure

```bash
apps/core/src/<module-name>/
├── controllers/
│   └── <module-name>.controller.ts
├── services/
│   └── <module-name>.service.ts
├── repositories/
│   └── <module-name>.repository.ts
├── dtos/
│   └── <module-name>.dtos.ts
└── <module-name>.module.ts
```

### Step 2: Create DTOs

```typescript
// dtos/<module-name>.dtos.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';

export enum MyEntityStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export class CreateMyEntityDto {
  @ApiProperty({ description: 'Entity name' })
  @IsString()
  name: string;

  @ApiProperty({ enum: MyEntityStatus })
  @IsEnum(MyEntityStatus)
  status: MyEntityStatus;
}

export class UpdateMyEntityDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ enum: MyEntityStatus, required: false })
  @IsEnum(MyEntityStatus)
  @IsOptional()
  status?: MyEntityStatus;
}

export class MyEntityResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: MyEntityStatus })
  status: MyEntityStatus;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
```

### Step 3: Create Repository

```typescript
// repositories/<module-name>.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/prisma';
import { MyEntity, Prisma } from '@prisma/client';

@Injectable()
export class MyEntityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.MyEntityCreateInput): Promise<MyEntity> {
    return this.prisma.myEntity.create({ data });
  }

  async findById(id: string): Promise<MyEntity | null> {
    return this.prisma.myEntity.findUnique({ where: { id } });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.MyEntityWhereInput;
  }): Promise<MyEntity[]> {
    return this.prisma.myEntity.findMany(params);
  }

  async update(id: string, data: Prisma.MyEntityUpdateInput): Promise<MyEntity> {
    return this.prisma.myEntity.update({ where: { id }, data });
  }

  async delete(id: string): Promise<MyEntity> {
    return this.prisma.myEntity.delete({ where: { id } });
  }
}
```

### Step 4: Create Service

```typescript
// services/<module-name>.service.ts
import { Injectable } from '@nestjs/common';
import { MyEntityRepository } from '../repositories/<module-name>.repository';
import { CreateMyEntityDto, UpdateMyEntityDto } from '../dtos/<module-name>.dtos';
import { LoggerService } from '@libs/logger';
import { NotFoundError } from '@libs/exceptions';
import * as Sentry from '@sentry/nestjs';

@Injectable()
export class MyEntityService {
  constructor(
    private readonly repository: MyEntityRepository,
    private readonly logger: LoggerService,
  ) {}

  async create(dto: CreateMyEntityDto) {
    this.logger.info('Creating entity', { name: dto.name });
    
    try {
      const entity = await this.repository.create(dto);
      
      this.logger.info('Entity created', { id: entity.id });
      return entity;
    } catch (error) {
      this.logger.error('Failed to create entity', { error, dto });
      Sentry.captureException(error, { tags: { operation: 'create' } });
      throw error;
    }
  }

  async findById(id: string) {
    this.logger.info('Finding entity', { id });
    
    const entity = await this.repository.findById(id);
    
    if (!entity) {
      this.logger.warn('Entity not found', { id });
      throw new NotFoundError('Entity not found');
    }
    
    return entity;
  }

  async findAll(params?: { skip?: number; take?: number }) {
    this.logger.info('Finding all entities', params);
    return this.repository.findAll(params);
  }

  async update(id: string, dto: UpdateMyEntityDto) {
    this.logger.info('Updating entity', { id, dto });
    
    try {
      // Verify exists
      await this.findById(id);
      
      const updated = await this.repository.update(id, dto);
      
      this.logger.info('Entity updated', { id });
      return updated;
    } catch (error) {
      this.logger.error('Failed to update entity', { error, id, dto });
      Sentry.captureException(error, { tags: { operation: 'update' } });
      throw error;
    }
  }

  async delete(id: string) {
    this.logger.info('Deleting entity', { id });
    
    try {
      // Verify exists
      await this.findById(id);
      
      const deleted = await this.repository.delete(id);
      
      this.logger.info('Entity deleted', { id });
      return deleted;
    } catch (error) {
      this.logger.error('Failed to delete entity', { error, id });
      Sentry.captureException(error, { tags: { operation: 'delete' } });
      throw error;
    }
  }
}
```

### Step 5: Create Controller

```typescript
// controllers/<module-name>.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MyEntityService } from '../services/<module-name>.service';
import { 
  CreateMyEntityDto, 
  UpdateMyEntityDto, 
  MyEntityResponseDto 
} from '../dtos/<module-name>.dtos';

@ApiTags('my-entities')
@Controller('api/my-entities')
export class MyEntityController {
  constructor(private readonly service: MyEntityService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new entity' })
  @ApiResponse({ status: 201, type: MyEntityResponseDto })
  async create(@Body() dto: CreateMyEntityDto): Promise<MyEntityResponseDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all entities' })
  @ApiResponse({ status: 200, type: [MyEntityResponseDto] })
  async findAll(
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ): Promise<MyEntityResponseDto[]> {
    return this.service.findAll({ skip, take });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get entity by ID' })
  @ApiResponse({ status: 200, type: MyEntityResponseDto })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async findById(@Param('id') id: string): Promise<MyEntityResponseDto> {
    return this.service.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update entity' })
  @ApiResponse({ status: 200, type: MyEntityResponseDto })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMyEntityDto,
  ): Promise<MyEntityResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete entity' })
  @ApiResponse({ status: 200, type: MyEntityResponseDto })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async delete(@Param('id') id: string): Promise<MyEntityResponseDto> {
    return this.service.delete(id);
  }
}
```

### Step 6: Create Module

```typescript
// <module-name>.module.ts
import { Module } from '@nestjs/common';
import { PrismaModule } from '@libs/prisma';
import { ObservabilityModule } from '@libs/observability';
import { MyEntityController } from './controllers/<module-name>.controller';
import { MyEntityService } from './services/<module-name>.service';
import { MyEntityRepository } from './repositories/<module-name>.repository';

@Module({
  imports: [PrismaModule, ObservabilityModule],
  controllers: [MyEntityController],
  providers: [MyEntityService, MyEntityRepository],
  exports: [MyEntityService],
})
export class MyEntityModule {}
```

### Step 7: Register in Core Module

```typescript
// apps/core/src/core.module.ts
import { Module } from '@nestjs/common';
import { MyEntityModule } from './my-entity/my-entity.module';

@Module({
  imports: [
    // ... other modules
    MyEntityModule,
  ],
})
export class CoreModule {}
```

### Step 8: Add Tests

```typescript
// services/<module-name>.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { MyEntityService } from './<module-name>.service';
import { MyEntityRepository } from '../repositories/<module-name>.repository';
import { LoggerService } from '@libs/logger';

describe('MyEntityService', () => {
  let service: MyEntityService;
  let repository: MyEntityRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MyEntityService,
        {
          provide: MyEntityRepository,
          useValue: {
            create: jest.fn(),
            findById: jest.fn(),
            findAll: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: LoggerService,
          useValue: {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MyEntityService>(MyEntityService);
    repository = module.get<MyEntityRepository>(MyEntityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an entity', async () => {
      const dto = { name: 'Test', status: 'ACTIVE' };
      const expected = { id: '1', ...dto, createdAt: new Date(), updatedAt: new Date() };
      
      jest.spyOn(repository, 'create').mockResolvedValue(expected);
      
      const result = await service.create(dto);
      
      expect(result).toEqual(expected);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });
  });
});
```

## Checklist

Before considering the module complete:
- [ ] Module structure created
- [ ] DTOs with validation decorators
- [ ] Repository with CRUD operations
- [ ] Service with business logic
- [ ] Controller with API endpoints
- [ ] Module registered in CoreModule
- [ ] Swagger documentation added
- [ ] Observability (logs, metrics) included
- [ ] Unit tests written
- [ ] Tested locally

## Common Pitfalls

### ❌ Don't
- Put business logic in controllers
- Access Prisma directly from services
- Forget to export service from module
- Skip validation decorators
- Ignore error handling

### ✅ Do
- Keep controllers thin (delegate to services)
- Use repository pattern for data access
- Export services that other modules need
- Add validation to all DTOs
- Handle errors gracefully with proper logging

## Related Files
- `.cursor/rules/code-conventions.md` - Coding standards
- `.cursor/rules/observability-guardrails.md` - Observability requirements
- `libs/prisma/` - Database access
- `libs/exceptions/` - Custom exceptions
