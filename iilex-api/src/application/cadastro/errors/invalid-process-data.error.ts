export class InvalidProcessDataError extends Error {
  constructor(public readonly missingFields: string) {
    super(`Dados do processo incompletos: ${missingFields}`);
    this.name = 'InvalidProcessDataError';
    Object.setPrototypeOf(this, InvalidProcessDataError.prototype);
  }
}
