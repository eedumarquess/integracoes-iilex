export class NoValidLawyersError extends Error {
  constructor() {
    super('Não há advogados válidos para cadastrar');
    this.name = 'NoValidLawyersError';
    Object.setPrototypeOf(this, NoValidLawyersError.prototype);
  }
}
