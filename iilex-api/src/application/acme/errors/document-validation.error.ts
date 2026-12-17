export class DocumentValidationError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'DocumentValidationError';
    Object.setPrototypeOf(this, DocumentValidationError.prototype);
  }
}
