import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { ERRORS } from '@libs/constants';

function IsCode(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isCode',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && /^\d{6}$/.test(value);
        },
        defaultMessage() {
          return 'The code must consist of 6 digits';
        },
      },
    });
  };
}

export function ApiPropertyCode({
  isOptional,
}: { isOptional?: boolean } = {}): <TFunction, Y>(
  target: object | TFunction,
  propertyKey?: string | symbol,
  descriptor?: TypedPropertyDescriptor<Y>,
) => void {
  const propertyOptions: ApiPropertyOptions = {
    type: String,
    example: '123456',
    description: 'Code (6 digits)',
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    IsCode({ message: ERRORS.INVALID_CODE_ERROR }),
    Transform(({ value }: { value: unknown }) => value),
  );
}
