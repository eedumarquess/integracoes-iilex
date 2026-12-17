export class IilexQueryFailedError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'IilexQueryFailedError';
    Object.setPrototypeOf(this, IilexQueryFailedError.prototype);
  }
}
