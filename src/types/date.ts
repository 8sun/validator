import TypeValidator from '../typeValidator.js'

export default class DateValidator<T extends Date | string = Date | string, N = never> extends TypeValidator<T | N> {
  nullable(): DateValidator<T, N | null> {
    return super.nullable() as unknown as DateValidator<T, N | null>
  }

  optional(): DateValidator<T, N | undefined> {
    return super.optional() as unknown as DateValidator<T, N | undefined>
  }
}
