/**
 * Erro de aplicação quando falha o anexo do documento ao histórico criado no Iilex.
 * Encapsula o erro original em cause para que quem chama possa tratar.
 */
export class AttachDocumentoFailedError extends Error {
  constructor(
    public readonly idHistorico: string | number,
    public readonly filePath: string,
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'AttachDocumentoFailedError';
    Object.setPrototypeOf(this, AttachDocumentoFailedError.prototype);
  }
}
