export class InvalidParteTypeError extends Error {
  constructor(public readonly parteType: string) {
    super(`Tipo de parte inválido: ${parteType}`);
    this.name = 'InvalidParteTypeError';
    Object.setPrototypeOf(this, InvalidParteTypeError.prototype);
  }
}
