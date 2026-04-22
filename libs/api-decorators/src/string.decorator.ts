import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ERRORS } from '@libs/constants';

type PropertyStringParams = {
  isOptional?: boolean;
  description?: string;
  minLength?: number;
  maxLength?: number;
  example?: string;
};

export function ApiPropertyString({
  isOptional,
  minLength,
  maxLength,
  example,
  description,
}: PropertyStringParams = {}): <TFunction, Y>(
  target: object | TFunction,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void {
  const propertyOptions: ApiPropertyOptions = {
    type: String,
    example,
    description,
    minLength,
    ...(maxLength ? [{ maxLength }] : []),
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsString(),
    ...(typeof minLength === 'number'
      ? [
          MinLength(minLength, {
            message: ERRORS.STRING_LENGTH_IS_TOO_SHORT_ERROR,
            context: { minLength },
          }),
        ]
      : []),
    ...(typeof maxLength === 'number'
      ? [
          MaxLength(maxLength, {
            message: ERRORS.STRING_LENGTH_IS_TOO_LONG_ERROR,
            context: { maxLength },
          }),
        ]
      : []),
  );
}
