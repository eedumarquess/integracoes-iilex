export class LawyerRegistrationFailedError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message);
    this.name = 'LawyerRegistrationFailedError';
    Object.setPrototypeOf(this, LawyerRegistrationFailedError.prototype);
  }
}
