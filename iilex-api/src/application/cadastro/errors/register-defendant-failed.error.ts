export class RegisterDefendantFailedError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message);
    this.name = 'RegisterDefendantFailedError';
    Object.setPrototypeOf(this, RegisterDefendantFailedError.prototype);
  }
}
