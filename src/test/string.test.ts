import { test } from 'node:test'
import assert from 'node:assert'
import Validator from '../validator.js'

test('Should correctly validate string', () => {
  assert.ok(!new Validator(1).isString().check(), 'isString returns true when value is a number')
  assert.ok(!new Validator(NaN).isString().check(), 'isString returns true when value is NaN')
  assert.ok(!new Validator(undefined).isString().check(), 'isString returns true when value is undefined')
  assert.ok(!new Validator(null).isString().check(), 'isString returns true when value is null')
  assert.ok(!new Validator([]).isString().check(), 'isString returns true when value is an array')
  assert.ok(!new Validator({}).isString().check(), 'isString returns true when value is an object')

  assert.ok(new Validator('string').isString().check(), 'isString returns false when value is a string')
})

test('Should correctly validate string when it is empty', () => {
  assert.ok(!new Validator('').isString().notEmpty().check(), 'isString.notEmpty returns true when value is an empty sting')
  assert.ok(new Validator(' ').isString().notEmpty().check(), 'isString.notEmpty returns false when value is not an empty sting')
})

test('Should correctly validate string when it is nullable', () => {
  assert.ok(new Validator(null).isString().notEmpty().nullable().check(), 'isString.notEmpty.nullable returns false when value is null')
  assert.ok(new Validator(null).isString().nullable().check(), 'isString.nullable returns false when value is null')
  assert.ok(new Validator('text').isString().nullable().check(), 'isString.nullable returns false when value is a string')

  assert.ok(!new Validator(undefined).isString().nullable().check(), 'isString.nullable returns true when value is undefined')
  assert.ok(!new Validator(1).isString().nullable().check(), 'isString.nullable returns false when value is a number')
  assert.ok(!new Validator({}).isString().nullable().check(), 'isString.nullable returns false when value is an empty object')
  assert.ok(!new Validator('').isString().notEmpty().nullable().check(), 'isString.notEmpty.nullable returns true when value is empty string')
})

test('Should correctly validate string when use size', () => {
  assert.ok(!new Validator('str').isString().hasSize(4).check(), 'isString.hasSize returns true when not correct')
  assert.ok(!new Validator('str').isString().hasSize(2).check(), 'isString.hasSize returns true when not correct')

  assert.ok(new Validator('str').isString().notEmpty().hasSize(3).check(), 'isString.hasSize returns false when correct')
})

test('Should correctly validate string when is less than', () => {
  assert.ok(!new Validator('string').isString().notEmpty().hasSize(6).lessThan(6).check(), 'isString.lessThan returns true when not correct')
  assert.ok(new Validator('string').isString().lessThan(7).check(), 'isString.lessThan returns false when correct')
})

test('Should correctly validate string when is greater than', () => {
  assert.ok(!new Validator('string').isString().notEmpty().hasSize(6).lessThan(7).greaterThan(6).check(), 'isString.greaterThan returns true when not correct')
  assert.ok(new Validator('string').isString().greaterThan(5).check(), 'isString.notLessThan returns false when correct')
})

test('Should be order independent for nullable/optional', () => {
  assert.ok(new Validator(null).isString().nullable().notEmpty().hasSize(3).check(), 'null passes after nullable')
  assert.ok(new Validator(null).isInt().nullable().inRange(1, 2).check(), 'null passes int range after nullable')
  assert.ok(new Validator(null).isArray().nullable().notEmpty().check(), 'array nullable')
  assert.ok(new Validator(null).isObject().nullable().notEmpty().contains('a').check(), 'object nullable')
  assert.ok(!new Validator(null).isString().notEmpty().check(), 'null fails without nullable')
  assert.ok(!new Validator(undefined).isString().nullable().check(), 'undefined fails with nullable')
  assert.ok(new Validator(undefined).isString().optional().notEmpty().check(), 'undefined passes with optional')
  assert.ok(!new Validator(null).isString().optional().check(), 'null fails with optional')
  assert.ok(!new Validator('').isString().nullable().notEmpty().check(), 'empty string still fails')
})

test('Should count string length in code points', () => {
  assert.ok(new Validator('😀').isString().hasSize(1).check(), 'emoji has size 1')
  assert.ok(new Validator('a😀').isString().lessThan(3).greaterThan(1).check(), 'emoji pair length')
})

test('Should report why validation failed', () => {
  const failed = (v: { result(): unknown }) => v.result() as { valid: boolean; error: Record<string, unknown> }

  assert.deepStrictEqual(new Validator('abc').isString().notEmpty().result(), { valid: true })
  assert.deepStrictEqual(new Validator(null).isString().nullable().result(), { valid: true })

  assert.deepStrictEqual(failed(new Validator(1).isString().notEmpty()).error, { rule: 'type', message: 'value must be a string' })
  assert.deepStrictEqual(failed(new Validator('', 'name').isString().notEmpty().hasSize(3)).error, {
    rule: 'notEmpty',
    message: 'name must not be empty',
    field: 'name'
  })
  assert.deepStrictEqual(failed(new Validator(5, 'age').isInt().inRange(1, 3).unsigned()).error, {
    rule: 'inRange',
    message: 'age must be between 1 and 3',
    field: 'age',
    params: [1, 3]
  })
  assert.strictEqual(failed(new Validator({}, 'o').isObject().contains('id')).error.rule, 'contains')
  assert.strictEqual(failed(new Validator(1.234, 'p').isDecimal().maxSize(5, 2)).error.rule, 'maxSize')
  assert.strictEqual(failed(new Validator(null).isString()).error.rule, 'type')
  assert.strictEqual(failed(new Validator('2022-02-31').isDateString()).error.rule, 'type')
})

test('Should support new string rules', () => {
  assert.ok(new Validator('abc').isString().minLength(3).maxLength(3).check())
  assert.ok(!new Validator('ab').isString().minLength(3).check())
  assert.ok(!new Validator('abcd').isString().maxLength(3).check())
  const global = /a/g
  assert.ok(new Validator('a').isString().matches(global).check() && new Validator('a').isString().matches(global).check(), 'global regex is stateless')
  assert.ok(!new Validator('b').isString().matches(/a/).check())
  assert.ok(new Validator('john.doe@example.com').isString().isEmail().check())
  assert.ok(!new Validator('john@@example.com').isString().isEmail().check())
  assert.ok(!new Validator('john@example').isString().isEmail().check())
  assert.ok(new Validator('123e4567-e89b-42d3-a456-426614174000').isString().isUuid().check())
  assert.ok(!new Validator('not-a-uuid').isString().isUuid().check())
  assert.ok(new Validator('a').isString().oneOf(['a', 'b']).check())
  assert.ok(!new Validator('c').isString().oneOf(['a', 'b']).check())
})
