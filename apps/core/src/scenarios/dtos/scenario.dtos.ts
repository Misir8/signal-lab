import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsObject } from 'class-validator';
import { Type, Expose } from 'class-transformer';
import { ScenarioType, ScenarioStatus } from '@prisma/client';
import {
  ApiPropertyString,
  ApiPropertyEnum,
  ApiPropertyUUID,
} from '@libs/api-decorators';

// Request DTOs
export class RunScenarioDTO {
  @ApiPropertyString({
    isOptional: true,
    description: 'Custom name for the scenario',
    example: 'My Custom Test',
    maxLength: 255,
  })
  name?: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: true,
    description: 'Additional metadata for the scenario',
    example: { userId: '123', environment: 'test' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class ScenarioParamsDTO {
  @ApiPropertyEnum(ScenarioType)
  type: ScenarioType;
}

export class ScenarioIdParamsDTO {
  @ApiPropertyUUID()
  id: string;
}

// Response DTOs
export class RunScenarioResponseDTO {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  status: ScenarioStatus;

  @ApiProperty()
  @Expose()
  startedAt: Date;
}

export class ScenarioResultDTO {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  type: ScenarioType;

  @ApiProperty()
  @Expose()
  status: ScenarioStatus;

  @ApiProperty()
  @Expose()
  startedAt: Date;

  @ApiPropertyOptional()
  @Expose()
  completedAt?: Date;

  @ApiPropertyOptional()
  @Expose()
  duration?: number;

  @ApiPropertyOptional()
  @Expose()
  metadata?: Record<string, any>;
}

export class ScenarioListResponseDTO {
  @ApiProperty({ type: [ScenarioResultDTO] })
  @Expose()
  @Type(() => ScenarioResultDTO)
  scenarios: ScenarioResultDTO[];
}

// Swagger response schemas
export class ErrorResponseDTO {
  @ApiProperty()
  @Expose()
  message: string;

  @ApiProperty()
  @Expose()
  statusCode: number;

  @ApiPropertyOptional()
  @Expose()
  error?: string;
}
