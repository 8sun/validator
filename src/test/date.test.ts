import { test } from 'node:test'
import assert from 'node:assert'
import Validator from '../validator.js'

test('Should correctly validate date', () => {
  assert.ok(!new Validator('2022-12-12').isDate().check(), 'isDate returns true when wrong month')
  assert.ok(!new Validator('2022-1-12').isDate().check(), 'isDate returns true when wrong month')
  assert.ok(!new Validator('').isDate().check(), 'isDate returns true when empty')
  assert.ok(!new Validator(null).isDate().check(), 'isDate returns true when null')
  assert.ok(!new Validator(true).isDate().check(), 'isDate returns true when bool')
  assert.ok(!new Validator([]).isDate().check(), 'isDate returns true when an array')
  assert.ok(!new Validator({}).isDate().check(), 'isDate returns true when an object')
  assert.ok(!new Validator(undefined).isDate().check(), 'isDate returns true when undefined')
  assert.ok(!new Validator(NaN).isDate().check(), 'isDate returns true when wrong when NaN')

  assert.ok(new Validator(new Date('2000-01-01')).isDate().check(), 'isDate returns false when correct')
  assert.ok(new Validator(new Date()).isDate().check(), 'isDate returns false when correct')
})

test('Should correctly validate date when nullable', () => {
  assert.ok(new Validator(new Date('2022-12-12T12:00:00')).isDate().nullable().check(), 'isDate.nullable returns true when not null')
  assert.ok(new Validator(new Date('2022-12-12')).isDate().nullable().check(), 'isDate.nullable returns true when date is correct')
  assert.ok(new Validator(null).isDate().nullable().check(), 'isDate.nullable returns false when null')
})

test('Should correctly validate date string', () => {
  assert.ok(!new Validator('2022-123-12').isDateString().check(), 'isDateString returns true when wrong month')
  assert.ok(!new Validator('2022-1-12').isDateString().check(), 'isDateString returns true when wrong month')
  assert.ok(!new Validator('2022-01-123').isDateString().check(), 'isDateString returns true when wrong day')
  assert.ok(!new Validator('2022-20-1').isDateString().check(), 'isDateString returns true when wrong day')
  assert.ok(!new Validator('99990-01-01').isDateString().check(), 'isDateString returns true when wrong year')
  assert.ok(!new Validator('').isDateString().check(), 'isDateString returns true when empty')
  assert.ok(!new Validator(null).isDateString().check(), 'isDateString returns true when null')
  assert.ok(!new Validator(true).isDateString().check(), 'isDateString returns true when bool')
  assert.ok(!new Validator([]).isDateString().check(), 'isDateString returns true when an array')
  assert.ok(!new Validator({}).isDateString().check(), 'isDateString returns true when an object')
  assert.ok(!new Validator(undefined).isDateString().check(), 'isDateString returns true when undefined')
  assert.ok(!new Validator(NaN).isDateString().check(), 'isDateString returns true when wrong when NaN')

  assert.ok(new Validator('2000-01-01').isDateString().check(), 'isDateString returns false when correct')
  assert.ok(new Validator('2022-12-12').isDateString().check(), 'isDateString returns false when correct')
})

test('Should correctly validate date string when nullable', () => {
  assert.ok(new Validator('2022-12-12').isDateString().nullable().check(), 'isDateString.nullable returns true when date is correct')
  assert.ok(new Validator(null).isDateString().nullable().check(), 'isDateString.nullable returns false when null')
})

