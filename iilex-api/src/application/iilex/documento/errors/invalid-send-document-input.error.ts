/**
 * Erro de aplicação quando o input do SendDocument é inválido (ex.: idprocesso ausente).
 */
export class InvalidSendDocumentInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidSendDocumentInputError';
    Object.setPrototypeOf(this, InvalidSendDocumentInputError.prototype);
  }
}
