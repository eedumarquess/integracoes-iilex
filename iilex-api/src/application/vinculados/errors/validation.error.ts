export class VinculadoValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VinculadoValidationError';
    Object.setPrototypeOf(this, VinculadoValidationError.prototype);
  }
}
