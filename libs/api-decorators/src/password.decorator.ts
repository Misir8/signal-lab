import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import {
  IsOptional,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ERRORS } from '@libs/constants';

export function ApiPropertyPassword({
  isOptional,
  minLength = 8,
  maxLength = 200,
  minUppercase = 1,
  minNumbers = 1,
  minSymbols = 0,
}: {
  isOptional?: boolean;
  minLength?: number;
  maxLength?: number;
  minUppercase?: number;
  minNumbers?: number;
  minSymbols?: number;
} = {}): any {
  const propertyOptions: ApiPropertyOptions = {
    type: String,
    example: 'StrongPassword123!',
    description: `Password with at least ${minLength} characters, ${minUppercase} uppercase letters, ${minNumbers} numbers, and ${minSymbols} symbols`,
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsStrongPassword(
      {
        minLength,
        minUppercase,
        minNumbers,
        minSymbols,
      },
      { message: ERRORS.WEAK_PASSWORD_ERROR },
    ),
    MinLength(minLength, { message: ERRORS.TOO_SHORT_STRING_ERROR }),
    MaxLength(maxLength, { message: ERRORS.TOO_LONG_STRING_ERROR }),
  );
}
