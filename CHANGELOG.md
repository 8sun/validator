# Changelog

## 0.2.2

- Add `repository`, `bugs` and `homepage` to `package.json` (required for npm provenance / Trusted Publishing).

## 0.2.1

- Releases are published to npm automatically from GitHub Releases (Trusted Publishing).

## 0.2.0

### Added

- `result()` returns the first failed rule (`rule`, `message`, `field`, `params`); optional field label as the second `Validator` argument.
- `assert()` returns the typed value or throws `ValidationError` (with `failure`). `nullable()`/`optional()` widen the type.
- `optional()` accepts `undefined`; `nullable()` is now available on every type, including array and object.
- String rules: `minLength`, `maxLength`, `matches`, `isEmail`, `isUuid`, `oneOf`.
- Array rules: `minLength`, `maxLength`, `each`. Object rule: `shape`.
- ISO date-time strings accept `±hh:mm` timezone offsets.
- `types`/`exports` in `package.json`, `build` script, CI, LICENSE.

### Fixed (behaviour changes)

- `nullable()` no longer depends on call order and no longer throws when followed by another rule.
- `isDate` rejects Invalid Date; `isDateString`/`isDateTimeString` reject impossible dates (e.g. `2022-02-31`) and out-of-range times.
- `isInt` accepts safe integers only.
- `decimal.maxSize` handles exponent notation (`1e-7`, `1e21`).
- `contains` checks own properties only.
- String lengths are counted in Unicode code points.

### Notes

- Compiled tests are no longer published.
- Dev dependencies updated; `npm audit` reports 0 vulnerabilities.
