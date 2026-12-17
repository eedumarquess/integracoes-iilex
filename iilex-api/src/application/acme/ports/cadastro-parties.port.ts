export interface CadastroPartiesResult {
  autor: Array<string | number>;
  reu: Array<string | number>;
  advogado: Array<string | number>;
}

export interface CadastroPartiesPort {
  registerParties(
    documentJudicial: Record<string, unknown>,
    partesProcessuais: Record<string, unknown>,
  ): Promise<CadastroPartiesResult>;
}
