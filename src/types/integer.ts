import TypeValidator from '../typeValidator.js'

export default class IntegerValidator<N = never> extends TypeValidator<number | N> {
  declare value: number

  nullable(): IntegerValidator<N | null> {
    return super.nullable() as unknown as IntegerValidator<N | null>
  }

  optional(): IntegerValidator<N | undefined> {
    return super.optional() as unknown as IntegerValidator<N | undefined>
  }

  inRange(from: number, to: number): this {
    return this.rule('inRange', () => this.value >= from && this.value <= to, `must be between ${from} and ${to}`, [from, to])
  }

  notZero(): this {
    return this.rule('notZero', () => this.value !== 0, 'must not be zero')
  }

  unsigned(): this {
    return this.rule('unsigned', () => this.value >= 0, 'must not be negative')
  }
}
