import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  isNumberString,
  isBooleanString,
  isBoolean,
} from 'class-validator';
import { ERRORS } from '@libs/constants';

export function ApiPropertyBoolean({
  isOptional,
  description,
}: { isOptional?: boolean; description?: string } = {}): <TFunction, Y>(
  target: object | TFunction,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void {
  const propertyOptions: ApiPropertyOptions = {
    type: Boolean,
    example: true,
    description,
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsBoolean({ message: ERRORS.NOT_A_BOOLEAN }),
    Transform(({ value }: { value: unknown }) => {
      if (
        !isNumberString(value) &&
        (isBooleanString(value) || isBoolean(value))
      ) {
        return value === 'true' || value === true;
      }
      return value;
    }),
  );
}
