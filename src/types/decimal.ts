import IntegerValidator from './integer.js'

// Number#toString switches to exponent notation for very large/small values
function toPlainString(value: number): string {
  const str = value.toString()
  const match = /^(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(str)
  if (!match) return str
  const [, intPart, fracPart = '', exp] = match
  const digits = intPart + fracPart
  const pointIndex = intPart.length + Number(exp)
  if (pointIndex <= 0) return '0.' + '0'.repeat(-pointIndex) + digits
  if (pointIndex >= digits.length) return digits + '0'.repeat(pointIndex - digits.length)
  return digits.slice(0, pointIndex) + '.' + digits.slice(pointIndex)
}

export default class DecimalValidator<N = never> extends IntegerValidator<N> {
  declare value: number

  nullable(): DecimalValidator<N | null> {
    return super.nullable() as unknown as DecimalValidator<N | null>
  }

  optional(): DecimalValidator<N | undefined> {
    return super.optional() as unknown as DecimalValidator<N | undefined>
  }

  maxSize(precision: number, scale: number): this {
    return this.rule(
      'maxSize',
      () => {
        const decimalString = toPlainString(Math.abs(this.value))
        const [intPart, fracPart = ''] = decimalString.split('.')
        return intPart.length + fracPart.length <= precision && fracPart.length <= scale
      },
      `must have at most ${precision} digits with at most ${scale} after the decimal point`,
      [precision, scale]
    )
  }
}
