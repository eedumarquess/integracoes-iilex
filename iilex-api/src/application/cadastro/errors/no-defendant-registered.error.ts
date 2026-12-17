export class NoDefendantRegisteredError extends Error {
  constructor() {
    super('Nenhum réu foi cadastrado com sucesso');
    this.name = 'NoDefendantRegisteredError';
    Object.setPrototypeOf(this, NoDefendantRegisteredError.prototype);
  }
}
