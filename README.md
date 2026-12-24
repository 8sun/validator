# @8sun/validator

A simple data validator with a chainable interface. ESM only, Node >= 18.

```ts
import Validator from '@8sun/validator'

new Validator(1).isInt().inRange(1, 2).check() // true
new Validator(null).isString().notEmpty().nullable().check() // true
new Validator(undefined).isString().optional().check() // true
```

## Failure reasons

`check()` returns a boolean. `result()` tells you why a chain failed (first failing rule only).
The optional second constructor argument is a field name used in messages.

```ts
new Validator(5, 'age').isInt().inRange(1, 3).result()
// { valid: false, error: { rule: 'inRange', message: 'age must be between 1 and 3', field: 'age', params: [1, 3] } }
```

A wrong type fails with `rule: 'type'`.

## Typed value with `assert()`

`assert()` returns the value with a TypeScript type, or throws `ValidationError` (with a `failure` property).
`nullable()` and `optional()` widen the type.

```ts
import Validator, { ValidationError } from '@8sun/validator'

const age = new Validator(body.age, 'age').isInt().inRange(1, 120).assert() // number
const nick = new Validator(body.nick).isString().maxLength(20).nullable().assert() // string | null
```

## Notes

- `nullable()` accepts `null`, `optional()` accepts `undefined`; both work anywhere in the chain on every type.
- String lengths are counted in Unicode code points.

## Types and rules

| Entry                | Rules                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isInt()` (safe int) | `inRange(from, to)`, `notZero()`, `unsigned()`                                                                                                      |
| `isDecimal()`        | as integer, plus `maxSize(precision, scale)` (precision = total digits)                                                                             |
| `isString()`         | `notEmpty()`, `hasSize(n)`, `lessThan(n)`, `greaterThan(n)`, `minLength(n)`, `maxLength(n)`, `matches(re)`, `isEmail()`, `isUuid()`, `oneOf([...])` |
| `isDate()`           | valid `Date` object                                                                                                                                 |
| `isDateString()`     | `YYYY-MM-DD`, real calendar date                                                                                                                    |
| `isDateTimeString()` | `YYYY-MM-DDTHH:mm:ss[.sss][Z\|±hh:mm]` (milliseconds require a timezone designator)                                                                 |
| `isArray()`          | `notEmpty()`, `minLength(n)`, `maxLength(n)`, `each(item => item.isInt())`                                                                          |
| `isObject()`         | `notEmpty()`, `contains(prop)` (own properties), `shape({ name: v => v.isString() })`                                                               |

## Development

`npm test`, `npm run lint`, `npm run build`.

## Releasing

Publishing is automated with npm Trusted Publishing: bump the version in `package.json`, merge to `main`, then create a GitHub Release with tag `vX.Y.Z`. The `Publish` workflow checks that the tag matches the version and publishes to npm.
