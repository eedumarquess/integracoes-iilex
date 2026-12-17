/**
 * Erro de aplicação quando o caminho do arquivo está vazio.
 */
export class EmptyFilePathError extends Error {
  constructor(
    message = 'Caminho do arquivo e obrigatorio para criar historico com anexo.',
  ) {
    super(message);
    this.name = 'EmptyFilePathError';
    Object.setPrototypeOf(this, EmptyFilePathError.prototype);
  }
}
