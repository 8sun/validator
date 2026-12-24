import { test } from 'node:test'
import assert from 'node:assert'
import Validator from '../validator.js'
import { ValidationError } from '../typeValidator.js'

// compile-time check: fails type-check if the inferred type is wrong
type Equal<A, B> = (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const typed = <T, U>(_value: T, _expected: Equal<T, U>) => undefined

test('assert returns the typed value', () => {
  const age = new Validator(5, 'age').isInt().inRange(1, 10).assert()
  typed<typeof age, number>(age, true)
  assert.strictEqual(age, 5)

  const nick = new Validator(null).isString().maxLength(3).nullable().assert()
  typed<typeof nick, string | null>(nick, true)
  assert.strictEqual(nick, null)

  const tags = new Validator(undefined).isArray().optional().nullable().assert()
  typed<typeof tags, unknown[] | undefined | null>(tags, true)

  const day = new Validator('2024-02-29').isDateString().assert()
  typed<typeof day, string>(day, true)
  const date = new Validator(new Date()).isDate().nullable().assert()
  typed<typeof date, Date | null>(date, true)

  const price = new Validator(1.5).isDecimal().maxSize(3, 1).unsigned().nullable().assert()
  typed<typeof price, number | null>(price, true)
})

test('assert throws ValidationError with failure details', () => {
  assert.throws(
    () => new Validator(0, 'age').isInt().inRange(1, 10).assert(),
    (e: unknown) => {
      assert.ok(e instanceof ValidationError)
      assert.strictEqual(e.message, 'age must be between 1 and 10')
      assert.deepStrictEqual(e.failure, { rule: 'inRange', message: 'age must be between 1 and 10', field: 'age', params: [1, 10] })
      return true
    }
  )
  assert.throws(() => new Validator('x').isInt().assert(), ValidationError)
})
