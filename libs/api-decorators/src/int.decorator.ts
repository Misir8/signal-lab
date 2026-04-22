import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  isNumber,
  isNumberString,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { ERRORS } from '@libs/constants';

type PropertyIntParams = {
  isOptional?: boolean;
  isArray?: boolean;
  min?: number;
  max?: number;
  each?: boolean;
  default?: number;
  description?: string;
};

export function ApiPropertyInt({
  isOptional,
  min,
  max,
  each,
  ...other
}: PropertyIntParams = {}): <TFunction, Y>(
  target: object | TFunction,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void {
  const propertyOptions: ApiPropertyOptions = {
    type: Number,
    example: each ? [1, 2, 3] : 1,
    isArray: each,
    ...(min ? [{ minimum: min }] : []),
    ...(max ? [{ maximum: max }] : []),
    ...other,
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsInt({ message: ERRORS.NOT_INT_32, each }),
    Type(() => Number),
    ...(typeof min === 'number'
      ? [
          Min(min, {
            message: ERRORS.MIN_VALUE_ERROR,
            context: { minValue: min },
            each,
          }),
        ]
      : []),
    ...(typeof max === 'number'
      ? [
          Max(max, {
            message: ERRORS.MAX_VALUE_ERROR,
            context: { maxValue: max },
            each,
          }),
        ]
      : []),
    Transform(({ value }: { value: unknown }) => {
      if (!isNumberString(value) && isNumber(value)) {
        return parseInt(String(value));
      }
      return value;
    }),
  );
}
