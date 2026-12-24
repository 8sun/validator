import IntegerValidator from './types/integer.js'
import DecimalValidator from './types/decimal.js'
import ArrayValidator from './types/array.js'
import StringValidator from './types/string.js'
import DateValidator from './types/date.js'
import ObjectValidator from './types/object.js'

const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/
const DATE_TIME_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?(Z|[+-]\d{2}:\d{2})?$/

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false
  const daysInMonth = new Date(Date.UTC(2000, month, 0)).getUTCDate()
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  return day <= (month === 2 && !isLeapYear ? 28 : daysInMonth)
}

export { ValidationError } from './typeValidator.js'
export type { ValidationFailure, ValidationResult } from './typeValidator.js'

export default class Validator {
  private readonly value: unknown

  constructor(
    value: unknown,
    private readonly field?: string
  ) {
    this.value = value
  }

  isInt(): IntegerValidator {
    if (typeof this.value !== 'number') {
      return new IntegerValidator(this.value, false, 'an integer', this.field)
    }

    const isValid = Number.isSafeInteger(this.value)
    return new IntegerValidator(this.value, isValid, 'an integer', this.field)
  }

  isString(): StringValidator {
    const isValid = typeof this.value === 'string'
    return new StringValidator(this.value, isValid, 'a string', this.field)
  }

  isDecimal(): DecimalValidator {
    if (typeof this.value !== 'number') {
      return new DecimalValidator(this.value, false, 'a decimal number', this.field)
    }

    const value = Number(this.value)
    const isValid = !isNaN(parseFloat(value + '')) && isFinite(value)
    return new DecimalValidator(value, isValid, 'a decimal number', this.field)
  }

  isDate(): DateValidator<Date> {
    const isValid = this.value instanceof Date && !isNaN(this.value.getTime())
    return new DateValidator(this.value, isValid, 'a valid Date', this.field)
  }

  isDateString(): DateValidator<string> {
    if (typeof this.value !== 'string') {
      return new DateValidator(this.value, false, 'a date string (YYYY-MM-DD)', this.field)
    }
    const match = DATE_REGEX.exec(this.value)
    return new DateValidator(this.value, match !== null && isValidCalendarDate(+match[1], +match[2], +match[3]), 'a date string (YYYY-MM-DD)', this.field)
  }

  isDateTimeString(): DateValidator<string> {
    if (typeof this.value !== 'string') {
      return new DateValidator(this.value, false, 'a date-time string (YYYY-MM-DDTHH:mm:ss)', this.field)
    }
    const match = DATE_TIME_REGEX.exec(this.value)
    if (match === null) {
      return new DateValidator(this.value, false, 'a date-time string (YYYY-MM-DDTHH:mm:ss)', this.field)
    }
    const [, year, month, day, hours, minutes, seconds, millis, offset] = match
    // milliseconds are only allowed together with a timezone designator
    let isValid = isValidCalendarDate(+year, +month, +day) && +hours < 24 && +minutes < 60 && +seconds < 60 && !(millis !== undefined && offset === undefined)
    if (isValid && offset !== undefined && offset !== 'Z') {
      isValid = +offset.slice(1, 3) < 24 && +offset.slice(4, 6) < 60
    }
    return new DateValidator(this.value, isValid, 'a date-time string (YYYY-MM-DDTHH:mm:ss)', this.field)
  }

  isArray(): ArrayValidator {
    const isValid = Array.isArray(this.value)
    return new ArrayValidator(this.value, isValid, 'an array', this.field)
  }

  isObject(): ObjectValidator {
    const isValid = Object.prototype.toString.call(this.value) === '[object Object]'
    return new ObjectValidator(this.value, isValid, 'an object', this.field)
  }
}
