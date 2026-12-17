export class UnexpectedCitacaoError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'UnexpectedCitacaoError';
    Object.setPrototypeOf(this, UnexpectedCitacaoError.prototype);
  }
}
