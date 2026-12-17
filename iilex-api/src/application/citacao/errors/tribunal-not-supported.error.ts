export class TribunalNotSupportedError extends Error {
  constructor(
    public readonly npu: string,
    message?: string,
  ) {
    super(
      message ??
        `Processo ${npu} não é contemplado (possível segunda instância ou formato inválido)`,
    );
    this.name = 'TribunalNotSupportedError';
    Object.setPrototypeOf(this, TribunalNotSupportedError.prototype);
  }
}
