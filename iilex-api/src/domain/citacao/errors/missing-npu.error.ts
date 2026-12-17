/**
 * Erro de domínio: NPU obrigatório ausente ou inválido.
 */
export class MissingNpuError extends Error {
  constructor(message = 'Número do processo é obrigatório') {
    super(message);
    this.name = 'MissingNpuError';
    Object.setPrototypeOf(this, MissingNpuError.prototype);
  }
}
