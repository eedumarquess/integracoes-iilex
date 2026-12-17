/**
 * Erro de aplicação quando o arquivo temporário está vazio (size === 0).
 */
export class EmptyFileError extends Error {
  constructor(
    message = 'Arquivo temporario esta vazio',
    public readonly filePath?: string,
  ) {
    super(message);
    this.name = 'EmptyFileError';
    Object.setPrototypeOf(this, EmptyFileError.prototype);
  }
}
