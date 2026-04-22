import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiPropertyOptions } from '@nestjs/swagger/dist/decorators/api-property.decorator';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  Max,
  Min,
  registerDecorator,
  ValidateIf,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ERRORS } from '@libs/constants';

@ValidatorConstraint({ name: 'IsCustomDecimal', async: false })
class IsCustomDecimalConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments) {
    if (typeof value !== 'number') return false;

    const constraints = args.constraints as [number, number];
    const [minDigits, maxDigits] = constraints;
    const decimalRegex = new RegExp(
      `^-?\\d+(\\.\\d{${minDigits},${maxDigits}})?$`,
    );
    return decimalRegex.test(value.toString());
  }

  defaultMessage() {
    return ERRORS.NOT_AN_DECIMAL;
  }
}

function IsCustomDecimal(
  minDigits = 1,
  maxDigits = 6,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [minDigits, maxDigits],
      validator: IsCustomDecimalConstraint,
    });
  };
}

class ApiPropertyNumberParams {
  isOptional?: boolean;
  min?: number;
  max?: number;
  each?: boolean;
  isInt?: boolean;
  nullable?: boolean;
  decimalPlaces?: number[];
}

export function ApiPropertyNumber({
  isOptional,
  min,
  max,
  each,
  isInt = true,
  nullable = false,
  decimalPlaces = [1, 6],
}: ApiPropertyNumberParams = {}) {
  const propertyOptions: ApiPropertyOptions = {
    type: Number,
    example: each ? [1, 2, 3] : 1,
    isArray: each,
    nullable,
    ...(min ? { minimum: min } : {}),
    ...(max ? { maximum: max } : {}),
  };

  return applyDecorators(
    ...(isOptional
      ? [IsOptional(), ApiPropertyOptional(propertyOptions)]
      : [ApiProperty(propertyOptions)]),
    ...(nullable ? [ValidateIf((value) => value !== null)] : []),
    Type(() => Number),
    ...(isInt
      ? [IsInt({ message: ERRORS.NOT_AN_INTEGER, each })]
      : [IsCustomDecimal(decimalPlaces[0], decimalPlaces[1])]),
    ...(typeof min === 'number'
      ? [
          Min(min, {
            message: ERRORS.INVALID_LIMIT_VALUE,
            context: { minValue: min },
            each,
          }),
        ]
      : []),
    ...(typeof max === 'number'
      ? [
          Max(max, {
            message: ERRORS.INVALID_LIMIT_VALUE,
            context: { maxValue: max },
            each,
          }),
        ]
      : []),
  );
}
