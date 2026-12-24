import TypeValidator, { Checkable } from '../typeValidator.js'
import Validator from '../validator.js'

export default class ArrayValidator<N = never> extends TypeValidator<unknown[] | N> {
  declare value: unknown[]

  nullable(): ArrayValidator<N | null> {
    return super.nullable() as unknown as ArrayValidator<N | null>
  }

  optional(): ArrayValidator<N | undefined> {
    return super.optional() as unknown as ArrayValidator<N | undefined>
  }

  notEmpty(): this {
    return this.rule('notEmpty', () => this.value.length > 0, 'must not be empty')
  }

  minLength(min: number): this {
    return this.rule('minLength', () => this.value.length >= min, `must have at least ${min} items`, [min])
  }

  maxLength(max: number): this {
    return this.rule('maxLength', () => this.value.length <= max, `must have at most ${max} items`, [max])
  }

  // Validates every item, e.g. `.each((item) => item.isInt().unsigned())`
  each(itemRule: (item: Validator, index: number) => Checkable): this {
    let failure = ''
    return this.rule(
      'each',
      () => {
        for (let i = 0; i < this.value.length; i++) {
          const result = itemRule(new Validator(this.value[i], `[${i}]`), i).result()
          if (!result.valid) {
            failure = result.error.message
            return false
          }
        }
        return true
      },
      () => `has an invalid item: ${failure}`
    )
  }
}
