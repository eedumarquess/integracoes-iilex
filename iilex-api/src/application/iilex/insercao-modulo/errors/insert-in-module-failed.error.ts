/**
 * Erro de aplicação quando a inserção em módulo IILEX falha.
 * Encapsula o erro original em cause para que quem chama não dependa de erros da infra.
 */
export class InsertInModuleFailedError extends Error {
  constructor(
    public readonly module: string | number,
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'InsertInModuleFailedError';
    Object.setPrototypeOf(this, InsertInModuleFailedError.prototype);
  }
}
