export class DocumentNotFoundError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'DocumentNotFoundError';
    Object.setPrototypeOf(this, DocumentNotFoundError.prototype);
  }
}
