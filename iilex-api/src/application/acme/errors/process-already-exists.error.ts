export class ProcessAlreadyExistsError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'ProcessAlreadyExistsError';
    Object.setPrototypeOf(this, ProcessAlreadyExistsError.prototype);
  }
}
