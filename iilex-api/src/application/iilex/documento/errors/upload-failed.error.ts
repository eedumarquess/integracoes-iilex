/**
 * Erro de aplicação quando o upload do documento para a API Iilex falha.
 * 4xx/5xx e erros de rede são mapeados para este erro pelo adapter.
 */
export class UploadFailedError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'UploadFailedError';
    Object.setPrototypeOf(this, UploadFailedError.prototype);
  }
}
