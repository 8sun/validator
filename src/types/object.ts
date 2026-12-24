import TypeValidator, { Checkable } from '../typeValidator.js'
import Validator from '../validator.js'

export default class ObjectValidator<N = never> extends TypeValidator<object | N> {
  declare value: object

  nullable(): ObjectValidator<N | null> {
    return super.nullable() as unknown as ObjectValidator<N | null>
  }

  optional(): ObjectValidator<N | undefined> {
    return super.optional() as unknown as ObjectValidator<N | undefined>
  }

  notEmpty(): this {
    return this.rule('notEmpty', () => Object.getOwnPropertyNames(this.value).length > 0, 'must not be empty')
  }

  contains(property: string): this {
    return this.rule('contains', () => Object.hasOwn(this.value, property), `must contain property "${property}"`, [property])
  }

  // Validates nested properties, e.g. `.shape({ name: (v) => v.isString().notEmpty() })`
  shape(schema: Record<string, (value: Validator) => Checkable>): this {
    let failure = ''
    return this.rule(
      'shape',
      () => {
        for (const [key, propertyRule] of Object.entries(schema)) {
          const propertyValue = Object.hasOwn(this.value, key) ? (this.value as Record<string, unknown>)[key] : undefined
          const result = propertyRule(new Validator(propertyValue, key)).result()
          if (!result.valid) {
            failure = result.error.message
            return false
          }
        }
        return true
      },
      () => `has an invalid property: ${failure}`
    )
  }
}
