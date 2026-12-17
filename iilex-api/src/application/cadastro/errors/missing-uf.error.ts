export class MissingUFError extends Error {
  constructor() {
    super('UF é obrigatória para cadastro de advogado');
    this.name = 'MissingUFError';
    Object.setPrototypeOf(this, MissingUFError.prototype);
  }
}
