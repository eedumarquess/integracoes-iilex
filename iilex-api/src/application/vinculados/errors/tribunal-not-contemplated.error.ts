export class TribunalNotContemplatedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TribunalNotContemplatedError';
    Object.setPrototypeOf(this, TribunalNotContemplatedError.prototype);
  }
}
