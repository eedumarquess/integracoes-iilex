/**
 * Erro de aplicação quando a descrição é obrigatória e não foi informada.
 */
export class MissingDescricaoError extends Error {
  constructor(message = 'Descricao e obrigatoria para criar historico.') {
    super(message);
    this.name = 'MissingDescricaoError';
    Object.setPrototypeOf(this, MissingDescricaoError.prototype);
  }
}
