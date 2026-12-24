export class ValidationError extends Error {
  constructor(
    message: string,
    readonly failure?: ValidationFailure
  ) {
    super(message)
    this.name = this.constructor.name
  }
}

export interface ValidationFailure {
  rule: string
  message: string
  field?: string
  params?: unknown[]
}

export type ValidationResult = { valid: true } | { valid: false; error: ValidationFailure }

export interface Checkable {
  check(): boolean
  result(): ValidationResult
}

export default abstract class TypeValidator<T = unknown> {
  protected value: unknown
  protected isValid: boolean
  private failure?: ValidationFailure
  private allowNull = false
  private allowUndefined = false

  constructor(
    value: unknown,
    isValid: boolean,
    private readonly typeName: string,
    private readonly field?: string
  ) {
    this.value = value
    this.isValid = isValid
    if (!isValid) this.recordFailure('type', `must be ${typeName}`)
  }

  nullable(): TypeValidator<unknown> {
    this.allowNull = true
    return this
  }

  optional(): TypeValidator<unknown> {
    this.allowUndefined = true
    return this
  }

  check(): boolean {
    if (this.value === null && this.allowNull) return true
    if (this.value === undefined && this.allowUndefined) return true
    return this.isValid
  }

  // Describes why the chain failed; only the first failing rule is reported
  result(): ValidationResult {
    if (this.check()) return { valid: true }
    return { valid: false, error: this.failure as ValidationFailure }
  }

  // Returns the value typed by the entry method, or throws ValidationError describing the first failed rule
  assert(): T {
    const result = this.result()
    if (!result.valid) throw new ValidationError(result.error.message, result.error)
    return this.value as T
  }

  protected rule(name: string, test: () => boolean, message: string | (() => string), params: unknown[] = []): this {
    if (!this.isValid || test()) return this
    this.isValid = false
    this.recordFailure(name, message, params)
    return this
  }

  private recordFailure(rule: string, message: string | (() => string), params?: unknown[]): void {
    this.failure = {
      rule,
      message: `${this.field ?? 'value'} ${typeof message === 'function' ? message() : message}`,
      ...(this.field !== undefined && { field: this.field }),
      ...(params?.length && { params })
    }
  }
}
