import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { Transform } from 'class-transformer';
import { IsUUID, IsOptional } from 'class-validator';
import { ERRORS } from '@libs/constants';

export function ApiPropertyUUID({
  isOptional,
  version,
}: { isOptional?: boolean; version?: '3' | '4' | '5' } = {}): <TFunction, Y>(
  target: object | TFunction,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void {
  const propertyOptions: ApiPropertyOptions = {
    type: String,
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsUUID(version, { message: ERRORS.NOT_AN_UUID_ERROR }),
    Transform(({ value }: { value: unknown }) =>
      typeof value === 'string' ? value.trim() : value,
    ),
  );
}
