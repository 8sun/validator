import TypeValidator from '../typeValidator.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default class StringValidator<N = never> extends TypeValidator<string | N> {
  declare value: string

  nullable(): StringValidator<N | null> {
    return super.nullable() as unknown as StringValidator<N | null>
  }

  optional(): StringValidator<N | undefined> {
    return super.optional() as unknown as StringValidator<N | undefined>
  }

  // length in Unicode code points, not UTF-16 units
  private get length(): number {
    return Array.from(this.value).length
  }

  notEmpty(): this {
    return this.rule('notEmpty', () => this.value.length > 0, 'must not be empty')
  }

  hasSize(size: number): this {
    return this.rule('hasSize', () => this.length === size, `must have exactly ${size} characters`, [size])
  }

  lessThan(size: number): this {
    return this.rule('lessThan', () => this.length < size, `must have fewer than ${size} characters`, [size])
  }

  greaterThan(size: number): this {
    return this.rule('greaterThan', () => this.length > size, `must have more than ${size} characters`, [size])
  }

  minLength(min: number): this {
    return this.rule('minLength', () => this.length >= min, `must have at least ${min} characters`, [min])
  }

  maxLength(max: number): this {
    return this.rule('maxLength', () => this.length <= max, `must have at most ${max} characters`, [max])
  }

  matches(pattern: RegExp): this {
    // a global/sticky regex is stateful, so match against a stateless copy
    const stateless = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''))
    return this.rule('matches', () => stateless.test(this.value), `must match ${pattern}`, [pattern])
  }

  isEmail(): this {
    return this.rule('isEmail', () => EMAIL_REGEX.test(this.value) && this.value.length <= 254, 'must be a valid email address')
  }

  isUuid(): this {
    return this.rule('isUuid', () => UUID_REGEX.test(this.value), 'must be a valid UUID')
  }

  oneOf(allowed: readonly string[]): this {
    return this.rule('oneOf', () => allowed.includes(this.value), `must be one of: ${allowed.join(', ')}`, [allowed])
  }
}