test('Should correctly validate date-time string', () => {
  assert.ok(!new Validator('2022-123-12').isDateTimeString().check(), 'isDateTimeString returns true when wrong month')
  assert.ok(!new Validator('2022-1-12').isDateTimeString().check(), 'isDateTimeString returns true when wrong month')
  assert.ok(!new Validator('2022-01-123').isDateTimeString().check(), 'isDateTimeString returns true when wrong day')
  assert.ok(!new Validator('2022-20-1').isDateTimeString().check(), 'isDateTimeString returns true when wrong day')
  assert.ok(!new Validator('99990-01-01').isDateTimeString().check(), 'isDateTimeString returns true when wrong year')
  assert.ok(!new Validator('2022-12-01T1:02:20').isDateTimeString().check(), 'isDateTimeString returns true when wrong hours')
  assert.ok(!new Validator('2022-12-01T01:2:20').isDateTimeString().check(), 'isDateTimeString returns true when wrong minutes')
  assert.ok(!new Validator('2022-12-01T01:02:2').isDateTimeString().check(), 'isDateTimeString returns true when wrong seconds')
  assert.ok(!new Validator('').isDateTimeString().check(), 'isDateTimeString returns true when empty')
  assert.ok(!new Validator(null).isDateTimeString().check(), 'isDateTimeString returns true when null')
  assert.ok(!new Validator(true).isDateTimeString().check(), 'isDateTimeString returns true when bool')
  assert.ok(!new Validator([]).isDateTimeString().check(), 'isDateTimeString returns true when an array')
  assert.ok(!new Validator({}).isDateTimeString().check(), 'isDateTimeString returns true when an object')
  assert.ok(!new Validator(undefined).isDateTimeString().check(), 'isDateTimeString returns true when undefined')
  assert.ok(!new Validator(NaN).isDateTimeString().check(), 'isDateTimeString returns true when wrong when NaN')
  assert.ok(!new Validator('2022-12-12T00:00:00.123').isDateTimeString().check(), 'isDateTimeString returns true when milliseconds without Z')

  assert.ok(new Validator('2000-01-01T12:12:12Z').isDateTimeString().check(), 'isDateTimeString returns false when correct')
  assert.ok(new Validator('2022-12-12T00:00:00').isDateTimeString().check(), 'isDateTimeString returns false when correct')
  assert.ok(new Validator('2022-12-12T00:00:00.123Z').isDateTimeString().check(), 'isDateTimeString returns false when correct')
})

test('Should correctly validate date-time string when nullable', () => {
  assert.ok(!new Validator('2022-12-12').isDateTimeString().nullable().check(), 'isDateTimeString.nullable returns true when not null')

  assert.ok(new Validator('2022-12-12T12:00:00').isDateTimeString().nullable().check(), 'isDateTimeString.nullable returns true when date is correct')
  assert.ok(new Validator(null).isDateTimeString().nullable().check(), 'isDateTimeString.nullable returns false when null')
})

test('Should reject calendar-invalid dates', () => {
  assert.ok(!new Validator(new Date('invalid')).isDate().check(), 'isDate returns true for Invalid Date')
  assert.ok(!new Validator('2022-02-31').isDateString().check(), 'isDateString returns true for Feb 31')
  assert.ok(!new Validator('2023-02-29').isDateString().check(), 'isDateString returns true for Feb 29 in non-leap year')
  assert.ok(!new Validator('1900-02-29').isDateString().check(), 'isDateString returns true for Feb 29 1900')
  assert.ok(!new Validator('2022-04-31').isDateString().check(), 'isDateString returns true for Apr 31')
  assert.ok(!new Validator('2022-00-10').isDateString().check(), 'isDateString returns true for month 0')
  assert.ok(!new Validator('2022-02-31T10:00:00Z').isDateTimeString().check(), 'isDateTimeString returns true for Feb 31')
  assert.ok(!new Validator('2022-12-12T24:00:00Z').isDateTimeString().check(), 'isDateTimeString returns true for hour 24')
  assert.ok(!new Validator('2022-12-12T00:00:00+25:00').isDateTimeString().check(), 'isDateTimeString returns true for bad offset')

  assert.ok(new Validator('2024-02-29').isDateString().check(), 'isDateString returns false for leap day')
  assert.ok(new Validator('2000-02-29').isDateString().check(), 'isDateString returns false for leap day 2000')
})

test('Should accept timezone offsets in date-time string', () => {
  assert.ok(new Validator('2022-12-12T00:00:00+02:00').isDateTimeString().check(), 'offset without ms')
  assert.ok(new Validator('2022-12-12T00:00:00.123-05:30').isDateTimeString().check(), 'offset with ms')
})
